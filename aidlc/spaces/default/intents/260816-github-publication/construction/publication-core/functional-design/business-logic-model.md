# Business Logic Model — publication-core

## Upstream traceability

This design implements the `publication-core` boundary in `unit-of-work.md` and
the direct requirement assignments in `unit-of-work-story-map.md`. Its behavior
comes from `requirements.md`, `components.md`, `component-methods.md`, and
`services.md`. Those sources remain authoritative for field names and public
contracts; this artifact defines executable processing behavior without changing
them.

## Processing model

`publication-core` is a pure/provider-neutral library plus a filesystem evidence
store. It owns six cohesive workflows:

1. read and validate the publication policy;
2. derive the protected feature branch;
3. canonicalize and bind an immutable publication preview;
4. validate publication state transitions and build terminal evidence;
5. scan the exact added/modified delta fail-closed;
6. persist and reload evidence atomically and idempotently.

The unit never executes Git, invokes MCP, mutates workflow state, or emits audit
rows. Callers supply facts and side-effect ports; the core returns typed results.

## Workflow 1 — policy and applicability

Input is the configured environment value, current `RepositoryClassification`,
active `IntentIdentity`, and optional persisted evidence.

1. Read `AIDLC_COMPLETION_PUBLICATION`.
2. If absent or `off`, return policy disabled; no publication invariant is
   introduced by this feature.
3. If `github-pr`, continue with fail-closed validation.
4. Reject any unknown non-empty value as invalid configuration.
5. For `kind: git`, require the GitHub publication path and ultimately
   `VerifiedPublicationEvidence`.
6. For `kind: non-git`, require an explicit `NotApplicableEvidence`; never infer
   exemption from a missing file.

For a newly classified non-Git workspace, `startPublication` in the coordinator
constructs the core-owned record, persists it as
`<record>/publication/verified-evidence.json`, and requests the registered
`PUBLICATION_NOT_APPLICABLE` event. The terminal caller reclassifies the current
root under lock and calls `evaluateCompletion`; any identity, fingerprint,
binding, schema, or classification drift rejects completion.

## Workflow 2 — feature branch derivation

The branch is a deterministic value, persisted once per attempt.

1. If a persisted branch exists, validate and return it; never silently derive a
   replacement.
2. Remove the leading date/identifier component from the human-readable intent
   slug; for `260816-github-publication`, the remaining name is
   `github-publication`.
3. Transliterate to lowercase ASCII kebab-case, replace every non-alphanumeric
   run with one `-`, and trim leading/trailing separators.
4. If the normalized name is empty, use `intent-<intentId8>`.
5. Truncate the normalized name component (not the `feature/` prefix) to at most
   63 characters, then trim a trailing separator introduced by truncation.
6. Compose exactly `feature/<name>`; for this intent the only valid derived value
   is `feature/github-publication`.
7. Reject default-branch aliases, invalid Git refs, and a fallback containing an
   invalid `intentId8`.

The same inputs always produce the same branch. A conflicting existing branch is
an adapter/coordinator conflict, not a reason for this function to add a suffix.

## Workflow 3 — canonical preview and digest

`computeSnapshotDigest` binds every reviewable or security-relevant fact in
`SnapshotDigestInput`.

1. Validate schema version and required enums.
2. Normalize every repository-relative path to POSIX form.
3. Reject absolute paths, `..`, NUL, duplicates, and case collisions on a
   case-insensitive filesystem.
4. Sort delta entries by UTF-8 byte order of `(path, oldPath, status)`.
5. Recursively sort object keys while preserving only explicitly ordered arrays.
6. Serialize with RFC 8785 JSON Canonicalization Scheme.
7. Hash the domain-separated bytes
   `aidlc-publication-preview-v1\0 + canonicalJson` with SHA-256.
8. Require the supplied `snapshotDigest` to equal the recomputed value whenever
   validating a persisted preview.

The bound data includes intent, repository/default SHA, feature branch, prepared
tree, complete delta, commit subject/body, frozen timestamp and elapsed seconds,
secret-scan receipt digest, and Build/Test evidence digest. Any mutation after
review produces a different digest and invalidates approval.

## Workflow 4 — publication state and terminal evidence

Allowed state flow is monotonic:

