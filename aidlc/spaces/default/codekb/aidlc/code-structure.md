# Code Structure — AI-DLC Codex Harness

## Repository Organization

The repository is organized as a distribution rather than a conventional npm monorepo. The framework root has no `package.json`, lockfile, `tsconfig.json`, ESLint configuration, or root CI workflow. Bun executes TypeScript source files directly.

```text
.
+-- .codex/
|   +-- tools/                 Deterministic TypeScript core and CLIs
|   +-- hooks/                 Portable hooks plus Codex adapter
|   +-- aidlc-common/          Protocols and 32 stage definitions
|   +-- agents/                Agent persona Markdown
|   +-- knowledge/             Shared and role-specific methodology
|   +-- scopes/                Scope metadata
|   +-- sensors/               Deterministic validation manifests
|   +-- data/                  Compiled graph and scope registry
|   +-- config.toml            Codex model, environment, and MCP config
|   +-- hooks.json             Codex event registrations
|   +-- rules/default.rules    Native command permission rules
+-- .agents/
|   +-- skills/                Orchestrator, runners, and session skills
+-- aidlc/
|   +-- spaces/default/        State, audit, memory, knowledge, intents, codekb
+-- kanban-poc/
|   +-- src/app/               Next.js App Router shell
|   +-- src/features/kanban/   Client-side Kanban feature and tests
|   +-- package.json           Independent npm package
+-- AGENTS.md                  Codex project instructions
```

The scan counted 562 source/config/artifact files outside `.git`: `.codex` 218, `aidlc` 163, `.agents` 156, `kanban-poc` 23, and two root files. The active working tree is substantially different from `HEAD`, so the working copy, not the commit snapshot alone, is the relevant architectural baseline.

## Core Module Classification

| Path | Classification | Responsibility |
|---|---|---|
| `.codex/tools/aidlc-orchestrate.ts` | Application coordinator | Emits typed directives, routes reports, calculates finality, and shells out to state mutations. |
| `.codex/tools/aidlc-state.ts` | Domain state machine | Owns stage/gate/workflow transitions, artifact guards, terminal events, and intent completion. |
| `.codex/tools/aidlc-lib.ts` | Shared kernel | Resolves paths/intents/repos, parses Markdown state/frontmatter, loads graph data, locks, and performs atomic writes. |
| `.codex/tools/aidlc-audit.ts` | Audit infrastructure | Validates event taxonomy and appends per-clone audit rows. |
| `.codex/tools/aidlc-utility.ts` | Administrative façade | Status, doctor, intent birth/switching, scope configuration, recomposition, and codekb resolution. |
| `.codex/tools/aidlc-graph.ts` | Compiler | Compiles stages, scopes, rules, templates, and sensors into runtime graph data. |
| `.codex/tools/aidlc-runtime.ts` | Read model/projector | Builds and summarizes runtime graph projections from state/audit/artifacts. |
| `.codex/tools/aidlc-worktree.ts` | Git infrastructure adapter | Creates, verifies, merges, and discards local Bolt worktrees. |
| `.codex/tools/aidlc-bolt.ts` | Construction coordinator | Forks/merges state, audit, and runtime fragments around worktree execution. |
| `.codex/tools/aidlc-swarm.ts` | Convergence referee | Prepares unit worktrees, validates checks/anti-tamper rules, and serializes merge-back. |
| `.codex/hooks/aidlc-codex-adapter.ts` | Harness adapter | Normalizes Codex events, deduplicates duplicate delivery, and invokes portable hooks. |
| `.codex/hooks/aidlc-stop.ts` | Flow enforcement | Consults `next`, blocks premature turn end within bounded limits, and honors human-wait carve-outs. |
| `.codex/hooks/aidlc-runtime-compile.ts` | Projection trigger | Detects transition events after shell calls and recompiles the runtime graph. |
| `.codex/aidlc-common/stages/**/*.md` | Declarative workflow | Defines conditions, consumes/produces, agents, sensors, and stage procedures. |
| `.agents/skills/**/SKILL.md` | Harness packaging | Exposes the orchestrator, stage runners, and read-only session capabilities. |
| `aidlc/spaces/default/**` | Durable domain data | Stores intents, state, audit, artifacts, code knowledge, and learned practices. |

## Terminal Workflow Code Paths

### Orchestration layer

`handleReport` at `.codex/tools/aidlc-orchestrate.ts:2939` is the public report dispatcher. It:

1. Parses and validates the reported result and stage.
2. Resolves the live scope and graph node.
3. Enforces per-unit coverage where applicable.
4. Computes finality with `nextInScopeStage` around line 3111.
5. Selects `gate-start + approve`, `advance`, or `complete-workflow`.
6. Executes the selected state subcommands and returns a terminal `done` directive for the report round-trip.

### State layer

