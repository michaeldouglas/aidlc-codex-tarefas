# Requirements — Mandatory GitHub Publication Before Completion

## Intent analysis

The user is redefining the meaning of AI-DLC workflow completion for the Codex
harness. For every workflow whose workspace is a Git repository, `Completed`
must mean that the exact human-reviewed repository snapshot has been committed,
pushed to a GitHub feature branch, attached to an open pull request, and verified
on GitHub by commit SHA. Local construction and test completion alone are not
sufficient.

This analysis consolidates the approved `intent-statement.md` and
`scope-document.md`, the brownfield `business-overview.md`, `architecture.md`,
and `code-structure.md`, and the applicable team practices in `team.md`. The
brownfield evidence identifies three terminal entry paths that must share the
same invariant: canonical approval through `handleReport` / `handleApprove`,
`handleFinalize`, and generic `handleSet` attempts to write `Status=Completed`.

The feature is a fail-closed publication protocol with two boundaries:

1. Local Git prepares, reviews, commits, and pushes the approved snapshot.
2. The existing GitHub MCP creates or locates the pull request and independently
   confirms that its head is the exact local commit SHA.

Only durable verified evidence may authorize the final atomic state mutation.
Network operations must occur outside the workflow audit lock.

## Sources and decision register

| Source | Decisions carried into requirements |
|---|---|
| `intent-statement.md` | Publication is part of done; all reviewed modifications are committed; elapsed time appears in the final commit; failures block completion. |
| `scope-document.md` | Codex-only MVP; GitHub MCP; `feature/<name>` branch; pre-commit review; secrets block; retry is idempotent; no force push, direct-main push, auto-merge, or deployment. |
| `business-overview.md` | Human sponsor, conductor, deterministic core, Git, and GitHub are distinct actors; current completion is local-only. |
| `architecture.md` | Terminal invariant belongs on every terminal writer; remote evidence is a trust boundary; network work cannot run under the audit lock. |
| `code-structure.md` | Main impact area is the TypeScript CLI core; publication should use a narrow policy/evidence module rather than adding network logic to central state handlers. |
| `team.md` practices | Publish all reviewed changes; display remote, branch, files, and message; use `feature/<feature-name>`; record wall-clock duration from intent start. |
| Requirements Q1–Q6 | GitHub default base/target; ready-for-review PR; immutable approved snapshot; no secret-scan bypass; exact-match-only retry; human and machine-readable elapsed-time evidence. |

## Functional requirements

### Applicability and preflight

#### FR-001 — Determine publication applicability

The system shall determine whether the active workspace is inside a Git
repository before any workflow transition to `Completed`.

- **Priority:** Must
- **Source:** Scope rules of applicability
- **Pass:** A non-Git workspace records a deterministic `not-applicable` result
  and may complete without GitHub publication.
- **Fail:** A Git workspace is treated as non-applicable, or a non-Git workspace
  is forced through GitHub publication.

#### FR-002 — Resolve and validate the GitHub repository

For an applicable Git repository, the system shall resolve a GitHub remote,
repository owner/name, authenticated GitHub MCP capability, and the repository's
default branch before creating a commit.

- **Priority:** Must
- **Source:** Scope capabilities 1–2; Requirements Q1
- **Pass:** One unambiguous GitHub repository is resolved and the MCP can read it.
- **Fail:** Missing, non-GitHub, ambiguous, unauthenticated, or unreadable remote
  input allows publication or completion.

#### FR-003 — Fail before local mutation when GitHub prerequisites are missing

The system shall validate the required GitHub MCP operations before staging or
committing files.

- **Priority:** Must
- **Source:** Scope applicability table
- **Pass:** Missing MCP capability or authentication returns an actionable block
  while the working tree and workflow remain uncommitted and incomplete.
- **Fail:** A commit is created before a known MCP prerequisite failure.

### Branch and change-set preparation

#### FR-004 — Derive and persist a protected feature branch

The system shall derive the branch once from the active intent's human-readable
slug: remove the leading date/identifier component, normalize to lowercase ASCII
kebab-case, collapse and trim separators, and truncate the name component to 63
characters. If normalization is empty, use `intent-<intent-id8>`. Prefix the
result with `feature/`, persist it in the first publication attempt, and reuse it
unchanged on retry. The GitHub repository's default branch is both the content
base and pull-request target. For this intent the required result is
`feature/github-publication`.

