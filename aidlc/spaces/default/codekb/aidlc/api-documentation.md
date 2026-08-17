# API Documentation — AI-DLC Codex Harness

## API Surface Overview

The repository exposes command-line and hook APIs, not an HTTP or database API. Commands are Bun TypeScript executables invoked from the workspace root. Most deterministic commands return JSON on stdout and a non-zero exit code on rejected transitions; the orchestrator returns one typed JSON directive per call.

## Orchestration API

Executable: `.codex/tools/aidlc-orchestrate.ts`

| Command | Contract | Output/side effect |
|---|---|---|
| `next [arguments...]` | Reads active state, compiled graph, scope overrides, and runtime context; returns exactly one directive. | Read-only JSON directive: `run-stage`, `invoke-swarm`, `ask`, `print`, `error`, `done`, or `parked`. |
| `report --stage <slug> --result <outcome> [--user-input <text>]` | Commits the result of the previously acted directive. `handleReport` validates state and dispatches state subcommands. | Mutates through `aidlc-state.ts`; returns a terminal `done` or `error` directive for the report round-trip. |
| `report --skeleton-stance <on|off|scope-dependent>` | Records the conductor's knowledge classification for the unresolved skeleton gate. | Routes to the state setter and asks the caller to re-run `next`. |
| `park` | Requests a clean inter-stage pause; autonomous Construction is rejected. | Writes park markers and emits `WORKFLOW_PARKED`; returns `parked` or `error`. |

Important terminal semantics in `handleReport`:

- Gated stages dispatch `approve`; an in-progress explicit stage may first dispatch `gate-start --recovered`.
- A non-gated final stage dispatches `complete-workflow` directly.
- An already-completed final stage with nonterminal workflow state dispatches `complete-workflow` as recovery.
- Finality is derived from `nextInScopeStage(slug, scope, stateContent) === null`.

## State Machine API

Executable: `.codex/tools/aidlc-state.ts`

### General and stage transitions

| Command | Preconditions | Principal effects |
|---|---|---|
| `get <field>` | State exists and field is present. | Prints the field value. |
| `set <field=value>...` | State exists. | Generic atomic field mutation, including `NOW`, `+1`, and `-1`; currently does not protect terminal fields. |
| `advance <completed-slug>` | Valid scope and artifacts; stage transition is legal. | Marks the stage complete, emits transition/phase events, and starts the next in-scope stage. |
| `finalize <completed-slug>` | Valid scope and artifacts. | Marks complete and points at the next stage without starting it; if no next stage, writes `Status: Completed` without the canonical terminal audit/registry behavior. |
| `gate-start <slug>` | Stage is in progress. | Moves to awaiting approval and emits `STAGE_AWAITING_APPROVAL`. |
| `approve <slug> [--user-input <text>]` | Awaiting approval, artifact guard passes, and fresh human presence exists unless exempt. | Emits `GATE_APPROVED` and `STAGE_COMPLETED`, then advances or completes the workflow atomically. |
| `reject <slug> --feedback <text>` | Gate is open. | Emits rejection/revision events and moves the stage into revision. |
| `skip <slug>` | Transition is legal. | Records a skipped stage with the applicable reason/events. |
| `park` / `resume` | Workflow is active; park disallowed for autonomous Construction. | Writes/clears park metadata and emits lifecycle events. |

### Terminal command

`complete-workflow <completed-slug> [--reason <text>]` is the canonical terminal API. `handleCompleteWorkflow`:

1. Verifies final-stage artifacts unless already completed.
2. Marks the stage `[x]` and synchronizes the completed count.
3. Writes `Status: Completed`, `Next Stage: none`, `In Progress: none`, and `Next Action: Workflow complete`.
4. Emits `STAGE_COMPLETED` if needed, then `PHASE_COMPLETED`, `PHASE_VERIFIED`, and `WORKFLOW_COMPLETED`.
5. Writes the state file and changes the active intent's registry row to `complete`.

Current limitation: the API accepts no publication evidence and checks no remote state.

### Worktree state lifecycle

The state CLI also supports `fork` and `merge` operations used by Bolt worktrees. These copy and reconcile intent state under explicit selectors, preserving audit-lock discipline across the main checkout and isolated unit worktrees.

## Utility API

Executable: `.codex/tools/aidlc-utility.ts`

| Command family | Purpose |
|---|---|
| `status` | Prints current phase, stage, progress, and scope information. |
| `doctor` | Validates setup, hooks, state/audit alignment, graph/configuration, locks, and recoverable drift. |
| `intent-birth`, `intent` | Creates, lists, selects, and manages intent registry records. |
| `space` | Lists/selects AI-DLC spaces. |
| `init` | Initializes workspace/intent state. |
| `scope`, depth/test strategy verbs | Resolves or changes workflow configuration through guarded paths. |
| `recompose --skip <slugs> --add <slugs>` | Validates and applies approved pending-stage flips. |
| `codekb-path [--repo <name>]` | Prints the exact durable repository code knowledge path. For this scan it resolves to `aidlc/spaces/default/codekb/aidlc/`. |

