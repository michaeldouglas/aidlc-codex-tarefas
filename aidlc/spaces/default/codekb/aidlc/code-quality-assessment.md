# Code Quality Assessment — AI-DLC Codex Harness

## Assessment Summary

The framework demonstrates strong methodology documentation, explicit state-machine intent, careful audit/locking commentary, bounded hook behavior, and thoughtful worktree recovery. Its principal quality weakness is verification asymmetry: the standalone Kanban package has a conventional modern test/tooling setup, while the root AI-DLC TypeScript core in this checkout has no executable local test suite, root typecheck/lint configuration, dependency manifest, or CI workflow.

The active GitHub-publication requirement exposes a critical correctness gap: terminal completion is modeled only as local state/audit mutation. Multiple code paths can write `Status: Completed`, and there is no verified remote evidence model.

## Test Baseline

### Kanban POC

The developer scan ran the existing Kanban suite successfully:

- Test files: 5
- Tests: 23 passed
- Duration: 3.68 seconds
- Framework: Vitest 4.1.10
- Environment: jsdom 29.1.1
- UI test utilities: Testing Library React and jest-dom
- Coverage configuration/threshold: absent

Test files are colocated with the page, model, board, column, and card components. This is appropriate for the POC's client-only scope.

### AI-DLC core

No root `tests/` directory or root package/test script exists in the scanned checkout. Source comments refer to files such as `tests/unit/t68-version-changelog-sync.test.ts` and `t95`, but those tests are not present locally. As a result:

- `handleReport`, `handleApprove`, `handleCompleteWorkflow`, `handleFinalize`, and `handleSet` have no runnable local regression suite in this checkout.
- Hook payload normalization, Stop-loop bounds, runtime projection, audit-first failure behavior, and worktree edge cases cannot be independently revalidated from the current repository snapshot.
- The comments may reflect upstream tests, but comments are not executable evidence.

## Static Quality and Build Controls

| Area | AI-DLC framework root | `kanban-poc` |
|---|---|---|
| Dependency manifest | Absent | `package.json` and `package-lock.json` present |
| Typecheck config | Absent | `tsconfig.json`; `npm run typecheck` |
| Lint config | Absent | `eslint.config.mjs`; `npm run lint` |
| Build command | Direct Bun execution; no aggregate root build | `npm run build` |
| Test command | No local root command | `npm test` |
| Coverage threshold | Absent | Absent |
| CI workflow | `.github/workflows` absent | No package-specific CI workflow |

The framework's graph compiler, runner generator, sensors, and doctor act as domain-specific validation tools, but they are not substitutes for TypeScript checking and behavior tests.

## Code Health by Concern

### State and audit integrity — at risk

Strengths:

- `withAuditLock` protects read/decide/audit/write sequences.
- `handleApprove` uses a reentrant outer lock to keep gate approval and advance/completion atomic against concurrent writers.
- Artifact and human-presence guards run before mutation.
- Canonical audit event names are validated centrally.

Weaknesses:

- `handleFinalize` can write `Status: Completed` without `WORKFLOW_COMPLETED` or intent registry completion.
- `handleSet` can write protected terminal fields generically.
- Doctor detects terminal audit without terminal state, but not terminal state without terminal audit/publication evidence.
- `completedStateOverlay` trusts `Status: Completed` and may legitimize bypassed state in summaries.

### Orchestration and finality — degraded for the active requirement

`handleReport` correctly derives finality from the live scope/state override and funnels gated final stages through approval. However, neither it nor the state boundary knows whether reviewed code was committed, pushed, or represented by a GitHub Pull Request. The `done` directive and Stop release therefore prove only local workflow terminal state.

### Hook resilience — healthy with caveats

The Codex adapter handles duplicate delivery, `apply_patch` path extraction, `update_plan` mapping, and the missing SessionEnd event. Advisory hooks fail open, while Stop behavior is time-bounded and capped to prevent session traps. Risks remain because:

- adapter behavior depends on host payload shapes;
- hook health is advisory;
- a publication invariant enforced only by a hook would be bypassable through direct state commands.

### Git/worktree behavior — healthy locally, incomplete remotely

Worktree and swarm code contains explicit guards for sibling worktrees, conflict reporting, protected-file tampering, merge holds, and serialized merge-back. `runGit` provides a concentrated local Git seam. Missing quality capabilities are push, remote/upstream validation, reviewed-file confirmation, remote SHA equality, PR idempotency, and network retry behavior.

### Documentation — strong

