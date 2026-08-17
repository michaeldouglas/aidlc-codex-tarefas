# Domain Entities — publication-core

## Upstream traceability

The entity model realizes `publication-core` from `unit-of-work.md` and the
requirement allocation in `unit-of-work-story-map.md`. Field contracts are taken
from `requirements.md`, `components.md`, `component-methods.md`, and
`services.md`; no database, frontend entity, or independently deployed service
is introduced.

## Aggregate boundaries

### PublicationAttempt aggregate

`PublicationAttempt` is the mutable resumability aggregate. Its identity is
`attemptId`; `checkpointId` is the compare-and-set version for the current
checkpoint.

| Attribute | Type/constraint | Ownership |
|---|---|---|
| `schemaVersion` | literal `1.0` | Core schema |
| `attemptId` | non-empty stable identifier | Coordinator creates; core validates |
| `checkpointId` | non-empty compare-and-set identifier | Coordinator advances; core validates |
| `step` | valid `PublicationStep` | Transition policy |
| `intent` | `IntentIdentity` | Immutable after creation |
| `classification` | discriminated Git/non-Git union | Immutable for attempt; terminally rechecked |
| receipts/preview/approval | optional only where the state permits | Core consistency rules |
| `lastError` | safe `PublicationError` only | Failure checkpoint |
| timestamps | ISO-8601, monotonic by transition | Auditability |

Lifecycle: create at `classify`; enrich monotonically; retain the last valid
state on failure; end with verified evidence or explicit revision/new attempt.
No transition deletes a prior effect receipt.

### PublicationPreview value aggregate

`PublicationPreview` is immutable for one snapshot digest. It combines
repository identity, branch, prepared tree, delta, commit message, frozen timing,
scan evidence, and Build/Test evidence. Its equality is canonical-byte equality,
not object-reference or display-text equality.

The `PublicationApproval` value object references exactly one preview digest and
adds exact user input, human-turn audit identity, and timestamp. Approval is not
embedded into the digest it authorizes; verified evidence binds both objects.

### CompletionEvidenceRecord aggregate

This immutable discriminated union has exactly two variants:

| Variant | Applicability | Required bindings |
|---|---|---|
| `VerifiedPublicationEvidence` | Git publication required | intent, repository/default, preview digest/tree/message/timing/scan/test, approval, local commit/push, ready PR, independent SHA, completion binding |
| `NotApplicableEvidence` | workspace is non-Git | policy, reason, intent, non-Git classification/root fingerprint, observation time, completion binding |

The file name is always `verified-evidence.json`; variant selection comes only
from `status`. Missing evidence is not a third variant.

## Identity value objects

### IntentIdentity

- `recordSlug`: stable active-record slug;
- `intentId8`: eight-character intent identity;
- `startDate`: original intent start timestamp/date.

Every attempt and evidence record embeds the complete value. Partial intent
matching is forbidden.

### RepositoryClassification

- Non-Git: normalized root plus root fingerprint.
- Git: normalized root plus Git common-directory fingerprint.

Classification is supplied by the adapter/coordinator boundary and validated by
the core. Terminal evaluation compares it to freshly observed local facts.

### RepositoryIdentity

For Git publication, identity binds root fingerprint, local remote name and
canonical URL, owner/repository, default branch, MCP-reported default SHA, and
locally fetched remote SHA. The two full default SHAs must match before the value
is valid.

### McpProvenance

This immutable value contains Codex harness identity, allowlisted tool name,
host-issued tool-use ID, host audit event ID, request/response digests, and capture
timestamp. It contains no input/output body or credential.

## Snapshot value objects

### WorkspaceSnapshot and DeltaEntry

`WorkspaceSnapshot` binds a normalized root, base commit, complete tree digest,
testable-source digest, and a complete sorted path inventory. Each path has kind,
mode, optional content OID, and optional size. `workspaceTreeDigest` covers every
path. `testableSourceDigest` covers the same inventory except exactly the active
record's canonical `construction/build-and-test/test-results.md`, preventing the
report from recursively hashing itself while keeping it in the published tree.

`DeltaEntry` describes added, modified, deleted, renamed, or type-changed content
with old/new paths, modes, OIDs, size, and optional LFS OID. The exact ordered
delta is part of `SnapshotDigestInput` and the scanner universe.

### SecretScanReceipt

The receipt is a positive proof only: `passed` must be literal true. It binds
rules version, maximum blob bytes, delta digest, scanned-path count, and an empty
safe finding list. A detection or unscannable case returns an error rather than a
passing receipt. `InternalFinding.matchedBytes` is transient and is destroyed
before crossing the scanner boundary.

### BuildTestEvidence

