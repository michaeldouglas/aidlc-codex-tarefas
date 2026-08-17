# Component Inventory — AI-DLC Codex Harness

## Health Scale

- **Healthy** — responsibility and boundary are explicit, behavior is evidenced, and the component has manageable risk.
- **At risk** — operationally useful but has coupling, validation, coverage, or maintainability concerns.
- **Degraded** — a required business capability is absent or a known invariant can be bypassed.

Health describes the scanned baseline, not a production-readiness certification.

## Deterministic Core Components

| Component | Primary paths | Responsibility | Direct dependencies | Health |
|---|---|---|---|---|
| Orchestration engine | `.codex/tools/aidlc-orchestrate.ts` | Resolves active workflow context, emits one typed directive, routes report/park operations, and computes stage finality. | `aidlc-lib.ts`, compiled graph/scope data, `aidlc-state.ts` subprocess | At risk — strong deterministic contract, but large file and terminal routing has no publication concept. |
| State machine | `.codex/tools/aidlc-state.ts` | Owns stage, gate, phase, workflow, park/resume, fork/merge, and intent terminal mutations. | `aidlc-lib.ts`, `aidlc-audit.ts`, graph data, artifact filesystem | Degraded — canonical path is robust, but `finalize` and generic `set` can bypass terminal invariants. |
| Shared kernel | `.codex/tools/aidlc-lib.ts` | Path resolution, intent/repo discovery, state/frontmatter parsing, scope traversal, audit shards, locks, and atomic writes. | Node filesystem/path/process APIs, graph/scope data | At risk — well-used primitives but ~4,654-line coupling hotspot. |
| Audit ledger | `.codex/tools/aidlc-audit.ts`, `.codex/knowledge/aidlc-shared/audit-format.md` | Validates event taxonomy and appends typed per-clone Markdown audit blocks. | `aidlc-lib.ts` locking/path primitives | Healthy for local events; publication evidence event/schema is absent. |
| Administrative utility | `.codex/tools/aidlc-utility.ts` | Status, doctor, intent/space management, initialization, scope changes, recomposition, and codekb path resolution. | Graph, lib, audit, version, intent registry | At risk — broad façade (~4,142 lines); doctor detects only one direction of terminal drift. |
| Graph compiler | `.codex/tools/aidlc-graph.ts`, `.codex/data/stage-graph.json`, `.codex/data/scope-grid.json` | Compiles stage frontmatter, scopes, rules, sensors, templates, and agent metadata. | Stage/agent/rule/sensor files | At risk — central generated contract with no root compile/test pipeline in this checkout. |
| Runtime projector | `.codex/tools/aidlc-runtime.ts` | Compiles and summarizes runtime graph outcomes from audit, state, sensors, and memory. | Audit shards, state, stage graph, artifacts | At risk — `completedStateOverlay` trusts `Status: Completed`, including bypassed values. |
| Version source | `.codex/tools/aidlc-version.ts` | Exposes framework version `2.3.0`. | `CHANGELOG.md` by documented convention | Healthy as a narrow constant; referenced sync test is absent in this checkout. |

## Workflow Definition and Knowledge Components

| Component | Primary paths | Responsibility | Direct dependencies | Health |
|---|---|---|---|---|
| Stage protocol | `.codex/aidlc-common/protocols/` | Defines gate, question, recovery, governance, reviewer, and learning rituals. | Orchestrator skill, state/audit tools | Healthy documentation boundary. |
| Stage catalog | `.codex/aidlc-common/stages/` | Declares 32 lifecycle stages, their conditions, inputs, outputs, agents, scopes, and sensors. | Protocols, agent personas, compiled graph | Healthy declarative model; runtime correctness depends on compiler drift checks not present locally. |
| Agent personas | `.codex/agents/*.md` | Defines role-specific responsibilities and execution quality. | Role knowledge under `.codex/knowledge/` | Healthy, though some TOML profiles may be provider-incompatible in the current environment. |
| Method knowledge | `.codex/knowledge/` | Shared audit, brownfield, architecture, testing, and role methodology. | Stage and agent consumers | Healthy and well documented. |
| Skill packaging | `.agents/skills/` | Exposes the orchestrator, stage runners, and read-only outcome/session tools to Codex. | `.codex/tools/` and stage graph | At risk — 41 directories create generated-surface drift risk without a local root check suite. |
| Scope and sensor registry | `.codex/scopes/`, `.codex/sensors/`, `.codex/data/` | Defines adaptive EXECUTE/SKIP behavior and advisory validation capabilities. | Graph compiler and stage frontmatter imports | Healthy in design; sensor outputs are advisory and not a remote publication proof. |

## Harness Integration Components

