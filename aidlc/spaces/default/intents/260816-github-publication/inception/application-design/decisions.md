# Architecture Decisions — Mandatory GitHub Publication

This decision set traces to `requirements.md` and the brownfield
`architecture.md` and `component-inventory.md`. `stories.md` and a standalone
`team-practices.md` were not produced by the approved minimal workflow; layered
rules from `team.md` and `project.md` are applied instead.

## Decision index

| ADR | Decision | Status | Requirements |
|---|---|---|---|
| ADR-001 | Ports and adapters around a provider-neutral publication domain | Proposed | FR-015–FR-019, NFR-005, NFR-009 |
| ADR-002 | Codex host MCP events as normalized, provenance-bound receipts | Proposed | FR-002–FR-003, FR-013–FR-015, NFR-003, NFR-007, NFR-010 |
| ADR-003 | Typed resumable `publish-workflow` directive before terminal state | Proposed | FR-008–FR-009, FR-016–FR-020, NFR-001–NFR-002 |
| ADR-004 | Alternate Git index and commit-tree over the remote default parent | Proposed | FR-004–FR-005, FR-010–FR-012, FR-021 |
| ADR-005 | Per-intent schema-versioned JSON evidence | Proposed | FR-011, FR-015, FR-018–FR-020, NFR-004 |
| ADR-006 | Codex opt-in policy through explicit environment configuration | Proposed | FR-001–FR-003, NFR-008 |
| ADR-007 | Fail-closed scan of added/modified publication delta | Proposed | FR-007, NFR-003, NFR-011 |

The options below were presented in `application-design-questions.md`; the user
selected option A for Q1–Q6. ADR status becomes Accepted only at this stage's
approval gate.

## ADR-001 — Ports and adapters around publication

### Context

The brownfield state/orchestration files are coupling hotspots, while GitHub is a
new trust boundary. Requirements demand deterministic testing and forbid network
work under the terminal lock.

### Decision

Create a pure publication domain, local coordinator, Git/scanner/evidence
adapters, Codex MCP bridge, orchestration router, and terminal guard. State
consumes verified evidence plus a narrow bounded read-only local-facts port; it
never owns publication effects or a remote/MCP adapter.

### Consequences

- **Positive:** Pure invariant tests; GitHub/MCP change is isolated; no remote
  network in state; terminal routes share one guard and detect last-moment local
  drift.
- **Negative:** More files and explicit contracts; orchestration has additional
  checkpoints.
- **Security/compliance:** Credentials remain outside the core; evidence has an
  allowlisted schema and audit trail.
- **Reversibility:** High; modules can be consolidated later without changing the
  evidence contract.

### Alternatives Rejected

- **Single publication CLI:** fewer files, but mixes domain, Git, MCP, evidence,
  and routing and recreates the current coupling hotspot.
- **Embed in `aidlc-state.ts`:** direct invariant access, but would hold terminal
  concerns and likely network effects inside the highest-risk locked module.

## ADR-002 — Codex conductor bridges GitHub MCP

### Context

The GitHub MCP is installed in the Codex harness. Deterministic Bun tools do not
own MCP sessions and must not receive `GITHUB_PAT_TOKEN` or duplicate GitHub HTTP
integration.

### Decision

The typed publication directive instructs the Codex conductor to perform specific
MCP operations. A Codex PostToolUse hook—not conversational prose or a public
`record-mcp` command—receives the actual host event, matches tool-use/request
identity to the pending checkpoint, normalizes allowlisted fields in memory, and
persists safe provenance/digests. PR creation/read and final SHA readback are
distinct MCP operations.

### Consequences

- **Positive:** Reuses the official integration; no token handling in core;
  provider payload changes are isolated; arbitrary scalar receipt injection is
  rejected.
- **Negative:** Publication requires an active compatible Codex conductor and is
  not a fully headless core command.
- **Security/compliance:** PAT and raw response never enter CLI arguments, evidence,
  audit, or commit content. The trust boundary is the local OS account, Codex host,
  MCP connector, hook registry, framework, and Git executable. A malicious owner
  able to replace all local enforcement/evidence is explicitly outside scope.
