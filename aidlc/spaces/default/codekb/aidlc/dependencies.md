# Dependencies — AI-DLC Codex Harness

## Internal Dependency Topology

The framework is a set of cooperating executables over a shared filesystem contract. Dependency direction is approximately:

```text
Codex CLI and human
        |
        v
aidlc-codex-adapter.ts ---> core hooks
        |                       |
        v                       v
aidlc-orchestrate.ts ---> aidlc-state.ts ---> aidlc-audit.ts
        |                       |                  |
        +---------> aidlc-lib.ts <-----------------+
                         |
                         +---> stage graph and scope grid
                         +---> state, registry, audit shards, artifacts

aidlc-swarm.ts ---> aidlc-bolt.ts ---> aidlc-worktree.ts ---> Git CLI
       |                 |                    |
       +-----------------+--------------------+---> aidlc-lib.ts and audit/state tools
```

`aidlc-lib.ts` is the shared kernel and therefore the highest fan-in dependency. It exposes repository/intent resolution, Markdown parsing, stage traversal, locking, audit reads, and atomic file writes to most core executables.

## Core Dependency Relationships

| Consumer | Dependency | Reason |
|---|---|---|
| `aidlc-orchestrate.ts` | `aidlc-lib.ts`, compiled stage graph, state subprocess | Resolves workflow position/directive and commits reports without writing state directly. |
| `aidlc-state.ts` | `aidlc-lib.ts`, `aidlc-audit.ts`, stage graph | Validates transitions, serializes state/audit writes, and resolves next stage. |
| `aidlc-utility.ts` | graph/lib/audit/version/intent helpers | Provides administrative commands and consistency diagnostics. |
| `aidlc-runtime.ts` | state, audit shards, graph, memory, sensors | Builds derived runtime summaries and completed-state overlay. |
| `aidlc-graph.ts` | stages, scopes, personas, rules, templates, sensors | Compiles declarative source into runtime data. |
| `aidlc-codex-adapter.ts` | core hooks, audit append, state path helper | Normalizes Codex events and mints human-turn evidence. |
| `aidlc-runtime-compile.ts` | audit shards, runtime tool | Triggers projection compilation after transition events. |
| `aidlc-stop.ts` | state/audit/transcript, orchestrator `next` | Decides whether a turn may end or must continue. |
| `aidlc-worktree.ts` | Git CLI, lib, audit | Manages isolated local source-control workspaces. |
| `aidlc-bolt.ts` | worktree/state/audit/runtime tools | Coordinates metadata and code merge lifecycle per unit. |
| `aidlc-swarm.ts` | worktree/Bolt plus project test command | Referees convergence and serializes merge-back. |

## Terminal-State Dependency Chain

The canonical final transaction depends on:

1. `handleReport` in `aidlc-orchestrate.ts` for live finality.
2. `handleApprove` in `aidlc-state.ts` for gate/artifact/human-presence validation.
3. `handleCompleteWorkflow` in `aidlc-state.ts` for terminal audit/state/registry changes.
4. `aidlc-audit.ts` and `withAuditLock` in `aidlc-lib.ts` for ordered durable evidence.
5. `aidlc-runtime-compile.ts` and `aidlc-runtime.ts` for derived completion reporting.
6. `aidlc-stop.ts` and the engine's `done` directive for session release.

Alternative writers weaken this chain:

- `handleFinalize` can write terminal state without terminal audit or registry completion.
- `handleSet` can write `Status=Completed` without any domain validation.
- Doctor validates `WORKFLOW_COMPLETED` → `Status=Completed`, but not the reverse.

Any GitHub publication invariant must therefore be depended upon by the state boundary, not only by the orchestration or Stop layer.

## External Runtime Dependencies

| Dependency | Required for | Failure mode |
|---|---|---|
| Bun 1.3.14 | All framework tools and hooks | Commands/hooks cannot execute or may differ under incompatible runtime behavior. |
| Codex CLI 0.146.0 | Interactive orchestration, hooks, agent roles | Payload/role incompatibility; project minimum is 0.139.0. |
| Git 2.52.0 | Repository detection, worktrees, merge/diff/commit/fetch | Construction and publication-local steps fail. |
| Filesystem | State, audit, artifacts, locks, runtime graph | Permission/disk/atomic-write failures can cause recoverable state/audit drift. |
| System temp directory | Audit locks and hook replay cache | Writer serialization or hook deduplication may fail open/error. |
| Shell environment | `AIDLC_RULES_DIR`, credentials, PATH | Rules or external commands may be unavailable. |