| Component | Primary paths | Responsibility | Direct dependencies | Health |
|---|---|---|---|---|
| Codex hook registry | `.codex/hooks.json` | Registers SessionStart, UserPromptSubmit, PostToolUse, compact, subagent, and Stop handlers. | Codex CLI hook contract | Healthy for the scanned Codex version. |
| Codex adapter | `.codex/hooks/aidlc-codex-adapter.ts` | Normalizes Codex payloads, parses `apply_patch`, maps `update_plan`, deduplicates duplicate delivery, and invokes core hooks. | Core hook scripts, temporary filesystem cache | Healthy but critical; relies on observed Codex payload details and fail-open behavior. |
| Session lifecycle | `.codex/hooks/aidlc-session-start.ts`, `aidlc-session-end.ts` | Injects/resumes context and reconciles inferred session ends because Codex lacks SessionEnd. | Adapter, audit, state/session cursors | Healthy with documented inference limitation. |
| Artifact audit/sensors | `.codex/hooks/aidlc-audit-logger.ts`, `aidlc-sensor-fire.ts` | Observes edits and fires advisory artifact validation. | Adapter, stage graph, sensors, audit | Healthy as advisory controls. |
| Status/state sync | `.codex/hooks/aidlc-sync-statusline.ts`, `aidlc-statusline.ts`, `aidlc-validate-state.ts` | Maps active plan steps, renders status, and validates state before compaction. | Adapter, state and audit files | Healthy; not a terminal enforcement boundary. |
| Runtime compiler hook | `.codex/hooks/aidlc-runtime-compile.ts` | Detects transition-class events after Bash calls and rebuilds `runtime-graph.json`. | Adapter, audit shards, `aidlc-runtime.ts` | At risk — projection correctness follows terminal events/state and inherits their bypasses. |
| Stop hook | `.codex/hooks/aidlc-stop.ts` | Prevents premature exit from the forwarding loop with human-wait carve-outs and bounded fail-open safeguards. | Adapter, state, audit, orchestrator `next`, transcript | At risk — correctly enforces routing, but `done` has no independent publication check. |
| Native permissions | `.codex/rules/default.rules` | Pre-allows deterministic Bun tools and selected Git commands. | Codex sandbox/approval system | Degraded for publication — allows `worktree`, `commit`, and `add`, but not `git push`. |

## Construction and Source-Control Components

| Component | Primary paths | Responsibility | Direct dependencies | Health |
|---|---|---|---|---|
| Git worktree adapter | `.codex/tools/aidlc-worktree.ts` | Creates/removes worktrees, performs local merge strategies, fetches for rebase, commits, and verifies worktree events. | Git CLI, `aidlc-lib.ts`, audit | Healthy for local isolation; degraded as a publication adapter because push/remote verification is absent. |
| Bolt coordinator | `.codex/tools/aidlc-bolt.ts` | Couples unit worktree lifecycle with state, audit, and runtime fragment fork/merge. | Worktree, state, audit, runtime tools | Healthy local coordination with documented HOLD-MERGE recovery. |
| Swarm referee | `.codex/tools/aidlc-swarm.ts` | Creates per-unit worktrees, validates convergence and protected specs, and serializes genuine merge-back. | Worktree, Bolt, Git diff, project test command | Healthy convergence boundary; does not publish the intent result. |
| Git repository | `.git`, branch `feature/construction` at scan | Stores local source, refs, branches, commits, and worktrees. | Git 2.52.0, remote `origin` | At risk — branch has no upstream and working tree has 617 changed/untracked/deleted entries. |

## Remote Integration Components

| Component | Primary paths | Responsibility | Direct dependencies | Health |
|---|---|---|---|---|
| GitHub MCP configuration | `.codex/config.toml` | Declares `https://api.githubcopilot.com/mcp/` and credential environment variable `GITHUB_PAT_TOKEN`. | Codex MCP client, environment credentials, network | Degraded — connectivity only; no deterministic publication commands or response contract. |
| Publication evidence | Not present | Should bind repository, remote, branch, reviewed local SHA, pushed remote SHA, Pull Request, and verification timestamp. | Git adapter, GitHub adapter, audit/state machine | Degraded — missing component required by the active intent. |
| Publication policy/guard | Not present | Should decide whether a workflow may enter terminal state and classify Git/non-Git exemptions. | State machine, evidence store, repository classifier | Degraded — missing at every terminal writer. |

## Durable Data Components

| Component | Primary paths | Responsibility | Direct dependencies | Health |
|---|---|---|---|---|
| Intent registry/cursors | `aidlc/spaces/default/intents/intents.json`, `active-intent` | Identifies active/completed intents and repository sets. | `aidlc-lib.ts`, state completion | At risk — canonical completion updates registry, `finalize`/`set` bypasses can leave it in-flight. |
| Workflow records | `aidlc/spaces/default/intents/<intent>/` | Stores state, audit, stage artifacts, runtime graph, sensor/recovery scratch. | All deterministic core components | Healthy durable layout; currently very dirty/untracked relative to HEAD. |
| Layered method memory | `aidlc/spaces/default/memory/` | Stores organization, team, project, and phase practices. | Graph/rule resolver, learning tool | Healthy; active publication rules exist here but are not executable guards. |
| Code knowledge base | `aidlc/spaces/default/codekb/aidlc/` | Durable repository architecture and quality model shared across intents. | Reverse Engineering stage | Healthy after this synthesis; freshness must be tied to the recorded scan baseline. |

## Kanban POC Components

| Component | Primary paths | Responsibility | Direct dependencies | Health |
|---|---|---|---|---|
| Next.js application shell | `kanban-poc/src/app/layout.tsx`, `page.tsx`, `globals.css` | Renders the demonstration page and global layout/style. | Next.js, React | Healthy for POC scope. |
| Kanban feature | `kanban-poc/src/features/kanban/` | Models and renders board, columns, cards, and card movement. | React state/DOM, CSS module | Healthy; client-only and intentionally limited to moving existing cards. |
| Kanban test harness | `kanban-poc/vitest.config.ts`, `src/test/setup.ts`, five test files | Runs jsdom component/model tests with Testing Library. | Vitest, Testing Library, jsdom | Healthy baseline: 23 tests passed; no coverage threshold configured. |

## Critical Dependency Chains

### Normal terminal chain

`handleReport` → `handleApprove` → `handleCompleteWorkflow` → audit shards + `aidlc-state.md` + `intents.json` → runtime compiler → `done`/Stop release.

### Publication chain required by the intent

reviewed local diff → local commit SHA → push to approved remote branch → verify remote branch SHA → create/find Pull Request → verify PR head SHA → persist publication evidence → terminal state transition.

The second chain does not exist in the scanned implementation. It should be introduced as explicit components rather than hidden inside a hook or state lock.