This value must name stage `build-and-test`, status `passed`, the exact source
snapshot digest, executed commands, evidence digest, and completion timestamp.
It is externally produced but core-validated and preview-bound. Its canonical
transport is exactly one fenced JSON block under `## Publication Evidence` in
`<record>/construction/build-and-test/test-results.md`. The coordinator parses
that block, the core recomputes its domain-separated evidence digest, and terminal
validation re-reads it. The attempt stores only the digest; the canonical
Build/Test artifact stores the complete object.

## Publication lifecycle states

| State | Required fields | Forbidden advancement condition |
|---|---|---|
| `classify` | intent, classification | Invalid policy/classification |
| `preflight` | Git classification | Missing repository receipt |
| `prepare` | repository receipt and matching local identity | Default SHA mismatch |
| `awaiting-approval` | complete valid preview | Empty delta or failed scan |
| `approved` | exact approval bound to preview | Stale/mismatched digest |
| `committed` | local commit receipt | Parent/tree/message mismatch |
| `pushed` | remote SHA equals local commit | Push conflict/failure |
| `pr-open` | matching ready PR receipt | Repository/base/head/SHA mismatch |
| `sha-confirmed` | independent full-SHA receipt | Any SHA inequality |
| `verified` | complete evidence and completion binding | Current-facts drift |
| `revision-required` | preserved prior attempt plus rejection/stale reason | No new reviewed preview |

`failed` is an explicit `PublicationStep`. When entered, `lastError` is required;
its `step` and `checkpointId` preserve the only retry target and compare-and-set
identity. Leaving `failed` requires `retryable: true`, exact attempt/checkpoint
validation, and the requested state equal to `lastError.step`. Failure never
grants permission to skip forward.

## Error entity

`PublicationError` is a safe boundary entity with:

- stable `code`;
- publication `step`;
- `retryable` boolean;
- user-facing `nextAction`;
- required safe `checkpointId`;
- required safe `safeMessage`.

It must never include token values, environment dumps, raw MCP/GitHub responses,
authorization headers, file bodies, or secret match content. Causal internal
errors may be retained only in transient process memory where they cannot flow to
evidence, audit, or terminal output.

The public result carrier is exactly `Result<T> = {ok: true, value: T} |
{ok: false, error: PublicationError}`. No second error type parameter exists.

## Scanner rule-set entity

`ScannerRuleSet` is a versioned immutable configuration whose minimum rule IDs
are `private-key-material`, `github-token`, `aws-access-key`, and
`generic-token-password`. Each rule stores its deterministic matcher version,
allowed alphabet/length or assignment-key criteria, placeholder allowlist
version, and entropy threshold where applicable. The rule-set version, direct
non-LFS 10 MiB limit, and exact delta digest are bound to `SecretScanReceipt`.

Version `aidlc-secret-scan-v1` is fully compiled into the library: legacy GitHub
tokens use 36 ASCII alphanumerics after their prefix; fine-grained GitHub PATs use
22–255 `[A-Za-z0-9_]` characters; AWS IDs use `AKIA`/`ASIA` plus 16 uppercase
alphanumerics; AWS secrets use the labeled 40-character AWS alphabet; generic
assignments use 8–256 characters, at least three character classes, Shannon
entropy ≥3.5, and the exact placeholder/environment-substitution exclusions
listed in `business-logic-model.md`. Unknown versions fail closed.

For normal entries, the injected content reader resolves `newOid`. For LFS
entries it resolves and SHA-256 verifies the object named by `lfsOid`; the Git
pointer blob is never treated as the scanned secret content. A clean tracked
gitlink owns no file bytes in this unit and remains represented by its gitlink
SHA; dirtiness and nested-repository checks belong to the Git adapter.

## Relationships and ownership

```mermaid
classDiagram
    PublicationAttempt *-- IntentIdentity
    PublicationAttempt *-- RepositoryClassification
    PublicationAttempt o-- PublicationPreview
    PublicationAttempt o-- PublicationApproval
    PublicationAttempt o-- PublicationError
    PublicationPreview *-- RepositoryIdentity
    PublicationPreview *-- DeltaEntry
    PublicationPreview *-- SecretScanReceipt
    CompletionEvidenceRecord <|-- VerifiedPublicationEvidence
    CompletionEvidenceRecord <|-- NotApplicableEvidence
    VerifiedPublicationEvidence *-- PublicationPreview
    VerifiedPublicationEvidence *-- PublicationApproval
    VerifiedPublicationEvidence *-- McpProvenance
    NotApplicableEvidence *-- IntentIdentity
    NotApplicableEvidence *-- RepositoryClassification
```

Text fallback: an attempt owns its intent/classification and may accumulate a
preview, approval, safe error, and receipts. Verified Git evidence composes the
approved preview and provenance-bound receipts; non-Git evidence composes intent
and non-Git classification. Both implement the terminal evidence union.

## Persistence model

There is no relational entity or migration. Per-intent JSON files are the data
model, with schema validation at every read/write boundary. `attempt.json` is the
only mutable aggregate representation. Preview and verified evidence are
immutable for their identities; mismatched rewrites conflict rather than merge.