## GitHub and Network Dependencies

The configured remote dependency is GitHub MCP:

- Endpoint: `https://api.githubcopilot.com/mcp/`
- Credential source: `GITHUB_PAT_TOKEN`
- Intended repository from project practice: `michaeldouglas/aidlc-codex-tarefas`
- Local `origin`: `git@github.com:michaeldouglas/aidlc-codex-tarefas.git`

Current code has no deterministic consumer of this MCP server. Missing contracts include:

- repository identity normalization between SSH remote URL and GitHub owner/name;
- authentication/authorization and required token scopes;
- create-or-find Pull Request idempotency;
- head/base branch selection and policy validation;
- remote branch SHA lookup and equality with the reviewed local commit;
- timeout, retry, rate-limit, and partial-failure classification;
- redacted, durable publication evidence.

The project rule prescribes a hybrid dependency boundary: Git should own local staging, commit, and push, while GitHub MCP should create the Pull Request and confirm the remote SHA. The implementation does not yet expose either operation as a terminal dependency.

## Git Permission Dependencies

`.codex/rules/default.rules` pre-allows:

- `bun .codex/tools/`
- `bun .codex/hooks/`
- `git worktree`
- `git commit`
- `git add`

It does not pre-allow `git push`. On a sandboxed harness this difference can create an authority boundary even if the GitHub MCP is authenticated. Publication design must distinguish:

- local write permission to the repository;
- network permission;
- Git remote authentication for push;
- GitHub API/MCP permission for Pull Requests;
- human approval of remote/branch/files/message before commit.

## Kanban POC Dependencies

The `kanban-poc` package is isolated by its own `package.json` and `package-lock.json`.

### Runtime graph

- `next@16.3.1` depends on React/React DOM and provides development/build/server commands.
- `react@19.2.8` and `react-dom@19.2.8` render the client-side Kanban.
- There are no API clients, database drivers, authentication libraries, state-management libraries, or drag-and-drop packages.

### Test/build graph

- TypeScript 6.0.3 performs static checking.
- ESLint 9.39.5 plus `eslint-config-next@16.3.1` performs linting.
- Vitest 4.1.10 runs tests through jsdom 29.1.1.
- Testing Library React 16.3.2 and jest-dom 7.0.1 provide DOM interaction/assertions.
- `@vitejs/plugin-react@6.0.5` supports React transformation in the Vite/Vitest path.

`npm list --depth=0` found extraneous `@img/sharp-wasm32@0.35.3`, a local dependency hygiene issue because it is present but undeclared.

## Dependency Risks

1. **Shared-kernel fan-in:** changes to `aidlc-lib.ts` can affect nearly every command and hook.
2. **Schema-by-prose coupling:** multiple tools parse Markdown fields/event blocks, so field/event changes require coordinated consumers.
3. **Terminal split-brain:** state, audit, registry, runtime projection, and Stop behavior can disagree when alternative terminal writers bypass the canonical chain.
4. **Provider coupling without a port:** MCP configuration is provider-specific but has no typed adapter boundary for tests or alternative GitHub transports.
5. **Runtime reproducibility:** the framework root does not pin Bun/Codex/Git through a package/lock/test environment.
6. **Network in critical section:** adding GitHub calls directly to `handleCompleteWorkflow` would extend the audit lock across nondeterministic I/O and is architecturally unsafe.

## Recommended Dependency Direction for Publication

The intended dependency direction should be:

```text
TerminalPolicy
  |
  +-- reads VerifiedPublicationEvidence
  |
  +-- never calls the network

PublicationCoordinator
  |
  +-- LocalGitPort ---> Git CLI adapter
  +-- GitHubPort ----> GitHub MCP adapter
  +-- EvidenceStore -> durable intent-scoped artifact

aidlc-state.ts ---> TerminalPolicy ---> verified evidence only
```

This preserves determinism at the terminal mutation boundary and makes remote behavior mockable. The coordinator performs network work before the state lock; the state machine revalidates immutable identifiers and atomically consumes the resulting evidence.