```mermaid
stateDiagram-v2
    state "awaiting-approval" as awaitingApproval
    state "revision-required" as revisionRequired
    state "pr-open" as prOpen
    state "sha-confirmed" as shaConfirmed
    [*] --> classify
    classify --> preflight: Git workspace
    classify --> verified: non-Git evidence
    preflight --> prepare
    prepare --> awaitingApproval
    awaitingApproval --> approved
    awaitingApproval --> revisionRequired: reject or stale preview
    revisionRequired --> prepare
    approved --> committed
    committed --> pushed
    pushed --> prOpen
    prOpen --> shaConfirmed
    shaConfirmed --> verified
    classify --> failed: fatal classified error
    preflight --> failed: operation error
    prepare --> failed: operation error
    awaitingApproval --> failed: persistence error
    approved --> failed: operation error
    committed --> failed: operation error
    pushed --> failed: operation error
    prOpen --> failed: operation error
    shaConfirmed --> failed: evidence error
    failed --> preflight: explicit retry
    failed --> prepare: explicit retry
    failed --> awaitingApproval: explicit retry
    failed --> approved: explicit retry
    failed --> committed: explicit retry
    failed --> pushed: explicit retry
    failed --> prOpen: explicit retry
    failed --> shaConfirmed: explicit retry
    verified --> [*]
```

Text fallback: Git publication progresses from classification through preflight,
prepare, immutable approval, commit, push, open PR, independent SHA confirmation,
and verification. Rejection returns to preparation. Non-Git classification
creates explicit not-applicable evidence and reaches verified applicability
without remote work.

`assertTransition(current, requested)` checks only whether the pair is a legal
edge (or the same literal for a no-op replay); it does not validate identity.
`validateAttempt(preview, attempt)` owns attempt/checkpoint/receipt equality and
permits a same-state replay only when every persisted identity is exact.

Pre-preview failure retry uses a separate core function and never calls
`validateAttempt` without a preview:

`validateFailedRetry(attempt, requestedStep, expectedAttemptId,
expectedCheckpointId): Result<void>`.

It requires `attempt.step === "failed"`, a present `lastError`,
`lastError.retryable === true`, exact attempt/checkpoint equality, and
`requestedStep === lastError.step`. Once a preview exists, callers additionally
run `validateAttempt(preview, attempt)` before transition. This keeps the
upstream `validateAttempt(preview, attempt)` signature unchanged.

On an operation failure, the aggregate may enter literal state `failed` with a
required `lastError`. `lastError.step` names the preserved retry checkpoint and
`lastError.checkpointId` names its compare-and-set identity. An explicit retry
may leave `failed` only for that preserved step, after `validateAttempt` confirms
the exact attempt/checkpoint and `retryable: true`. Non-retryable failures remain
`failed` until the named external conflict is resolved. Skips, unbound backward
moves, and mismatched replay identities are errors.

`buildVerifiedEvidence` succeeds only when preview, approval, local receipt, PR
receipt, and SHA receipt belong to the same attempt/checkpoint and agree on
repository, base, branch, tree, commit, PR, and full SHA. It computes
`completionBinding` over the complete evidence excluding that field, with the
domain prefix `aidlc-publication-completion-v1\0`.

For `NotApplicableEvidence`, the binding is computed explicitly as:

`sha256("aidlc-publication-completion-v1\0" + RFC8785(record without completionBinding))`.

The covered fields are `schemaVersion`, `status`, `policy`, `reason`, `intent`,
`classification`, and `observedAt`; no optional or ambient field participates.

Build/Test uses a non-circular source binding. `WorkspaceSnapshot` carries both
the complete `workspaceTreeDigest` and `testableSourceDigest`. The latter hashes
the same normalized inventory after excluding exactly the active record's
`construction/build-and-test/test-results.md`, with domain prefix
`aidlc-testable-source-v1\0`. No other path or content is excluded.

Build and Test computes `testableSourceDigest` after every source/code/artifact
change is settled, runs its commands, then writes the canonical report. Its
`sourceSnapshotDigest` must equal that value. During preparation, the Git adapter
proves the full prepared tree equals `workspaceTreeDigest`, independently
recomputes the one-path-exclusion `testableSourceDigest`, and requires equality.
The core recomputes `BuildTestEvidence.evidenceDigest` and binds it into the full
preview. This includes the report itself in the approved/published tree without
making the report claim a digest that recursively contains itself.

The complete `BuildTestEvidence` is transported through the existing
`<record>/construction/build-and-test/test-results.md`: Build and Test writes
exactly one fenced `json` block headed `## Publication Evidence` containing the
schema fields `stage`, `status`, `sourceSnapshotDigest`, `commands`,
`evidenceDigest`, and `completedAt`. The coordinator reads that known path,
requires exactly one such block, parses it without prose inference, and calls
`validateBuildTestEvidence(evidence, expectedTestableSourceDigest):
Result<BuildTestEvidence>`.