- **Reversibility:** Medium-high; a future provider adapter can emit the same
  normalized receipt contract.

### Alternatives Rejected

- **Direct GitHub HTTP from core:** headless, but violates the MCP decision,
  duplicates authentication, and expands secret exposure.
- **GitHub CLI:** familiar local tool, but adds an undeclared dependency and
  abandons the required MCP integration.
- **Cryptographically signed remote receipt:** stronger non-repudiation, but the
  installed MCP exposes no provider-signed receipt contract; inventing one is not
  implementable. Host provenance is appropriate for the trusted-local threat model.

## ADR-003 — Typed resumable publication directive

### Context

Publishing is multi-step, requires a second human approval over exact data, spans
local and remote side effects, and must resume after partial failure. Performing
it inside the final report would make one long non-atomic call and could hold
locks or lose checkpoints.

### Decision

Add `kind: "publish-workflow"` with action-specific payloads beginning with
`inspect-repository`, followed by preparation and publication actions. Final-stage approval
completes the stage but leaves workflow `Status: Running`. `next` derives the
action from durable attempt state. Only `verified` enables guarded completion.

### Consequences

- **Positive:** Explicit operator experience; deterministic retries; exact action
  validation; Stop cannot confuse stage completion with workflow completion.
- **Negative:** The skill/conductor, engine directive union, report parser, Stop
  hook, and tests must learn one new directive kind.
- **Security/compliance:** Preview approval and every MCP result are correlated to
  immutable attempt/checkpoint identifiers.
- **Reversibility:** Medium; removing it requires migrating in-flight publication
  attempts.

### Alternatives Rejected

- **Generic `print` directives:** reuses an existing kind but loses typed actions,
  receipt schemas, and exhaustive handling.
- **Publish inside final report:** fewer round trips but couples human/network work
  to state transition and undermines safe retry.

## ADR-004 — Alternate Git index rooted at remote default

### Context

The repository has a large dirty working tree and the approved result includes
local committed and uncommitted content. Changing the checked-out branch or index
would damage user state. The PR must be based on GitHub's default branch and
contain one deterministic delta.

### Decision

Canonicalize the local GitHub remote identity, obtain default branch name and full
SHA through MCP, fetch that exact ref to a temporary namespace, and require local
fetch SHA equality. Then use `GIT_INDEX_FILE` in a narrow temporary directory,
seed it with that remote default tree, stage the current workspace snapshot, write
the tree, and create one commit through Git plumbing with the verified default
commit as parent. Update only the persisted local feature ref, then push without
force. Preflight verifies authenticated read transport; actual push is the only
authoritative write-permission check and its failure preserves `committed`.

### Consequences

- **Positive:** User branch/index untouched; one deterministic commit; full
  snapshot delta includes local commit content without preserving unrelated
  topology.
- **Negative:** Git plumbing and special-file handling need careful cross-platform
  tests; alternate index cleanup must be robust.
- **Security/compliance:** Scanner reads the exact candidate tree delta before
  commit creation; credentials are not passed as command arguments; stale local
  remote-tracking refs cannot define the base.
- **Reversibility:** Medium-high; a temporary-worktree adapter could replace C-03
  behind the same contract.

### Alternatives Rejected

- **Temporary worktree plus copy:** preserves the main checkout but copying a large
  snapshot risks metadata/symlink drift and more filesystem churn.
- **Checkout/stage in place:** simplest Git flow but mutates the user's branch and
  index and cannot safely preserve the current dirty state.

## ADR-005 — Per-intent JSON publication evidence

### Context

Markdown audit is append-only history, not a typed current checkpoint. State
Markdown should not absorb provider-specific fields. Publication must resume and
must bind terminal completion to machine-verifiable evidence.

### Decision

Store canonical schema-versioned `preview.json`, `attempt.json`, and
`verified-evidence.json` under `<record>/publication/`. Persist atomically and
reference digests/identifiers from registered audit events.