`AGENTS.md`, stage protocols, persona files, knowledge documents, source comments, and reference docs are detailed and explain failure modes and invariants. No material TODO markers were found by the developer scan. Some source comments refer to absent or upstream-only tests and can overstate locally verifiable guarantees.

### Maintainability — at risk

The largest modules combine many responsibilities:

- `aidlc-lib.ts` ~4,654 lines
- `aidlc-utility.ts` ~4,142 lines
- `aidlc-orchestrate.ts` ~3,309 lines
- `aidlc-state.ts` ~2,784 lines
- `aidlc-graph.ts` ~1,959 lines
- `aidlc-runtime.ts` ~1,434 lines
- `aidlc-stop.ts` ~1,041 lines

These are change-coupling hotspots. Adding network publication logic directly to the state tool would worsen cohesion and testability.

## Critical Technical Debt

1. **Terminal invariant has multiple writers.** There is no single protected method for entering `Completed`.
2. **Publication evidence is absent.** No schema binds reviewed local SHA, remote SHA, branch, and Pull Request.
3. **GitHub MCP is wiring only.** Authentication config exists, but no deterministic adapter, contract, retry policy, or mocked test seam exists.
4. **Network/lock hazard.** The canonical terminal function holds the audit lock; remote calls inside it would block all state writers and complicate recovery.
5. **Root verification gap.** The framework core has no runnable local unit/integration suite, typecheck, lint, or CI in this checkout.
6. **Dirty baseline.** The scan found 617 working-tree entries (2 modified, 54 deleted, 561 untracked), so `HEAD` does not represent the analyzed framework.
7. **No upstream branch.** `feature/construction` has no configured upstream, increasing publication ambiguity.
8. **Permission gap.** Native rules allow add/commit/worktree but not push.
9. **Dependency hygiene.** `kanban-poc` has extraneous `@img/sharp-wasm32@0.35.3` installed locally.

## Security and Reliability Assessment

- `GITHUB_PAT_TOKEN` is correctly referenced by environment variable rather than embedded in source, but token scope/redaction behavior is undefined.
- Remote identity must be verified; trusting a user-visible remote string without normalizing owner/repository can publish to the wrong target.
- A Pull Request URL alone is insufficient evidence; its head repository, head branch, and head SHA must match the reviewed/pushed commit.
- Publication retries must be idempotent to avoid duplicate Pull Requests or commits.
- Partial failures need explicit states: commit created but push failed, push succeeded but PR failed, PR created but verification failed, evidence written but terminal commit failed.
- Remote operations should have bounded timeouts and retry only transient categories; authentication, authorization, protected-branch, and policy failures require human intervention.
- Audit evidence should contain identifiers and normalized error classes, never bearer tokens, authorization headers, or sensitive remote payloads.

## Recommended Verification Matrix for the Active Change

### Terminal path tests

- Gated final stage cannot complete without valid publication evidence.
- Non-gated final stage cannot complete without the same evidence.
- Recovery of an already-completed final checkbox cannot complete the workflow without evidence.
- `finalize` cannot bypass terminal evidence/audit/registry behavior.
- `set Status=Completed` is rejected or routed through the protected terminal command.
- Non-final `advance` behavior remains unchanged.

### Publication protocol tests

- Clean happy path: reviewed files → commit → push → PR → remote SHA verification → terminal state.
- Existing matching commit/branch/PR is reused idempotently.
- Remote branch SHA differs from local reviewed SHA and completion is rejected.
- Push succeeds but PR creation fails; retry does not create another commit.
- PR exists with wrong head SHA or wrong repository and completion is rejected.
- Missing token, insufficient scope, rate limit, timeout, and protected-branch errors are classified and leave state retryable.
- Network calls are proven to occur outside the audit lock.

### Cross-consumer tests

- `WORKFLOW_COMPLETED`, state `Completed`, registry `complete`, verified publication evidence, runtime summary, and Stop `done` agree.
- Doctor detects both directions of state/audit/evidence drift.
- Runtime overlay does not treat unverified terminal state as approved.
- Sensitive credentials never appear in audit, state, or error output.

### Existing regression checks

- AI-DLC graph compilation and runner generation remain drift-free.
- Hook payload and duplicate-delivery behavior remain stable.
- Worktree/Bolt/swarm tests remain green.
- Kanban POC retains 23 passing tests and its lint/typecheck/build commands remain green.

## Quality Gate Recommendation

The active change should not be accepted solely because a push command and MCP call succeed once. Acceptance requires closure of all terminal writers, durable evidence validation, idempotent recovery, bidirectional doctor checks, and executable tests for failure seams. The preferred design is a mockable publication coordinator outside the state lock plus a pure terminal policy that validates evidence atomically inside the lock.