- **Priority:** Must
- **Source:** Scope capability 3; Requirements Q1
- **Pass:** Repeated derivation produces the persisted deterministic name, the
  published content is based on the remote default tip, and the PR base is that
  default branch.
- **Fail:** The system publishes directly to the default branch or silently uses
  a different base/target.

#### FR-005 — Materialize the complete reviewable repository snapshot

The system shall compare the complete current workspace tree with the resolved
remote default-branch tree and materialize that content delta on the feature
branch. This includes content represented by local commits as well as tracked
modifications, deletions, renames, executable-bit changes, symlinks, and
non-ignored untracked files. Ignored paths remain excluded. A Git submodule is
represented only by its tracked gitlink SHA; dirty submodule worktrees, untracked
nested Git repositories, unavailable Git LFS objects, or any entry the system
cannot reproduce deterministically shall block the preview with an actionable
error.

- **Priority:** Must
- **Source:** Intent confirmed policy; Scope capabilities 4 and 7
- **Pass:** Reconstructing the approved commit from the remote default tree yields
  exactly the approved workspace snapshot and the preview/commit file sets match.
- **Fail:** Local committed content or a reviewable filesystem/Git change is
  silently omitted, an ignored file is added, or an unsupported nested/special
  entry is published without validation.

#### FR-006 — Make `.gitignore` changes explicit

The system may update `.gitignore` only when the update is justified and appears
in the same pre-commit preview and approved snapshot as every other change.

- **Priority:** Must
- **Source:** Scope capability 5; team practice
- **Pass:** The proposed rule and affected `.gitignore` file are visible before
  approval.
- **Fail:** `.gitignore` is changed silently or after snapshot approval.

#### FR-007 — Block detected or unscannable secrets without disclosure

The system shall scan every added or modified blob in the exact delta that the
feature commit introduces over the remote default branch before approval and
commit, using a versioned rule set that includes, at minimum, private-key
material and high-confidence GitHub, AWS, and generic token/password patterns.
Deleted blobs and files already present unchanged in the remote default tree are
not part of the published delta and do not block this publication. The scanner
shall inspect text content independent of extension. Binary, oversized, missing
LFS, unreadable, scanner-error, or otherwise unscannable added/modified content
shall fail closed rather than be silently skipped. Any finding or inability to
complete the scan shall block publication with no MVP bypass, identifying only
the path, rule/error code, and scanner version—never the secret value.

- **Priority:** Must
- **Source:** Scope capability 6; Requirements Q4
- **Pass:** Fixtures for every required rule class, unreadable content, binary or
  configured-size-limit content, missing LFS data, and scanner failure all block;
  detected values are absent from output, evidence, and audit.
- **Fail:** The credential is committed, disclosed, or bypassed.

### Human review and immutable approval

#### FR-008 — Present a complete pre-commit preview

Before commit, the system shall capture a publication-ready timestamp, freeze the
elapsed duration from intent `Start Date` to that timestamp, and display the
remote identity/URL, default base and target, proposed feature branch, complete
file list, planned commit subject/body, and frozen elapsed duration.

- **Priority:** Must
- **Source:** Intent success metric 6; Scope capability 7
- **Pass:** All fields are shown in one review checkpoint before mutation.
- **Fail:** Approval is requested with any required field absent.

#### FR-009 — Bind approval to an exact snapshot

The system shall bind explicit human approval to a reproducible digest of the
remote, base, target, feature branch, file identities and contents, commit
message, publication-ready timestamp, and frozen elapsed-time value shown in the
preview. Passage of wall-clock time after preview does not alter the frozen
value; any data change does.

- **Priority:** Must
- **Source:** Requirements Q3
- **Pass:** Any change to a bound field invalidates approval and creates a new
  preview that requires a new human response.
- **Fail:** A materially changed snapshot is committed under an earlier approval.

### Commit, push, pull request, and verification

#### FR-010 — Create a descriptive, timed commit

The system shall create a commit whose subject describes the work and whose body
contains the approved human-readable wall-clock duration measured from the
intent `Start Date` to the frozen publication-ready timestamp. The commit shall
not recalculate duration after approval.

- **Priority:** Must
- **Source:** Intent success metric 5; Requirements Q6
- **Pass:** The commit contains both work description and a duration equivalent
  to the persisted start/end calculation.
- **Fail:** Either element is absent, duration uses session/CPU time, or the
  committed value differs from the approved frozen value.

