# Business Overview — AI-DLC Codex Harness

## Business Domain and Purpose

This repository is the Codex CLI distribution of AI-DLC (AI-Driven Development Life Cycle), a deterministic workflow framework for conducting software delivery through initialization, ideation, inception, construction, and operation. Its business value is not an end-user SaaS API; it is a governed execution system that lets a human sponsor and specialized AI agents move an engineering intent through explicit stages while retaining approval, traceability, recovery, and audit evidence.

The brownfield repository contains two distinct products:

- The AI-DLC framework under `.codex/`, `.agents/`, and `aidlc/`, which is the principal system analyzed here.
- A standalone demonstration application under `kanban-poc/`, a Next.js visual Kanban proof of concept with no backend API or database.

The active intent, recorded in `aidlc/spaces/default/intents/260816-github-publication/aidlc-state.md`, changes the business definition of workflow completion: a Git-backed workflow must not be considered complete until the reviewed changes are published to a remote branch and a Pull Request exists on GitHub with verifiable remote evidence.

## Primary Business Capabilities

| Capability | Current implementation | Business outcome |
|---|---|---|
| Intent lifecycle | `.codex/tools/aidlc-orchestrate.ts`, `.codex/tools/aidlc-state.ts`, and `.codex/tools/aidlc-utility.ts` | Starts, advances, parks, resumes, and completes scoped delivery workflows. |
| Adaptive planning | Compiled stage graph and scope grid in `.codex/data/` plus `recompose` in `aidlc-utility.ts` | Executes only the stages selected for a scope or approved recomposition. |
| Human governance | Gate states and `handleApprove` in `aidlc-state.ts`; human-turn evidence minted by `.codex/hooks/aidlc-codex-adapter.ts` | Requires an explicit human decision for gated stages and records that decision. |
| Deterministic audit | `.codex/tools/aidlc-audit.ts`, per-clone audit shards, and the shared audit lock in `aidlc-lib.ts` | Produces replayable evidence for state transitions and prevents concurrent lost updates. |
| Artifact governance | Stage definitions under `.codex/aidlc-common/stages/`, artifact guards, sensors, and durable `codekb` | Ensures stage completion has on-disk work products and reusable knowledge. |
| Construction isolation | `.codex/tools/aidlc-worktree.ts`, `aidlc-bolt.ts`, and `aidlc-swarm.ts` | Runs implementation units in isolated Git worktrees and serializes merge-back. |
| Harness integration | `.codex/hooks.json` and `.codex/hooks/aidlc-codex-adapter.ts` | Maps Codex lifecycle events to framework hooks without changing the portable core. |
| Method learning | `aidlc/spaces/default/memory/`, `aidlc-learnings.ts`, and sensors | Converts approved corrections into future project or team practices. |
| Demonstration UI | `kanban-poc/src/app/` and `kanban-poc/src/features/kanban/` | Demonstrates client-side movement of existing Kanban cards. |

## Actors and Responsibilities

- **Human sponsor/approver** — defines the intent, answers structured questions, reviews artifacts and publication details, and approves gates.
- **AI-DLC conductor** — asks the deterministic engine for the next directive, executes the named stage, and reports the result.
- **Domain agents** — product, architect, developer, quality, delivery, security, platform, operations, and design roles that create or review stage artifacts.
- **Deterministic core** — owns routing, state mutation, audit events, stage finality, artifact guards, and recovery semantics.
- **Git** — owns local repository state, branches, commits, diffs, and worktrees.
- **GitHub** — intended remote system of record for the publication requirement; currently exposed only through MCP configuration, not through a deterministic completion contract.
- **Codex CLI** — host runtime that emits session, prompt, tool, compaction, subagent, and stop events.

## Key Business Transactions

### Stage progression

The conductor receives a `run-stage` directive from `aidlc-orchestrate.ts`, produces the declared artifacts, and reports the outcome. Gated stages route through `handleReport` to `handleApprove`; non-gated stages route to `advance` or, if final, `complete-workflow`. Audit and state changes are committed by the state tool, not by conversational prose.

### Workflow completion

The canonical final-stage transaction is local today. `handleReport` computes finality with `nextInScopeStage`; `handleApprove` validates artifacts and human presence, writes `GATE_APPROVED` and `STAGE_COMPLETED`, then calls `handleCompleteWorkflow`. `handleCompleteWorkflow` writes `Status: Completed`, terminal phase events, `WORKFLOW_COMPLETED`, and the intent registry status. No Git remote, pushed SHA, Pull Request, or GitHub evidence participates in that decision.

### Construction delivery

`aidlc-worktree.ts` creates isolated Bolt branches, performs local merge/rebase/squash operations, and records merge evidence. `aidlc-bolt.ts` coordinates state/audit/runtime fragments; `aidlc-swarm.ts` verifies convergence before serialized merge-back. These capabilities stop at the local repository boundary: there is no push, remote-branch verification, Pull Request creation, or remote-SHA confirmation.

## Current Business Gap

The repository's learned practices require publication as a universal condition of completion and prescribe a hybrid model: Git performs local staging/commit/push, while GitHub MCP opens the Pull Request and confirms the remote SHA. The executable system does not yet enforce those practices.

The gap has four concrete dimensions:

1. **No terminal precondition** — `handleCompleteWorkflow` has no publication-evidence input or guard.
2. **Multiple completion writers** — `handleFinalize` and generic `handleSet` can create `Status: Completed` without the canonical terminal audit and registry effects.
3. **No evidence model** — there is no durable schema for remote, branch, commit SHA, pushed SHA, Pull Request URL/number, verification timestamp, or publication attempt status.
4. **No GitHub adapter** — `.codex/config.toml` configures the GitHub MCP endpoint and `GITHUB_PAT_TOKEN`, but deterministic tools do not call a publication abstraction or validate the MCP result.

## Scope Boundaries

The framework manages delivery workflow metadata and local repository operations. It does not currently host an HTTP service, persist business data in a database, or provide a public SDK. The `kanban-poc` application is independent of terminal workflow semantics and should not be mistaken for the framework's control plane.

The active change is cross-cutting because “Completed” is consumed by the orchestrator's `done` directive, the Stop hook, runtime summaries, the intent registry, audit readers, status output, and recovery/doctor logic. Correctness therefore depends on one authoritative terminal invariant rather than on adding a GitHub call to only one conversational path.

## Business Risks and Success Criteria

### Risks

- A workflow can be reported as complete while changes exist only locally.
- A Pull Request may point at a different SHA than the locally reviewed commit.
- Retrying publication can create duplicate commits, pushes, or Pull Requests without idempotency keys.
- Network access inside the audit lock can block all state writers and leave ambiguous partial completion.
- A generic field mutation can bypass business invariants if `Status=Completed` remains writable through `set`.

### Success criteria for the intended change

- Every terminal path applies the same publication guard for Git repositories.
- Publication produces durable, auditable evidence that binds local reviewed commit, remote branch SHA, and Pull Request.
- Failure or missing authority leaves the workflow non-terminal and safely retryable.
- Network work occurs outside the state/audit critical section; only verified evidence is atomically consumed during completion.
- Non-Git workspaces remain compatible and have an explicit, deterministic exemption policy.

