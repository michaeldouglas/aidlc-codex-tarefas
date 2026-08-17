# Business Logic Model — workflow-publication-integration

## Upstream traceability

This design realizes `workflow-publication-integration` from `unit-of-work.md`
and `unit-of-work-story-map.md`. It implements C-02, C-07, C-08, and C-10 from
`components.md` through the contracts in `component-methods.md`, preserves the
service sequencing in `services.md`, and enforces `requirements.md`.

## Activation and final-stage interception

C-10 sets `AIDLC_COMPLETION_PUBLICATION=github-pr` in the Codex project
`.codex/config.toml` `[shell_environment_policy.set]`. Unset or `off` preserves
legacy behavior; `github-pr` activates this workflow for every AI-DLC scope in
this Codex workspace; any other non-empty value fails closed. Configuration also
sets GitHub MCP `tool_timeout_sec = 60`, which must equal the persisted MCP
request timeout. Neither setting contains credentials.

When the final in-scope Build and Test approval is accepted, the engine records
that stage as completed but deliberately leaves workflow `Status: Running`.
It does not emit `WORKFLOW_COMPLETED`, close the intent, or move the active cursor.
On the next engine evaluation, C-07 enters the publication router. Earlier stage
approvals behave unchanged. Skipped Operation stages cannot become a shortcut to
terminal state.

This interception is based on the compiled active execution plan, not a hardcoded
stage number. Therefore recomposed scopes still publish after their last executed
stage, while Build/Test evidence remains mandatory for this feature's approved
plan.

## Coordinator transaction model

C-02 is the only owner of publication checkpoint transitions. It composes pure
C-01 validation, C-03 Git, C-04 scanning, C-05 evidence persistence, C-06's
injected receipt sink, and C-09 audit emission. It never writes workflow terminal
state and never calls MCP directly.

Every public invocation:

1. resolves the active intent/record and recognized policy;
2. acquires the publication/audit lock only to read, compare-and-set, persist,
   and emit safe audit data;
3. releases that lock before Git network, GitHub MCP, scanning, or other bounded
   work;
4. performs one missing action using immutable input identity;
5. reacquires the lock, revalidates attempt/checkpoint/revision, and atomically
   records at most one durable side-effect checkpoint;
6. returns one JSON envelope and safe diagnostics.

File persistence uses C-05 canonical atomic writes. A stale attempt, checkpoint,
snapshot, request digest, or action cannot settle. Process exit after an effect
is handled by exact readback/reuse, never by blind repetition or compensation.

### Commit and push split

The CLI name remains `commit-push`, but one invocation advances only one durable
side-effect checkpoint:

- From `approved`, C-02 first persists complete `CommitInputs`, calls C-03 to
  create/verify the commit and idempotently update the local feature ref, then
  persists `LocalCommitReceipt` and state `committed`. It returns without push.
- From `committed`, C-02 pushes only that persisted full SHA, verifies remote
  readback, then persists `LocalPublicationReceipt` and state `pushed`.

C-07 re-emits action `commit-push` between these calls. This makes a crash after
commit or ref update recoverable and ensures the terminal lock is never held over
push.

## Start, preflight, and non-Git path

`startPublication` compares any expected intent with the active cursor, derives
one attempt/checkpoint identity, and calls repository classification.

For a Git workspace it resolves one local GitHub remote, derives and persists the
feature branch exactly once, verifies that the configured GitHub MCP server is
enabled with the required operation timeout, and writes state `preflight` plus a
pending `repository/authenticate` request. No alternate index, commit, or ref is
created. The bridge then performs authenticated repository/default-branch MCP
reads; only its final host-provenance receipt advances to `prepare`.

For a genuine non-Git workspace, start creates a schema-valid
`NotApplicableEvidence`, writes it atomically, emits
`PUBLICATION_NOT_APPLICABLE`, and reaches the terminal `complete` action without
preview, Git, MCP, branch, or PR. Errors while examining a malformed or
inaccessible Git workspace are not exemptions.

## Preparation and immutable preview

At `prepare`, C-02 requires the exact persisted repository-receipt digest. It
asks C-03 to fetch and verify the MCP default SHA, check authenticated Git
transport, capture the complete workspace, materialize an alternate-index tree,
and derive the exact non-empty delta. It passes added/modified payloads to C-04
and blocks on any detection or unscannable content.

C-02 reads exactly one canonical Build/Test evidence JSON block from
`<record>/construction/build-and-test/test-results.md`. It recomputes its digest
and requires `status: passed`, at least one command, and
`sourceSnapshotDigest === WorkspaceSnapshot.testableSourceDigest`. The latter
excludes only this canonical report path; the complete workspace/prepared-tree
digest still includes the report blob, avoiding a self-referential digest without
omitting it from publication.

It then freezes `publicationReadyAt`, elapsed seconds from the intent Start Date,
the human duration, descriptive commit subject/body, full file list, remote/base,
feature branch, scanner receipt, Build/Test evidence, prepared tree, and snapshot
digest. It persists immutable `preview.json`, updates the attempt to
`awaiting-approval`, and emits `PUBLICATION_PREVIEW_READY`.

The preview view has stable sections: Repository, Branches, Files, Commit Message,
Duration, Security Scan, Snapshot Digest, Approval. The file list is complete and
grouped only for display; no truncation changes the bound digest.

## Human approval and revision

`present-preview` is a hard human gate. Prior blanket approvals, same-turn
inference, and ambiguous confirmation are invalid. C-07 binds the exact current
human input and host turn/audit reference to the shown snapshot digest.

