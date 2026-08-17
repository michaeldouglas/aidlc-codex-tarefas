# Domain Entities — workflow-publication-integration

## Upstream traceability

This model specializes the integration contracts assigned by `unit-of-work.md`
and `unit-of-work-story-map.md`. Public shapes come from `component-methods.md`;
their lifecycle is constrained by `requirements.md`, `components.md`, and
`services.md`.

## PublicationCoordinator aggregate

The coordinator is an application service around injected ports, not a durable
domain entity. It owns checkpoint sequencing and binds:

| Port | Ownership |
|---|---|
| Publication domain | pure policy, transitions, digests, evidence validation |
| Git publication | local classification/snapshot/commit/ref/push/facts |
| Secret scanner | exact added/modified payload scan |
| Evidence store | preview, attempt, verified/not-applicable records |
| MCP receipt sink | typed progress/final outcome ingestion |
| Audit writer | registered safe event append under lock |
| Clock/identity | frozen UTC instants and current human turn reference |

The aggregate never owns GitHub credentials, raw MCP events, workflow terminal
state, or provider payloads.

## PublicationAttempt extensions

The shared attempt remains the sole durable publication cursor. In addition to
preview/approval/MCP receipts, it carries:

- `commitInputs`: full parent/tree/message/author/committer/timestamps/digest,
  persisted before `commit-tree`;
- `localCommit`: `LocalCommitReceipt` persisted at `committed` before push;
- `localReceipt`: `LocalPublicationReceipt` persisted only after exact remote
  readback at `pushed`;
- `pendingMcpRequest`: the exact current request/substep, replaced only by typed
  progress and cleared only by a final receipt;
- `lastError`: the safe failed step and retry checkpoint.

Each mutable write compares attempt ID, checkpoint ID, expected state, and file
revision. An exact replay returns the current aggregate; an identity mismatch is
a conflict.

## Local checkpoint values

### CommitInputs

`CommitInputs` contains tree SHA, parent SHA, exact approved message, author and
committer names/emails, authored/committed UTC instants, and expected digest. It
is complete enough to recreate the same Git commit after process loss. No field
is re-read from ambient Git config on retry.

### LocalCommitReceipt

The committed checkpoint contains parent/tree/commit full SHAs, protected feature
branch, remote name, and actual committed time. It proves a local commit/ref, not
a push. Its committed time equals `CommitInputs.committedAt`.

### LocalPublicationReceipt and LocalPublishProgress

`LocalPublicationReceipt` extends the local commit facts with `remoteSha` and
`pushedAt`; remote SHA equals commit SHA. `LocalPublishProgress` returns the
current attempt, literal checkpoint `committed` or `pushed`, required local
commit, and local publication receipt only at `pushed`. This discriminates the
two invocations of the `commit-push` action without fabricating remote data.

## BuildTestEvidence source binding

`WorkspaceSnapshot.workspaceTreeDigest` covers the complete publishable
inventory, including the final canonical Build/Test report. Its additional
`testableSourceDigest` covers the same inventory except exactly the active
record-relative `construction/build-and-test/test-results.md`, using prefix
`aidlc-testable-source-v1\0`.

`BuildTestEvidence.sourceSnapshotDigest` equals this testable digest. The report
contains the evidence that names it, so the exact one-path exclusion prevents
self-reference. The report's final blob OID remains in the full workspace digest,
prepared tree, delta, preview, secret scan when changed, commit, and human review.
Any other exclusion is invalid.

## PublishWorkflowDirective

The public directive is a closed discriminated command with `kind:
publish-workflow`, one allowlisted action, and only fields valid for that action.

| Action class | Required fields |
|---|---|
| Repository/MCP | action, attempt/checkpoint, exact `mcpRequest` when external read is pending |
| Local command | action, attempt/checkpoint, allowlisted deterministic command |
| Preview | `present-preview`, attempt/checkpoint, complete `PublicationPreviewView` |
| Completion | `complete`, attempt/checkpoint, evidence-derived `PublicationStatusView` |
| Halt | `halt`, attempt/checkpoint when present, safe `PublicationError` |

Unknown fields/actions, command strings outside the known publication CLI, and
missing action-specific fields are schema errors. `command` is generated from
validated identifiers; it is never evaluated as an arbitrary shell fragment.

## PublicationPreviewView

This projection contains repository, safe remote, default base, protected
feature branch, complete delta path/status list, exact commit subject/body, human
duration, scanner version, and snapshot digest. The view is built only from the
persisted preview; presentation grouping does not remove entries. Approval binds
the underlying digest, not formatted terminal text.

## PublicationStatusView

The status projection contains applicability, attempt/checkpoint/step, canonical
remote, feature branch, local commit SHA, PR number/URL, confirmed GitHub SHA,
human duration, and optional safe failure. At verified success, all publication
fields are required and equal immutable evidence. At non-Git success,
`applicable: false` is required and Git/PR fields are absent. At failure, no
partial field is presented as verified.

## Terminal completion values

`CompletionEvidence` is the narrow result of C-08: applicability, evidence
digest, and freshly observed `CurrentCompletionFacts`. It is returned only after
complete record validation and current-facts equality under terminal lock.

`requestedBy` is one of `approve`, `finalize`, `complete-workflow`, or `set` for
audit attribution; it never changes policy. A direct `set` request is denied
before mutation even when evidence exists, so all actual terminal writes use the
shared internal path.

## PolicyActivation value

The internal value is a strict union:

- `{kind: "off"}` for unset or exact `off`;
- `{kind: "github-pr", gitTimeoutMs: 60000, mcpTimeoutSeconds: 60}` for exact
  activation;
- `{kind: "invalid", safeValueDigest: string}` for every other non-empty value.

Only the second enables this publication router. Invalid activation never falls
back to off. The value contains no token or connector credential.

## Failure and retry view

Every integration failure uses `PublicationError` with code, preserved step,
retryable boolean, exact next action, checkpoint ID, and safe message. Stable
integration codes include `github_mcp_unavailable`, `nothing_to_publish`,
`secret_scan_blocked`, `publication_revision_required`,
`publication_push_failed`, `publication_pr_conflict`,
`publication_sha_mismatch`, and `publication_evidence_invalid`.

`failed` is not terminal workflow state. Retry must name the persisted attempt,
checkpoint, and failed step; it restores only that step after core validation.
Non-retryable conflict becomes retryable only after a fresh observation proves
the named external conflict is resolved.