### Consequences

- **Positive:** Typed validation; replayable checkpoints; per-intent isolation;
  small state-machine integration surface.
- **Negative:** Schema evolution and stale-evidence handling are required.
- **Security/compliance:** Strict allowlist excludes raw payloads, tokens, secret
  values, and file contents.
- **Reversibility:** High; JSON can be migrated or projected into another store.

### Alternatives Rejected

- **Audit only:** durable but awkward for atomic current-state validation and
  idempotent updates.
- **Workspace-global file:** simpler discovery but couples concurrent intents and
  risks evidence cross-contamination.

## ADR-006 — Explicit Codex opt-in policy

### Context

The user limited enforcement to Codex, while project instructions require the
core to remain portable and other harness distributions must not change behavior
implicitly.

### Decision

Set `AIDLC_COMPLETION_PUBLICATION=github-pr` in Codex project shell environment.
The provider-neutral core guard activates only for the recognized policy. Unset
means legacy/off behavior; an unknown non-empty value fails closed.

### Consequences

- **Positive:** Explicit, testable activation; portable core; no inference from
  incidental MCP or remote configuration.
- **Negative:** Misconfigured sessions block terminal completion until corrected.
- **Security/compliance:** Policy is non-secret and auditable; credentials remain
  separate.
- **Reversibility:** High; remove/change the project setting.

### Alternatives Rejected

- **Infer from MCP presence:** an installed connector does not prove the user
  enabled mandatory publication or that capabilities/authentication are valid.
- **Infer from GitHub remote URL:** violates explicit Codex-only activation and
  can surprise scripts or other harnesses sharing the repository.

## ADR-007 — Fail-closed scan of the publication delta

### Context

The feature must publish all reviewed changes but must never publish detected
credentials. Scanning the full default tree would expand scope into remediation
of unchanged historical content; silently skipping binaries/large files would
weaken the guarantee.

### Decision

Scan every added/modified delta blob with versioned rules. Exclude deletions and
unchanged default-tree blobs. Block on detection, binary/unscannable content,
oversized non-LFS blobs, unavailable changed LFS objects, or scanner failure.

### Consequences

- **Positive:** The guarantee precisely covers content introduced by the PR;
  results are reproducible and redacted.
- **Negative:** Legitimate binary/large changes require removal or a future
  reviewed extension; there is no MVP bypass.
- **Security/compliance:** Findings expose only path/rule/error IDs and scanner
  metadata.
- **Reversibility:** Medium-high; future safe binary scanners or audited exception
  policy can extend C-04 without changing terminal evidence semantics.

### Alternatives Rejected

- **Scan entire repository tree:** stronger repository hygiene, but blocks on
  unrelated pre-existing default-branch content and exceeds approved scope.
- **Warn or allow override:** preserves velocity but violates the no-bypass,
  fail-closed requirement.

## Requirements-to-design coverage

