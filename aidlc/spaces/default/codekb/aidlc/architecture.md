# Architecture — AI-DLC Codex Harness

## Architecture Analysis

### System Overview

AI-DLC is a filesystem-backed, event-audited modular monolith executed as Bun TypeScript command-line tools. The deterministic engine (`aidlc-orchestrate.ts`) selects one typed directive at a time from compiled stage and scope data. The state machine (`aidlc-state.ts`) owns transitions. Shared primitives in `aidlc-lib.ts` resolve intent paths, parse and mutate Markdown state, load the stage graph, and serialize writers with a directory-based audit lock. Hooks adapt Codex events to the portable framework and refresh derived runtime projections.

The system has an event-driven observation layer but is not event-sourced in the strict sense: `aidlc-state.md` and `intents.json` are authoritative mutable state, while audit shards provide append-only evidence and recovery context. `runtime-graph.json` is a derived projection rebuilt after selected transition events.

### Architectural Style

The dominant style is a **modular CLI monolith with ports at process boundaries**:

- Modules are separate TypeScript executables but share filesystem formats and `aidlc-lib.ts` rather than package-level interfaces.
- Commands coordinate by spawning sibling Bun processes and exchanging JSON/stdout plus on-disk state.
- Codex-specific behavior is isolated in `.codex/hooks/aidlc-codex-adapter.ts`.
- Git is accessed through a local adapter function, `runGit`, in `aidlc-worktree.ts`.
- GitHub is not yet behind an application port; MCP is configuration-only.

This style fits a single-repository developer tool and avoids distributed-system overhead. The trade-off is high coupling around large central files and shared Markdown schemas.

## Component Relationships

```mermaid
flowchart TD
    Human["Human sponsor"] --> Codex["Codex CLI conductor"]
    Codex --> Engine["aidlc-orchestrate.ts"]
    Engine --> Graph["Compiled stage graph and scope grid"]
    Engine --> State["aidlc-state.ts"]
    State --> Lib["aidlc-lib.ts"]
    State --> Audit["aidlc-audit.ts"]
    Lib --> StateFile["aidlc-state.md"]
    Lib --> Registry["intents.json"]
    Audit --> Shards["Per-clone audit shards"]
    State --> RuntimeHook["runtime-compile hook"]
    RuntimeHook --> Runtime["runtime-graph.json"]
    Codex --> HookAdapter["aidlc-codex-adapter.ts"]
    HookAdapter --> Hooks["Session, prompt, tool, compact, subagent, stop hooks"]
    Engine --> Stages["Stage protocols and artifacts"]
    Stages --> CodeKB["Space-level codekb"]
    Engine --> Bolt["aidlc-bolt.ts and aidlc-swarm.ts"]
    Bolt --> Worktree["aidlc-worktree.ts"]
    Worktree --> Git["Local Git repository"]
    Config[".codex/config.toml"] --> GitHubMCP["GitHub MCP endpoint"]
    GitHubMCP -. "not called by terminal state machine" .-> State
```

Text fallback: the human operates through the Codex conductor. The conductor consults the orchestration engine, which reads the compiled graph and delegates mutations to the state tool. State uses shared path/locking primitives and appends audit evidence. Hooks observe Codex events and rebuild projections. Construction tools operate on local Git worktrees. GitHub MCP is configured beside this flow but is not connected to workflow completion.

## Interaction Diagrams

### Canonical gated final-stage completion

```mermaid
sequenceDiagram
    actor Human
    participant Conductor
    participant Engine as aidlc-orchestrate.ts
    participant State as aidlc-state.ts
    participant Audit as aidlc-audit.ts
    participant Files as State and registry files
    participant GitHub

    Human->>Conductor: Approve final stage
    Conductor->>Engine: report --stage slug --result approved
    Engine->>Engine: handleReport computes isFinal
    Engine->>State: approve slug
    State->>State: handleApprove validates artifacts and human presence
    State->>Audit: GATE_APPROVED and STAGE_COMPLETED
    State->>State: handleCompleteWorkflow slug
    State->>Audit: PHASE_COMPLETED and PHASE_VERIFIED
    State->>Audit: WORKFLOW_COMPLETED
    State->>Files: Status=Completed and intent status=complete
    State-->>Engine: completion JSON
    Engine-->>Conductor: done
    Note over State,GitHub: No push, PR, or remote SHA verification occurs
```