#### FR-011 — Persist machine-verifiable timing

The system shall persist the intent start timestamp, publication-ready timestamp,
actual commit timestamp, and total elapsed seconds alongside the human-readable
duration in publication evidence. Total seconds is calculated from intent start
to publication-ready time; commit time is retained separately for audit.

- **Priority:** Must
- **Source:** Requirements Q6
- **Pass:** Recalculation from start and publication-ready timestamps equals
  stored total seconds within timestamp precision; waiting for approval does not
  invalidate or change the value.
- **Fail:** Evidence cannot explain or reproduce the duration in the commit.

#### FR-012 — Push without rewriting remote history

The system shall push the approved commit to the derived feature branch without
force push and without pushing directly to the default branch.

- **Priority:** Must
- **Source:** Intent scope boundaries; Scope out-of-scope rules
- **Pass:** The remote feature ref resolves to the approved local SHA.
- **Fail:** Default-branch content is pushed directly or remote history is forced.

#### FR-013 — Open or locate a ready-for-review pull request

After push succeeds, the system shall require successful Build and Test evidence
from the same intent, bound to the approved source snapshot digest and listing
the commands/checks executed. Missing, failed, unavailable, or stale evidence
shall block. It shall then use the existing GitHub MCP to create a pull request
in ready-for-review state, or locate the single existing pull request that
exactly matches repository, base branch, feature branch, and head SHA.

- **Priority:** Must
- **Source:** Scope capabilities 9–10; Requirements Q2 and Q5
- **Pass:** Current snapshot-bound Build and Test evidence is green and exactly
  one matching open, non-draft PR is returned.
- **Fail:** A draft, closed, ambiguous, or mismatched PR satisfies the guard.

#### FR-014 — Confirm the commit SHA through GitHub

The system shall query GitHub through MCP and confirm that the pull request's
remote head SHA exactly equals the approved local commit SHA.

- **Priority:** Must
- **Source:** Intent success metric 4; Scope capability 11
- **Pass:** Local SHA, pushed branch SHA, and GitHub PR head SHA are identical.
- **Fail:** Prefix matching, stale local data, or branch-name matching alone is
  accepted as confirmation.

### Evidence, terminal invariant, and recovery

#### FR-015 — Persist complete publication evidence

The system shall persist per-intent structured evidence containing at least:
applicability, repository identity, remote name/URL, base branch, feature branch,
approved snapshot digest, local commit SHA, remote branch SHA, PR number/URL/state,
GitHub-confirmed head SHA, provider, start/commit/verification timestamps, elapsed
seconds/human duration, attempt identity, approval evidence, and status.

- **Priority:** Must
- **Source:** Scope capabilities 11–12; brownfield evidence-model gap
- **Pass:** Every applicable completed workflow has all fields and consistent SHA
  values; every non-applicable completion has an explicit exemption record.
- **Fail:** Completion depends on conversational memory or incomplete evidence.

#### FR-016 — Enforce one terminal invariant on every completion writer

The system shall reject every attempt to enter `Status: Completed` unless valid
publication evidence exists for a Git workspace or valid `not-applicable`
evidence exists for a non-Git workspace. The externally reachable terminal paths
are canonical report approval, `handleFinalize`, and generic `handleSet`;
`handleCompleteWorkflow` is the shared internal terminal mutation they must all
route through or be guarded equivalently. Generic `set Status=Completed` shall
not remain an unguarded field write.

- **Priority:** Must
- **Source:** `architecture.md`; project terminal-path practice
- **Pass:** Tests for each terminal route fail closed without evidence and succeed
  only with matching evidence.
- **Fail:** Any command or state writer bypasses the invariant.

#### FR-017 — Separate remote effects from atomic completion

The system shall perform commit/push/PR/SHA confirmation outside the audit lock,
then validate and consume immutable evidence during the terminal state mutation
under the lock.

- **Priority:** Must
- **Source:** Brownfield ADR-OBS-002; project publication practice
- **Pass:** Test instrumentation proves no Git or GitHub network operation occurs
  while the terminal audit lock is held.
- **Fail:** Remote latency holds the state-writer lock or completion consumes
  mutable/unverified evidence.

#### FR-018 — Keep failures incomplete and resumable