The validator requires `stage: "build-and-test"`, `status: "passed"`, at least
one non-empty command, UTC ISO-8601 completion time, testable-source digest
equality, and
`evidenceDigest` equal to
`sha256("aidlc-build-test-evidence-v1\0" + RFC8785(evidence without
evidenceDigest))`. The coordinator passes the validated object into preview
construction in memory; `PublicationAttempt` and terminal evidence persist its
digest only because the complete source object remains in the canonical
`test-results.md` artifact. Terminal verification re-parses that block,
revalidates it, and requires its digest to equal the preview/verified-evidence
digest. No public CLI scalar may inject this evidence.

## Workflow 5 — secret scanning

The scan universe is the exact added or modified content in the publication
delta. Deleted and unchanged remote-default blobs are not scanned.

For each deterministic delta entry:

1. Skip deleted entries because no new blob will be published.
2. Resolve the new object identifier; a missing identifier is an unscannable
   error.
3. For a clean tracked `gitlink`, scan no file bytes: its Gitlink SHA is already
   part of the delta and the Git adapter owns dirty/untracked submodule blocking.
4. For an LFS entry, call `readBlob` with `lfsOid`; the injected adapter must
   return and hash-verify the available LFS object content, never the pointer
   blob. Missing or hash-mismatched LFS content blocks. For a normal file, call
   `readBlob` with `newOid`.
5. Reject unsupported modes, oversized non-LFS blobs, and unscannable binary data
   according to the versioned rule set. LFS content is subject to the same text
   detectors; unavailable changed LFS blocks, while an available object may be
   streamed/scanned deterministically even when larger than the direct-blob
   limit.
6. Read a normal blob at most through the configured 10 MiB default limit.
7. Require `rulesVersion === "aidlc-secret-scan-v1"`; any other version fails
   closed as unsupported. This version compiles the following constants, so no
   caller-provided security threshold is needed.
8. Apply every required detector without short-circuiting the safe finding list:
   - `private-key-material`: complete PEM/OpenSSH private-key block headers and
     bodies (`BEGIN ... PRIVATE KEY` through the matching end marker);
   - `github-token`: legacy prefixes `ghp_`, `gho_`, `ghu_`, `ghs_`, or `ghr_`
     followed by exactly 36 ASCII alphanumerics, or `github_pat_` followed by
     22–255 characters from `[A-Za-z0-9_]`;
   - `aws-access-key`: `AKIA`/`ASIA` followed by exactly 16 uppercase
     alphanumerics, or an `aws_secret_access_key` assignment with a 40-character
     AWS alphabet value;
   - `generic-token-password`: a case-insensitive assignment key matching
     `token`, `password`, `passwd`, `secret`, or `api[_-]?key`, with a quoted or
     unquoted value of 8–256 characters. The value must contain at least three
     of lowercase, uppercase, digit, and symbol classes and have Shannon entropy
     at least 3.5 bits/character. Exclude, case-insensitively, the exact values
     `changeme`, `example`, `placeholder`, `your-token-here`,
     `your-password-here`, `dummy`, `redacted`, `<redacted>`, and values matching
     only `${NAME}` or `$NAME` environment substitution.
   All matching is extension-independent and byte-for-byte deterministic for the
   recorded rules version.
9. Convert internal matches immediately to `{path, ruleOrErrorCode}` and discard
   all matched bytes/context.
10. Return a passing `SecretScanReceipt` only when the safe finding list is empty.
11. Bind rules version, limit, delta digest, and scanned-path count into the
   receipt.

Any detector exception, incomplete read, decoding uncertainty, or unsupported
content fails closed with `secret_scan_blocked`; logs and returned errors contain
no matching content.

## Workflow 6 — evidence persistence

The evidence store maps one active record to exactly three canonical files:

- `preview.json` — immutable review snapshot;
- `attempt.json` — resumable mutable checkpoint;
- `verified-evidence.json` — verified GitHub proof or non-Git proof.

Write algorithm:

1. Validate the complete object against schema `1.0` and reject unknown
   top-level fields.
2. Serialize canonically.
3. If the destination already contains identical canonical bytes, succeed as an
   idempotent replay.
4. If an immutable destination contains different bytes for the same identity,
   return a conflict.
5. Write a sibling temporary file with restrictive permissions where supported.
6. Flush/close and atomically rename it over the mutable attempt file, or create
   the immutable file using the platform-safe compare-before-write path.
7. On read, validate schema, recompute all bound digests, and return a typed
   failure for malformed/stale data.

No read silently coerces an older schema. Migration requires an explicit future
versioned operation.

## Failure transformation

Every public function returns the upstream `Result<T>` discriminated union,
whose failure arm contains `PublicationError`. Errors carry safe
fields: code, step, retryable, next action, checkpoint ID, and allowlisted
identifiers. Internal filesystem, parser, or detector details are mapped to a
stable code and sanitized message. The core never includes tokens, raw MCP
payloads, file bodies, secret matches, or command environment values.