- `handleApprove` at `.codex/tools/aidlc-state.ts:1529` validates artifacts and human presence, emits `GATE_APPROVED` and `STAGE_COMPLETED`, then delegates to `handleAdvance` or `handleCompleteWorkflow`.
- `handleCompleteWorkflow` at `.codex/tools/aidlc-state.ts:1333` performs the canonical terminal mutation and emits `PHASE_COMPLETED`, `PHASE_VERIFIED`, and `WORKFLOW_COMPLETED` before writing state and the registry.
- `handleFinalize` at `.codex/tools/aidlc-state.ts:1248` advances a completed slug without starting the next stage; when no next stage exists it directly writes `Status: Completed` but omits canonical terminal events and registry completion.
- `handleSet` at `.codex/tools/aidlc-state.ts:500` is a generic field writer under the audit lock and has no protected-field policy.

These symbols form the minimum blast radius for any terminal publication invariant.

## Hook Structure and Event Mapping

`.codex/hooks.json` registers seven Codex event families:

| Codex event | Adapter target | Core behavior |
|---|---|---|
| `SessionStart` | `session-start` | Reconciles the prior inferred session end and injects workflow context. |
| `UserPromptSubmit` | `mint` | Appends `HUMAN_TURN` evidence when workflow state exists. |
| `PostToolUse: apply_patch` | `audit-and-sensors` | Extracts touched files and invokes artifact audit and sensors. |
| `PostToolUse: update_plan` | `state-sync` | Maps the active plan step to stage/statusline synchronization. |
| `PostToolUse: Bash` | `runtime-compile` | Rebuilds runtime projection after transition-class audit events. |
| `PreCompact` / `PostCompact` | `validate-state` / `post-compact` | Validates state, records compaction, and reinjects the mission. |
| `SubagentStop` | `log-subagent` | Records actual subagent role completion. |
| `Stop` | `stop` | Enforces the forwarding loop with bounded fail-open behavior. |

The adapter also handles Codex-specific duplicate event delivery using a temporary replay cache keyed by target and input hash.

## Construction and Git Structure

`aidlc-worktree.ts` centralizes local Git subprocesses through `runGit` at line 85. Its command surface is `create`, `merge`, `discard`, `list`, `verify`, and `info`. Supported merge strategies are `squash`, `merge`, and `rebase`; rebase may fetch the configured remote. It can commit, diff, inspect refs, and manage worktrees, but no code path invokes `git push`.

`aidlc-bolt.ts` composes worktree lifecycle with state/audit/runtime fragment lifecycle. `aidlc-swarm.ts` adds the convergence verdict and anti-tamper check. This separation is useful: publication should not be smuggled into merge cleanup, because a local Bolt merge and an intent-level remote publication have different idempotency and approval boundaries.

## Kanban Demonstration Structure

The independent `kanban-poc` package follows a feature-oriented Next.js structure:

- `src/app/layout.tsx`, `page.tsx`, and `globals.css` define the application shell.
- `src/features/kanban/KanbanBoard.tsx`, `KanbanColumn.tsx`, and `KanbanCard.tsx` implement the UI.
- `src/features/kanban/kanban-model.ts` contains the local model/transition logic.
- Five colocated `*.test.ts(x)` files cover the page, model, board, column, and card.
- `vitest.config.ts` and `src/test/setup.ts` configure jsdom and Testing Library.

There are no route handlers, server actions, database clients, or external business APIs in this package.

## Code Patterns

- **Command dispatch:** executable `main` functions switch on a subcommand and write JSON/text to stdout.
- **Functional filesystem transformations:** state content is parsed and transformed as Markdown strings before atomic replacement.
- **Audit-first transaction:** decisions, audit emissions, and writes occur inside `withAuditLock` for mutation paths.
- **Spawned process boundary:** the engine and hooks invoke sibling Bun executables instead of importing all application behavior.
- **Declarative compilation:** stage frontmatter and scope data compile to a graph consumed at runtime.
- **Adapter normalization:** harness-specific payload differences are contained in a shim.
- **Fail-open advisory hooks:** malformed or unavailable hook inputs generally do not block the developer session; Stop is the bounded flow-altering exception.

## Coupling Hotspots and Change Impact

The largest files are also the highest fan-in/fan-out areas: `aidlc-lib.ts` (~4,654 lines), `aidlc-utility.ts` (~4,142), `aidlc-orchestrate.ts` (~3,309), `aidlc-state.ts` (~2,784), `aidlc-graph.ts` (~1,959), `aidlc-runtime.ts` (~1,434), and `aidlc-stop.ts` (~1,041). They combine parsing, policy, persistence, and orchestration concerns.

A GitHub publication feature is therefore cross-cutting across:

- terminal routing and protected state transitions;
- Git repository inspection and push behavior;
- GitHub MCP interaction and response validation;
- audit event taxonomy and evidence persistence;
- doctor/recovery/runtime consumers;
- Stop semantics and `done` derivation;
- tests for happy path, partial failure, retries, bypass prevention, and credential absence.

The safest structural direction is to add a narrow publication policy/evidence module and adapters, then make all terminal writers depend on that policy, rather than adding remote logic directly to the already-large state handler.