If scanning, commit, push, PR creation/lookup, SHA confirmation, or evidence
validation fails, the system shall preserve a non-terminal workflow, record the
failed step without secrets, and provide a safe retry point. If the human rejects
the preview, no commit/push/PR effect may have occurred; the attempt becomes
`revision-required`, retains the workflow as Running, and requires a changed,
fresh preview before approval. If the user abandons after a partial remote effect,
the system shall not delete or force-update that effect; it records the checkpoint
and keeps the workflow incomplete for explicit later resolution.

- **Priority:** Must
- **Source:** Intent confirmed policy; Scope capability 13
- **Pass:** Each injected failure or rejection leaves status non-terminal; preview
  rejection has zero publication effects; and a subsequent retry can continue
  from an identified checkpoint without manual state repair.
- **Fail:** Failure produces `Completed`, corrupts state, or requires deleting
  valid prior effects.

#### FR-019 — Make retries idempotent and conflict-safe

The system shall reuse an existing branch, commit, push, or PR only when
repository, branch, snapshot/commit identity, and PR identity exactly match the
current attempt. Any mismatch shall block and require explicit resolution.

- **Priority:** Must
- **Source:** Scope capability 9; Requirements Q5
- **Pass:** Repeating a partially successful attempt creates no duplicate commit
  or PR; a conflicting remote produces no force update or suffixed branch.
- **Fail:** Retry duplicates effects or mutates an unrelated existing branch/PR.

#### FR-020 — Report verifiable publication results

On successful publication, the system shall show the remote, feature branch,
local/GitHub-confirmed SHA, pull-request number and URL, and elapsed duration
before reporting workflow completion.

- **Priority:** Must
- **Source:** User-requested completion confirmation; Intent success metric 4
- **Pass:** The completion output exposes all fields and they equal persisted
  evidence.
- **Fail:** The user must infer publication from a generic `Completed` message.

#### FR-021 — Block an empty publication delta

If the current workspace tree has no content delta relative to the remote default
branch, the system shall not create an empty commit or synthetic pull request. It
shall block completion with `nothing-to-publish`, keep the workflow Running, and
instruct the user to restore/add the intended changes or resolve an already
published attempt. An exact existing open publication for the persisted attempt
may still be resumed under FR-019; otherwise the mandatory branch-and-PR contract
cannot be waived.

- **Priority:** Must
- **Source:** Intent mandatory branch/PR policy; Scope fail-closed publication
- **Pass:** An empty delta creates no commit or PR and cannot reach `Completed`;
  an exact retained attempt is handled only through idempotent retry validation.
- **Fail:** The system creates an empty commit, invents a no-diff PR, or completes
  without the mandatory existing publication evidence.

## Non-functional requirements

### NFR-001 — Fail-closed integrity

For all applicable terminal routes and all simulated publication failures, the
test suite shall observe zero transitions to `Completed` without exact verified
publication evidence.

### NFR-002 — Idempotency

Replaying the same publication attempt one or more times shall produce one remote
feature ref at the approved SHA and one matching open pull request, with no
duplicate commit caused by retry.

### NFR-003 — Secret confidentiality

Known secret fixtures shall never appear in commit content, stdout/stderr,
publication evidence, or audit output after the scanner identifies them.

### NFR-004 — Audit completeness

Every successful applicable completion shall expose a complete causal chain from
human snapshot approval through local commit, push, PR, SHA confirmation,
evidence consumption, and terminal transition. Every failed attempt shall record
its step and retry identity without sensitive payloads.

### NFR-005 — Concurrency and lock safety

No Git or GitHub remote operation shall execute while the terminal audit lock is
held. Revalidation inside the lock shall reject evidence if current repository,
branch, or SHA identity no longer matches it.

### NFR-006 — Testability and coverage

The publication policy, evidence validation, all terminal writers, and retry
state machine shall have deterministic automated tests. The selected TypeScript
test runner shall report at least 80% line coverage over every new or modified
publication-policy, evidence-validation, terminal-guard, and adapter module
(excluding generated files and test fixtures), and all pre-existing repository
test commands discovered by Build and Test shall remain green.

### NFR-007 — Actionable failure messages

Every blocked completion shall identify the failed publication step, the safe
next action, and the retained retry checkpoint. Each error shall expose the
machine-readable fields `code`, `step`, `retryable`, `nextAction`, and
`checkpointId`, plus a human-readable summary. Messages shall not expose tokens,
credential values, or raw authenticated MCP payloads.

### NFR-008 — Codex compatibility