Approval calls `recordApproval`, which revalidates immutable preview bytes and
writes `PublicationApproval` plus state `approved`. Rejection calls
`rejectPreview`, records safe input/audit data, and moves to
`revision-required`; publication stays Running. Any workspace, base, remote,
message, duration, test, scan, or file change after preview requires a new
preparation and approval. Frozen duration never grows while waiting.

## Router and checkpoint mapping

C-07 derives exactly one directive from durable state; it never guesses from
conversation. The same action may be re-emitted until its checkpoint is safely
settled.

| Durable condition | Directive action | Authorized settlement |
|---|---|---|
| All stages complete, no attempt | `inspect-repository` | Run `startPublication` |
| `preflight`, repository request pending | `inspect-repository` | Host C-06 MCP event(s); final receipt → `prepare` |
| `prepare` or retry from it | `prepare` | Run `preparePublication` → `awaiting-approval` |
| `awaiting-approval` | `present-preview` | Fresh human approve → `approved`; reject → `revision-required` |
| `approved` | `commit-push` | Persist commit inputs/local commit → `committed` |
| `committed` | `commit-push` | Push/readback → `pushed` |
| `pushed`, PR request pending | `create-or-find-pr` | C-06 final receipt → `pr-open` |
| `pr-open`, confirmation pending | `confirm-sha` | Independent C-06 receipt → `sha-confirmed` |
| `sha-confirmed` | `verify` | Build/persist verified evidence → `verified` |
| `verified` or valid non-Git evidence | `complete` | Print evidence-backed result, then guarded completion |
| `failed`, `revision-required`, conflict, unknown policy | `halt` | Show safe exact retry/resolution action; remain Running |

MCP intermediate progress updates only `pendingMcpRequest` and safe partial
digests; it does not advance the publication checkpoint. A final typed receipt
clears the pending request and advances exactly one checkpoint. `report` accepts
only the result schema for the emitted action with exact attempt/checkpoint.

```mermaid
stateDiagram-v2
    [*] --> inspect
    inspect --> prepare: repository receipt
    inspect --> complete: non-Git evidence
    prepare --> preview: tree scan and tests valid
    preview --> approved: fresh human approval
    preview --> revise: rejection or drift
    revise --> prepare: explicit revision
    approved --> committed: local commit checkpoint
    committed --> pushed: remote SHA readback
    pushed --> prOpen: ready PR receipt
    prOpen --> shaConfirmed: independent GitHub read
    shaConfirmed --> verified: evidence built
    verified --> complete: guarded terminal mutation
```

Text fallback: inspect applicability/repository, prepare a scanned and tested
snapshot, obtain fresh human approval, persist commit then push checkpoints,
obtain ready PR and independent SHA receipts, build verified evidence, print it,
and only then request guarded completion. Any failure remains non-terminal.

## PR, SHA, and verified evidence sequence

After `pushed`, C-02 persists the complete next MCP request before C-07 emits it.
C-06 finds or creates exactly one open non-draft PR using green snapshot-bound
Build/Test evidence. Final PR readback yields `pr-open`. C-02 then persists a new
independent confirmation request; a later distinct GitHub host event must prove
PR head SHA equals local commit and pushed SHA before `sha-confirmed`.

`verifyPublication` re-reads preview, approval, `CommitInputs`, local commit/push,
PR, SHA receipt, canonical Build/Test block, MCP audit provenance, and current
attempt identity. C-01 builds immutable `VerifiedPublicationEvidence`; C-05
writes it compare-before-write; C-09 emits `PUBLICATION_VERIFIED`. No terminal
state changes here.

## Terminal completion guard

Every transition to `Status: Completed` converges on C-08:

- canonical final approval records the stage only and later uses action
  `complete`;
- `handleFinalize` routes its terminal case through `handleCompleteWorkflow`;
- `handleSet Status=Completed` is rejected as a direct field write and directs
  the caller to the guarded path;
- `handleCompleteWorkflow` itself always calls `assertCompletionAllowed` before
  any terminal audit/state/registry mutation.

Under the existing terminal audit lock, the guard re-reads recognized policy,
active intent/state, and `verified-evidence.json`; validates schema, canonical
digests, audit provenance, and completion binding; then calls C-03's bounded
network-forbidden local facts reader. For Git, root/remote/base/feature ref/SHA
and complete workspace digest must still equal evidence. For non-Git, current
classification, intent, root fingerprint, and binding must match. Unknown policy,
missing evidence, stale Build/Test report, or any drift blocks.

No fetch, push, ls-remote, MCP, GitHub request, scanner, commit, ref write, or
credential helper runs while this lock is held. If validation succeeds, the same
critical section emits terminal audit data, writes Completed state, updates the
registry, and closes the intent according to existing atomic ordering. Evidence
is retained, not deleted, so audit remains reproducible.

## Result and failure presentation

Before terminal mutation, action `complete` supplies a
`PublicationStatusView` derived from persisted verified evidence. Applicable
success displays canonical remote, feature branch, local commit SHA,
GitHub-confirmed SHA, PR number/URL, and human duration; values must exactly equal
evidence. Non-Git success explicitly displays the exemption and root identity.

Every failure displays Step, Code, What remains safe, Next action, and Checkpoint.
It omits tokens, remote credential syntax, raw provider payloads, secret bytes,
file bodies, and raw stderr. A retryable failure requires a later explicit retry;
non-retryable conflicts name the external fact that must be resolved. Neither
failure, Stop, process exit, timeout, compaction, nor repeated `next` can mark the
workflow Completed.