| Requirement | Owning design elements | Verification seam |
|---|---|---|
| FR-001 | C-01/C-05/C-08/C-10; ADR-005/006 | Persisted non-Git schema, reclassification, root/intent binding, and Git policy fixtures |
| FR-002 | C-03, C-06; ADR-002/004 | Remote canonicalization + MCP repository receipt |
| FR-003 | C-02, C-06/C-07; ADR-002/003 | Missing MCP blocks before preview/commit |
| FR-004 | C-01/C-03; ADR-004 | Slug/base/target/ref tests |
| FR-005 | C-03; ADR-004 | Workspace-vs-default tree equality and special-entry tests |
| FR-006 | C-03 plus preview UX in `components.md` | `.gitignore` delta visible and digest-bound |
| FR-007 | C-04; ADR-007 | Detector, binary, size, LFS, and failure fixtures |
| FR-008 | C-02/C-05/C-07 | Complete `PublicationPreviewView` contract |
| FR-009 | C-01/C-02; ADR-003/005 | Digest mutation and human-turn binding tests |
| FR-010 | C-01/C-03 | Commit subject/body and frozen duration tests |
| FR-011 | C-01/C-05; ADR-005 | Timestamp/seconds schema recomputation |
| FR-012 | C-03; ADR-004 | No-force feature push and default-branch rejection |
| FR-013 | C-02/C-06; ADR-002/003 | Build/Test evidence binding + ready PR receipt |
| FR-014 | C-06/C-01; ADR-002 | Separate MCP read and full-SHA equality |
| FR-015 | C-01/C-05/C-09; ADR-005 | Schema/provenance/completeness fixtures |
| FR-016 | C-08; ADR-001/003 | Approve/finalize/set/shared-terminal matrix |
| FR-017 | C-02/C-08; ADR-001/003 | Instrument no remote operation under terminal lock |
| FR-018 | C-02/C-05/C-07 | Failure/rejection/abandon/resume state matrix |
| FR-019 | C-01/C-02/C-03/C-06 | Exact replay and mismatch-conflict fixtures |
| FR-020 | C-07 preview/success view | Output-to-evidence equality |
| FR-021 | C-03/C-02 | Empty-delta block and no-empty-commit assertion |
| NFR-001 | C-08 + terminal-path tests | Zero unpublished terminal transitions |
| NFR-002 | C-01/C-02/C-03/C-06 | Multi-replay cardinality tests |
| NFR-003 | C-04/C-06/C-09; ADR-002/007 | Secret/token absence across output/evidence/audit |
| NFR-004 | C-05/C-09 | Complete causal audit/evidence chain |
| NFR-005 | C-08 read-only facts port | Lock instrumentation + stale-snapshot race |
| NFR-006 | All new/modified publication modules | Selected TS runner ≥80% scoped line coverage; existing suites green |
| NFR-007 | `PublicationError` + user interaction states | Required error fields and redaction per failure |
| NFR-008 | C-10; ADR-006 | Codex scope matrix and non-Git compatibility |
| NFR-009 | C-01–C-08 boundaries; ADR-001 | Dependency rule: state has no remote/MCP edge |
| NFR-010 | C-02/C-03/C-06 service contracts | 60-second default timeout, auth/provider/rate-limit checkpoints |
| NFR-011 | C-04; ADR-007 | Rule version, 10 MiB boundary, LFS, deterministic replay |

## Verification architecture

- **Pure unit tests:** canonical JSON/digests, schema validation, state transitions,
  branch normalization, evidence binding, error shape, and terminal decisions.
- **Temporary-repository integration tests:** HTTPS/SSH remote canonicalization,
  fetch SHA equality, alternate index, modes/symlinks/renames/deletions, empty
  delta, current index preservation, commit reuse, push conflict, and read-only
  facts under the lock.
- **Codex hook contract tests:** recorded MCP PostToolUse fixtures for repository,
  PR, and SHA operations; wrong server/tool-use/request/checkpoint and arbitrary
  CLI receipt attempts must be rejected; raw payload and tokens must not persist.
- **State regression tests:** canonical approval, `finalize`, `set`, and direct
  `complete-workflow` all fail without valid evidence and succeed with current
  matching evidence or explicit non-Git exemption.
- **Timeout/error tests:** Git and MCP operations default to 60 seconds and map
  timeout, authentication, provider, and rate-limit results to the required
  `code`, `step`, `retryable`, `nextAction`, and `checkpointId` fields.
- **Coverage gate:** the chosen TypeScript runner instruments every new/modified
  publication-policy, evidence, terminal-guard, adapter, and hook module, excludes
  generated files/fixtures, and enforces at least 80% line coverage; every
  pre-existing test command discovered by Build and Test also remains green.

## Cross-decision constraints

- Network calls occur outside the terminal audit lock.
- Every external effect is idempotent and identity-checked before reuse.
- No force push, default-branch push, automatic merge, or automatic compensation.
- State completion reads evidence from disk and never trusts conversational claims.
- Event emitters register publication event names in the canonical taxonomy first.
- No AWS/infrastructure design is required for this local Codex feature.