The policy shall apply to every AI-DLC scope in the Codex harness while preserving
the documented non-Git exemption. No GitLab, Bitbucket, GitHub Enterprise Server,
or other harness compatibility is required by this release.

### NFR-009 — Maintainable separation of concerns

Publication preparation/evidence validation and Git/GitHub adapters shall be
separable from the central state mutation handlers. The state machine consumes a
verified evidence contract; it shall not perform MCP network calls directly.

### NFR-010 — Bounded external operations

Every Git push and GitHub MCP operation shall use a finite configurable timeout,
defaulting to 60 seconds. Timeout, authentication failure, provider error, or
rate-limit response shall fail the current step, retain its checkpoint, keep the
workflow incomplete, and require an explicit retry; the terminal lock shall not
be held while waiting. No end-to-end latency target is imposed because GitHub and
the network are external dependencies.

### NFR-011 — Scanner determinism

The scanner rule-set version and maximum directly scanned blob size shall be
recorded in the preview and evidence. The default maximum is 10 MiB per added or
modified delta blob; a larger non-LFS delta blob or unavailable changed LFS
object blocks publication rather than bypassing the scan. Unchanged default-tree
blobs and deletions are outside the scan universe. Re-running the same scanner
version over the same delta shall return the same findings.

## Constraints

- Use the existing GitHub MCP as the official remote integration; do not add a
  second GitHub provider or paid tool.
- Use local Git for status, branch, staging, commit, and push.
- Feature branches follow `feature/<feature-name>` and target GitHub's default
  branch.
- Pull requests are ready for review; no automatic merge is permitted.
- Direct default-branch push and force push are forbidden.
- The feature is limited to the Codex harness and the existing Bun TypeScript
  filesystem-backed architecture.
- All current working-tree changes are eligible for the approved commit except
  ignored files and changes blocked by secret detection.
- Local commits are treated as content to materialize over the GitHub default
  branch, not as history that must be preserved in the publication commit.
- Build and Test evidence must be bound to the exact approved source snapshot.
- Framework audit event names must remain within the registered taxonomy.

## Assumptions

| ID | Assumption | Rationale | Validation owner/status |
|---|---|---|---|
| A-001 | The active intent has a parseable `Start Date`. | Required for duration frozen at publication-ready preview. | Code Generation must reject missing/invalid start time; unvalidated. |
| A-002 | The GitHub MCP can read repository metadata, create/read pull requests, and read the remote commit/head SHA. | Capabilities were configured but are not yet an executable core contract. | Code Generation preflight; unvalidated. |
| A-003 | The user has Git credentials allowing push to a feature branch. | Local Git owns push and may use credentials independent of MCP. | Runtime preflight; unvalidated. |
| A-004 | GitHub's reported default branch is authoritative for branch base and PR target. | Approved Requirements Q1 recommendation. | MCP repository lookup; confirmed by design decision, runtime value pending. |
| A-005 | Existing audit locking and atomic-write primitives remain the state mutation boundary. | Brownfield architecture relies on them. | Application Design; supported by CodeKB. |

## Out of scope

- Automatically merging the pull request.
- Deploying application or infrastructure after publication.
- Creating a GitHub repository or remote silently.
- Publishing directly to the default branch or rewriting remote history.
- Supporting GitLab, Bitbucket, GitHub Enterprise Server, or non-Codex harnesses.
- Allowing a secret-scan bypass in the MVP.
- Automatically creating a suffixed branch to avoid an identity conflict.
- Excluding reviewed modified files merely because they predate the active intent.
- Preserving local commit topology instead of publishing the approved workspace
  content as a deterministic feature-branch delta.
- Extending `--doctor` diagnostics in this MVP; terminal enforcement and its
  direct tests are required, while broader drift diagnostics are deferred.

## Open questions

No unresolved requirement questions remain. Runtime facts such as the actual
GitHub default branch, available MCP capabilities, authentication, and push
permission are preflight validations rather than product ambiguities.

## Traceability matrix

All downstream references are intentionally marked `Pending` until Application
Design, Units Generation, and Build and Test assign stable identifiers.