Text fallback: approval reaches `handleReport`, which dispatches `approve`. `handleApprove` validates local artifacts and human presence, emits gate/stage events, and invokes `handleCompleteWorkflow`. That function records terminal audit/state/registry changes. GitHub is absent from the transaction.

### Hook and runtime projection after completion

```mermaid
sequenceDiagram
    participant Shell
    participant Adapter as aidlc-codex-adapter.ts
    participant RuntimeHook as aidlc-runtime-compile.ts
    participant Audit as Audit shards
    participant Runtime as aidlc-runtime.ts
    participant Stop as aidlc-stop.ts
    participant Engine as aidlc-orchestrate.ts

    Shell->>Adapter: PostToolUse for report command
    Adapter->>RuntimeHook: normalized Bash payload
    RuntimeHook->>Audit: read merged audit tail
    RuntimeHook->>Runtime: compile on WORKFLOW_COMPLETED
    Runtime->>Runtime: completedStateOverlay trusts Status=Completed
    Stop->>Engine: next
    Engine-->>Stop: kind=done
    Stop-->>Shell: allow stop
```

Text fallback: after a terminal report, the PostToolUse adapter invokes the runtime compiler. It detects `WORKFLOW_COMPLETED` in the audit tail and rebuilds the runtime graph. Runtime summaries additionally trust `Status: Completed`. The Stop hook calls `next`; a `done` result releases the session.

### Local construction worktree flow

```mermaid
sequenceDiagram
    participant Swarm as aidlc-swarm.ts
    participant Bolt as aidlc-bolt.ts
    participant Worktree as aidlc-worktree.ts
    participant Git
    participant Audit

    Swarm->>Worktree: create --slug unit --base main
    Worktree->>Git: git worktree add -b bolt/unit
    Swarm->>Bolt: start --worktree
    Bolt->>Audit: BOLT_STARTED and state fork events
    Swarm->>Swarm: check protected spec and convergence command
    Swarm->>Bolt: complete --merge
    Bolt->>Worktree: merge using squash, merge, or rebase
    Worktree->>Git: local merge and commit operations
    Bolt->>Audit: merge and completion events
    Note over Worktree,Git: No git push or Pull Request operation
```

Text fallback: the swarm creates a Bolt worktree, forks workflow metadata, verifies convergence, and serially merges the unit locally. The worktree layer supports fetch for rebase and local commit/merge/diff operations but not push or Pull Request creation.

## Data Ownership and Trust Boundaries

| Data | Owner | Consumers | Consistency model |
|---|---|---|---|
| Active workflow state | `<record>/aidlc-state.md`, mutated through `aidlc-state.ts` | Engine, hooks, runtime, utility commands | Atomic file writes under audit lock for transition paths. |
| Intent lifecycle | `aidlc/spaces/default/intents/intents.json` | Intent selection, completion, session binding | Updated under workspace lock by intent helpers. |
| Audit evidence | `<record>/audit/*.md` | Runtime compiler, doctor, replay, hooks | Append-only per-clone shards, merged lexically for reads. |
| Runtime projection | `<record>/runtime-graph.json` | Runtime summaries and session reporting | Derived after selected audit events; can lag if hooks fail. |
| Stage artifacts | `<record>/<phase>/<stage>/` and `codekb` | Artifact guards, reviewers, later stages | Filesystem presence and optional sensor checks. |
| Local source control | `.git` plus Bolt worktrees | Worktree/Bolt/swarm tools | Git object/ref semantics; local only in current workflow. |
| Remote publication | GitHub | Intended terminal completion guard | No durable model or owner in current code. |

The critical new trust boundary is GitHub. A local branch name or local commit SHA is not proof of remote publication. Evidence must be acquired from the remote and bound to the reviewed local commit before terminal state can trust it.

## Terminal-State Analysis

### Canonical path

- `.codex/tools/aidlc-orchestrate.ts:2939` — `handleReport` validates the reported stage, checks per-unit coverage, determines `isFinal` via `nextInScopeStage`, and chooses `approve`, `advance`, or `complete-workflow`.
- `.codex/tools/aidlc-state.ts:1529` — `handleApprove` enforces artifact and human-presence guards, emits gate/stage audit events, writes the completed checkbox, and delegates to `handleCompleteWorkflow` when no next stage exists.
- `.codex/tools/aidlc-state.ts:1333` — `handleCompleteWorkflow` sets `Status: Completed`, emits terminal audit events, writes state, and updates the active intent registry row to `complete`.

### Bypass paths and secondary consumers