Doctor currently checks one direction of terminal drift: if audit contains `WORKFLOW_COMPLETED` but state is not `Completed`. It does not flag `Status: Completed` when terminal audit/publication evidence is absent.

## Audit API

Executable/module: `.codex/tools/aidlc-audit.ts`

- `appendAuditEntry(eventType, fields, projectDir, intent?, space?)` validates the canonical event type, acquires the bucket lock, and appends to the current clone's shard.
- `appendAuditEntryUnlocked(...)` is reserved for callers already holding the correct audit lock.
- Event types include `STAGE_COMPLETED`, `GATE_APPROVED`, `PHASE_COMPLETED`, `PHASE_VERIFIED`, and `WORKFLOW_COMPLETED`.

Audit records are Markdown blocks with timestamp, event name, and typed fields. State transitions must not invent event names or append hand-written blocks. A publication implementation will require canonical event names and redacted evidence fields before the state machine can persist them.

## Git Worktree API

Executable: `.codex/tools/aidlc-worktree.ts`

| Command | Inputs | Behavior |
|---|---|---|
| `create` | `--slug`, `--base`, optional `--repo` | Creates `bolt/<slug>` in an isolated worktree and emits worktree evidence. |
| `merge` | `--slug`, `--target`, `--strategy <squash|merge|rebase>`, optional `--repo` | Performs a local merge, commit, fast-forward, or rebase flow and returns `commit_sha`. |
| `discard` | `--slug`, optional `--repo` | Removes a worktree/branch with guarded cleanup. |
| `list` | none | Prints AI-DLC worktrees as JSON. |
| `verify` | event and age parameters | Verifies worktree lifecycle audit evidence. |
| `info` | `--slug` | Returns path, branch, and merge-held status for recovery. |

The internal `runGit(args, cwd?)` function executes Git subprocesses. Supported operations include `rev-parse`, `worktree`, `branch`, `merge`, `commit`, `rebase`, `fetch`, and `diff`. There is no `push` command, no remote branch verification, and no Pull Request API.

## Bolt and Swarm APIs

- `.codex/tools/aidlc-bolt.ts`: `start`, `complete`, `fail`, `abort`, `set-autonomy`, `dispatch-event`, `hold-merge`, and `release-merge`. It coordinates state/audit/runtime fragment lifecycle around a worktree.
- `.codex/tools/aidlc-swarm.ts`: `prepare`, `check`, and `finalize`. It creates per-unit worktrees, runs deterministic convergence/anti-tamper checks, and serializes merge-back. Exit code `0` means converged/merged; exit code `2` hands control back for failure resolution.

Neither API publishes the intent-level result to a remote.

## Hook API

Configuration: `.codex/hooks.json`. Adapter: `.codex/hooks/aidlc-codex-adapter.ts`.

Codex sends JSON on stdin. The adapter normalizes it to the portable hook shape and invokes a core hook:

| Target | Input | Output contract |
|---|---|---|
| `session-start` | Session metadata | `hookSpecificOutput` with additional workflow context. |
| `mint` | `UserPromptSubmit` | Advisory; appends `HUMAN_TURN`; no stdout. |
| `audit-and-sensors` | `apply_patch` envelope | Advisory; extracts added/updated paths and invokes artifact audit/sensors. |
| `state-sync` | `update_plan` payload | Advisory; maps the first in-progress step to stage synchronization. |
| `runtime-compile` | Shell command payload | Advisory; recompiles after recognized transition events. |
| `validate-state` / `post-compact` | Compaction events | Validates and reinjects workflow context. |
| `log-subagent` | Agent role/id | Advisory completion audit. |
| `stop` | Stop payload including transcript and recursion flag | May return `{"decision":"block","reason":"..."}`; otherwise exits silently. |

Hook failures generally fail open. The Stop hook is bounded by an engine timeout and a no-progress cap to avoid trapping the session.

## GitHub MCP Integration

`.codex/config.toml` declares:

```toml
[mcp_servers.github]
url = "https://api.githubcopilot.com/mcp/"
bearer_token_env_var = "GITHUB_PAT_TOKEN"
```

This is a connectivity declaration, not an application API contract. No deterministic tool defines methods for creating or finding a Pull Request, validating repository identity, confirming the head SHA, handling rate limits, or classifying authentication/authorization failures. No response schema is persisted in workflow state or audit.

The project practice identifies the intended split: local Git owns staging, commit, and push; GitHub MCP owns Pull Request creation and remote SHA confirmation. That boundary still needs a typed application port and idempotency contract.

## Error and Idempotency Contracts

- Transition rejection is expressed as a non-zero state-tool exit and surfaced verbatim by `handleReport` as an `error` directive.
- Completed-stage report replays are treated idempotently when the workflow has already moved on.
- Audit writes are serialized by a per-intent lock and state writes use atomic replacement.
- Codex duplicate hook deliveries are replay-deduplicated in the adapter.
- Worktree merge cleanup distinguishes a landed merge from cleanup failure using `[merge-succeeded:<sha>]`.
- Remote publication has no current idempotency key, retry classification, or duplicate-PR lookup contract.

