# Business Rules — workflow-publication-integration

## Upstream traceability

These rules implement the final integration unit from `unit-of-work.md` and
`unit-of-work-story-map.md`, applying `requirements.md`, `components.md`,
`component-methods.md`, and `services.md`.

## Activation and applicability rules

| Rule | Invariant | Failure |
|---|---|---|
| INT-001 | Codex config value `github-pr` activates mandatory publication for every scope in this workspace | Policy inactive/misconfigured |
| INT-002 | Unset/`off` preserves legacy behavior; any other non-empty value fails closed | Unknown policy |
| INT-003 | GitHub MCP is enabled and its configured tool timeout equals 60 seconds before local preparation | MCP unavailable |
| INT-004 | A genuine non-Git workspace requires bound `NotApplicableEvidence`; missing/malformed Git is not exemption | Evidence invalid |
| INT-005 | Credentials never enter config values, CLI arguments, evidence, audit, or output | Confidentiality failure |

Trace: FR-001–FR-003, FR-015, NFR-003, NFR-008, NFR-010.

## Final-stage and routing rules

| Rule | Invariant | Failure |
|---|---|---|
| INT-006 | Final in-scope stage may become complete while workflow remains Running until guarded publication completion | Premature completion |
| INT-007 | `next` derives one typed action solely from durable attempt/evidence state | Routing drift |
| INT-008 | `report` settles only its emitted action with exact attempt/checkpoint and result schema | Stale/out-of-order report |
| INT-009 | MCP progress updates continuation only; final receipt alone advances one checkpoint | Invalid advancement |
| INT-010 | `halt`, Stop, retry, compaction, timeout, and process exit never grant terminal permission | Fail-open transition |

Trace: FR-016–FR-019, NFR-001, NFR-002, NFR-004, NFR-007.

## Preparation and approval rules

| Rule | Invariant | Failure |
|---|---|---|
| INT-011 | Preparation starts only after exact host-provenance repository/default receipt | Preflight incomplete |
| INT-012 | Full preview binds remote/base/branch/tree/delta/message/frozen timing/scan/Build-Test evidence | Preview incomplete |
| INT-013 | Build/Test block is green, command-complete, digest-valid, active-intent-bound, and equals `testableSourceDigest` | Stale test evidence |
| INT-014 | `testableSourceDigest` excludes only the canonical report that contains it; the full workspace/preview includes that report | Recursive or omitted evidence |
| INT-015 | Empty delta uses `nothing_to_publish` and cannot create approval, commit, PR, or completion | Synthetic publication |
| INT-016 | Approval requires a fresh human turn bound to exact snapshot digest; blanket/ambiguous approval is invalid | Approval invalid |
| INT-017 | Rejection or any bound-field drift requires new preparation and approval; elapsed duration remains frozen | Stale approval |

Trace: FR-004, FR-008–FR-011, FR-013, FR-018, FR-021; NFR-003, NFR-006, NFR-007.

## Side-effect and checkpoint rules

| Rule | Invariant | Failure |
|---|---|---|
| INT-018 | C-02 alone transitions publication checkpoints and never writes terminal workflow state | Ownership violation |
| INT-019 | Each invocation persists at most one side-effect checkpoint; `approved→committed` and `committed→pushed` are separate calls | Crash ambiguity |
| INT-020 | Complete `CommitInputs` is persisted before commit; `LocalCommitReceipt` is persisted before any push | Non-idempotent retry |
| INT-021 | Push uses only persisted commit/branch; PR and SHA operations begin only after exact prior receipt | Out-of-order effect |
| INT-022 | External work occurs outside publication and terminal locks; settlement revalidates CAS identity under lock | Lock/race violation |
| INT-023 | Exact effects are reused; mismatched branch/commit/PR/SHA is conflict, never suffix/force/duplicate | Idempotency failure |

Trace: FR-010, FR-012–FR-014, FR-017–FR-019; NFR-002, NFR-005, NFR-009, NFR-010.

## Terminal invariant rules

| Rule | Invariant | Failure |
|---|---|---|
| INT-024 | Canonical approval, finalize, set, and internal complete-workflow cannot produce Completed without C-08 | Terminal bypass |
| INT-025 | `handleSet Status=Completed` never directly writes the protected field | Terminal bypass |
| INT-026 | Git completion requires schema-valid verified evidence and current local root/remote/base/ref/SHA/workspace equality | Evidence missing/stale |
| INT-027 | Non-Git completion requires current non-Git classification plus matching intent/root/binding | Exemption stale |
| INT-028 | Guard runs before terminal audit/state/registry mutation in the same critical section | TOCTOU failure |
| INT-029 | No network or Git mutation executes under terminal lock | Lock violation |
| INT-030 | Unknown policy, unreadable evidence, timeout, or facts-reader error blocks completion | Fail-open transition |

Trace: FR-015–FR-017; NFR-001, NFR-004, NFR-005, NFR-008, NFR-009.

## Output and audit rules

- Applicable success is printed before completion and exactly equals evidence for
  remote, feature branch, local SHA, confirmed GitHub SHA, PR number/URL, and
  human duration.
- Failure output always contains code, step, retryability, next action, and
  checkpoint, with a safe human summary.
- Registered audit events form a causal chain from start/preview/human approval
  through checkpoints/MCP receipts/verification to terminal transition.
- Evidence and audit retain identifiers/digests only; raw MCP payloads, tokens,
  matched secret bytes, file bodies, and credential-bearing errors are forbidden.

Trace: FR-015, FR-018, FR-020; NFR-003, NFR-004, NFR-007.

## Verification matrix

- Route tests cover every attempt state, pending MCP substep, exact settlement,
  stale/out-of-order reports, rejection, failed retry, compaction, and replay.
- Terminal matrix covers canonical approval, finalize, set, and direct internal
  completion with missing, malformed, mismatched, stale, valid Git, and valid
  non-Git evidence.
- Lock instrumentation fails any network/mutating command under terminal lock and
  injects a last-moment workspace/ref/config drift.
- Side-effect tests crash before/after each persist boundary and assert one commit,
  one remote feature ref, one ready PR, and no force/default push.
- Output tests compare every displayed success field byte-for-byte with evidence
  and scan all channels for secret/provider payload fixtures.
- Codex config tests cover unset/off/github-pr/unknown and MCP timeout mismatch.
- Build and Test runs existing suites plus scoped instrumentation enforcing at
  least 80% line coverage over new/modified publication modules.