| ID | Primary source | Independent verification | Downstream reference |
|---|---|---|---|
| FR-001 | Scope applicability table | Git and non-Git completion fixtures | Pending — AD / Unit / Test |
| FR-002 | Scope capabilities 1–2 | Missing, ambiguous, non-GitHub, unauthenticated remote fixtures | Pending — AD / Unit / Test |
| FR-003 | Scope MCP-before-commit rule | Assert no index/commit mutation on preflight failure | Pending — AD / Unit / Test |
| FR-004 | Scope capability 3, final scenario, Q1 | Slug normalization, fallback, truncation, persistence, base/target tests | Pending — AD / Unit / Test |
| FR-005 | Intent complete-file policy; current brownfield baseline | Workspace-to-remote-default tree equality and special-entry fixtures | Pending — AD / Unit / Test |
| FR-006 | Scope capability 5; team practice | `.gitignore` visibility and post-approval mutation tests | Pending — AD / Unit / Test |
| FR-007 | Scope capability 6; Q4 | Required detector, failure, size, binary, and redaction fixtures | Pending — AD / Unit / Test |
| FR-008 | Intent success metric 6; Q6 | Preview field schema and frozen timestamp test | Pending — AD / Unit / Test |
| FR-009 | Q3 immutable approval | Digest mutation matrix for every bound field | Pending — AD / Unit / Test |
| FR-010 | Intent success metric 5; Q6 | Commit subject/body and frozen-duration assertion | Pending — AD / Unit / Test |
| FR-011 | Q6 evidence recommendation | Timestamp/seconds recomputation test | Pending — AD / Unit / Test |
| FR-012 | Intent scope boundaries | Feature push success; direct/default/force push rejection | Pending — AD / Unit / Test |
| FR-013 | Scope capabilities 9–10; Q2/Q5; Build and Test gate | Green/stale/missing test evidence and PR state/identity fixtures | Pending — AD / Unit / Test |
| FR-014 | Scope capability 11 | Exact local/remote/PR-head SHA equality tests | Pending — AD / Unit / Test |
| FR-015 | Intent success metric 4; Scope capability 12 | Evidence-schema completeness and non-Git exemption tests | Pending — AD / Unit / Test |
| FR-016 | Scope all-terminal-routes rule; CodeKB bypass analysis | Canonical/finalize/set/shared-terminal guard matrix | Pending — AD / Unit / Test |
| FR-017 | CodeKB audit-lock ADR; project practice | Instrumented no-network-under-lock test | Pending — AD / Unit / Test |
| FR-018 | Intent failure policy; Scope capability 13 | Rejection, each failure step, abandonment, and resume fixtures | Pending — AD / Unit / Test |
| FR-019 | Scope idempotency rule; Q5 | Repeated exact attempt and mismatch conflict tests | Pending — AD / Unit / Test |
| FR-020 | User-requested confirmation; Intent metric 4 | Output-to-evidence field equality test | Pending — AD / Unit / Test |
| FR-021 | Intent mandatory branch/PR policy; Scope fail-closed rule | Empty-delta block, no-empty-commit, and exact-retry fixtures | Pending — AD / Unit / Test |
| NFR-001 | Intent zero-unpublished-completion metric | Full terminal/failure matrix | Pending — AD / Unit / Test |
| NFR-002 | Scope zero-duplicate-retry metric | Multi-replay commit/ref/PR cardinality test | Pending — AD / Unit / Test |
| NFR-003 | Scope secret-blocking rule | Cross-channel secret-value absence test | Pending — AD / Unit / Test |
| NFR-004 | Intent auditability goal | Successful and failed causal-chain checks | Pending — AD / Unit / Test |
| NFR-005 | CodeKB audit-lock constraint | Lock instrumentation and stale-evidence race test | Pending — AD / Unit / Test |
| NFR-006 | Org feature testing posture | Instrumented ≥80% scoped line coverage and existing suites | Pending — AD / Unit / Test |
| NFR-007 | Scope actionable error/retry requirement | Error-schema and redaction contract tests | Pending — AD / Unit / Test |
| NFR-008 | Approved Codex-only scope | Scope matrix plus non-Git compatibility tests | Pending — AD / Unit / Test |
| NFR-009 | CodeKB modular-boundary recommendation | Dependency test/review: state layer has no MCP call | Pending — AD / Unit / Test |
| NFR-010 | Intent failure blocking and resumability | Timeout/auth/provider/rate-limit checkpoint tests | Pending — AD / Unit / Test |
| NFR-011 | Q4 fail-closed scanner policy | Version, 10 MiB boundary, LFS, and deterministic replay tests | Pending — AD / Unit / Test |