- `.codex/tools/aidlc-state.ts:1248` — `handleFinalize` can set `Status: Completed` when there is no next stage but does not emit `WORKFLOW_COMPLETED` or update the intent registry.
- `.codex/tools/aidlc-state.ts:500` — generic `handleSet` accepts arbitrary `field=value`, including `Status=Completed`, without terminal invariant validation.
- `.codex/tools/aidlc-runtime.ts:917` — `completedStateOverlay` trusts the state field `Status: Completed` when deriving summary outcomes.
- `.codex/tools/aidlc-utility.ts:773` — doctor detects audit-terminal-with-nonterminal-state drift, but does not detect terminal-state-without-terminal-audit evidence.
- `.codex/hooks/aidlc-stop.ts:800` onward — the Stop hook consults `next` and allows termination when the engine returns `done`; it does not independently verify publication.

These paths mean a publication guard placed only in `handleReport` would be incomplete. The invariant belongs at every state transition capable of entering the terminal state, with generic mutation either restricted or routed through the same guard.

## Key Design Decisions Observed

### ADR-OBS-001: Tool-owned deterministic transitions

**Context:** Conversational agents are non-deterministic and can forget routing steps.

**Decision:** The conductor asks `aidlc-orchestrate.ts` for a typed directive and commits results through `aidlc-state.ts`; prose does not write transitions.

**Consequences:** Routing and audit behavior are repeatable and testable. The main state tool becomes a high-risk coupling hotspot.

**Alternatives rejected:** Allowing the conductor to edit Markdown directly or infer finality in prose would reduce boilerplate but break replayability and invariant enforcement.

**Security/compliance:** Central transition ownership supports evidence integrity, provided all terminal writers are closed.

### ADR-OBS-002: Audit-first state mutation under one lock

**Context:** State and audit must not diverge under concurrency or partial failure.

**Decision:** Transition handlers use a reentrant directory-based audit lock, emit audit rows before the state write, and then commit state/registry mutations.

**Consequences:** Lost updates are reduced and recovery has evidence. Slow work inside the lock blocks all writers, so remote network calls must not occur there.

**Alternatives rejected:** Best-effort audit after state mutation risks completed state without evidence; database transactions would add infrastructure inappropriate for a local CLI.

**Security/compliance:** Audit order is valuable, but secrets and remote response bodies must be redacted before persistence.

### ADR-OBS-003: Harness behavior behind a Codex adapter

**Context:** The portable framework expects Claude-shaped hook payloads while Codex uses different tool names and duplicate delivery behavior.

**Decision:** `aidlc-codex-adapter.ts` normalizes events, deduplicates duplicate deliveries by replay, and invokes portable core hooks.

**Consequences:** Portable hook logic remains shared. The adapter is a critical compatibility layer and must track Codex payload evolution.

**Alternatives rejected:** Forking every core hook for Codex would multiply drift; requiring Codex to emit another harness's schema is not controllable.

**Security/compliance:** Adapter parsing is fail-open for advisory hooks and bounded for Stop behavior, preventing a malformed payload from trapping sessions.

## Architectural Risks and Improvement Opportunities

1. **Introduce an explicit publication boundary.** Model publication as a port with local Git and GitHub MCP adapters. The terminal state machine should consume verified evidence, not perform network work directly.
2. **Use a two-phase, idempotent protocol.** Prepare/review local publication facts; perform commit/push/PR outside the audit lock; verify remote SHA; then atomically record evidence and complete. Retry keys should be derived from intent UUID, repository, branch, and reviewed commit SHA.
3. **Close terminal writers.** `handleFinalize` must not bypass terminal audit/registry semantics, and `handleSet` must reject or specially route protected terminal fields.
4. **Define a publication evidence schema.** At minimum: repository identity, remote name/URL, branch, local reviewed SHA, remote SHA, PR number/URL, base branch, verification timestamp, provider, and attempt/idempotency identifier.
5. **Extend doctor bidirectionally.** Detect both terminal audit without terminal state and terminal state without verified publication/audit evidence.
6. **Keep network calls outside the audit lock.** Only evidence validation and terminal commit belong inside the critical section; otherwise a slow or unavailable remote can block all workflow state writers.
7. **Decompose high-fan-in modules.** `aidlc-lib.ts`, `aidlc-utility.ts`, `aidlc-orchestrate.ts`, and `aidlc-state.ts` should expose narrower modules for state transition policy, evidence validation, Git operations, and external publication.

