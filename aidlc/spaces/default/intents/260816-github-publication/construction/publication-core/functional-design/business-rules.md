# Business Rules — publication-core

## Upstream traceability

These rules refine the `publication-core` assignment in `unit-of-work.md` and
`unit-of-work-story-map.md`. They implement the policy in `requirements.md` and
the boundaries/contracts in `components.md`, `component-methods.md`, and
`services.md`. Requirement identifiers remain the acceptance authority.

## Policy and applicability rules

| Rule | Invariant | Failure |
|---|---|---|
| BR-001 | `github-pr` activates mandatory publication only when explicitly configured | Unknown value fails closed |
| BR-002 | A Git workspace requires schema-valid `VerifiedPublicationEvidence` | `publication_evidence_invalid` |
| BR-003 | A non-Git workspace requires schema-valid `NotApplicableEvidence` bound to the current intent/root | `publication_evidence_invalid` |
| BR-004 | Missing evidence is never equivalent to exemption | Terminal transition denied |
| BR-005 | A change from non-Git to Git, root drift, or intent drift invalidates not-applicable evidence | Reclassify/restart publication |

Trace: FR-001, FR-015, FR-016, NFR-001, NFR-008.

## Identity and branch rules

| Rule | Invariant | Failure |
|---|---|---|
| BR-006 | Intent identity is `{recordSlug, intentId8, startDate}` and must match every record | Evidence mismatch |
| BR-007 | Remove the leading date/identifier, normalize the human slug to ASCII kebab-case, truncate its name component to 63 characters, use `intent-<intentId8>` only when empty, and prefix `feature/`; this intent must yield exactly `feature/github-publication` | Invalid branch |
| BR-008 | A persisted valid branch wins over re-derivation | Conflict instead of suffixing |
| BR-009 | Default branch names and invalid Git refs are forbidden as feature branches | Preflight denied |
| BR-010 | Repository-relative paths are canonical POSIX paths with no absolute, parent, NUL, duplicate, or case-colliding values | Preview invalid |

Trace: FR-004, FR-008, FR-009, FR-012, FR-019.

## Snapshot and approval rules

| Rule | Invariant | Failure |
|---|---|---|
| BR-011 | Snapshot digest binds every `SnapshotDigestInput` field using RFC 8785 and the approved domain prefix | Preview invalid |
| BR-012 | Delta sorting is deterministic by UTF-8 `(path, oldPath, status)` | Preview invalid |
| BR-013 | Approval must carry the exact snapshot digest, exact user input, human-turn audit ID, and approval timestamp | Approval invalid |
| BR-014 | Any bound-field change after approval requires a new preview and human approval | `publication_revision_required` |
| BR-015 | Elapsed seconds and human duration freeze at preview creation and must remain consistent | Evidence invalid |
| BR-016 | Empty publication delta cannot produce approval, commit, PR, or terminal Git evidence | `nothing_to_publish` |

Trace: FR-006, FR-008–FR-011, FR-021, NFR-002, NFR-004.

## Transition and idempotency rules

| Rule | Invariant | Failure |
|---|---|---|
| BR-017 | Checkpoints advance only along the declared state graph | Invalid transition |
| BR-018 | Replaying the current checkpoint is allowed only for exact attempt and identity equality | Publication conflict |
| BR-019 | Failures preserve the last valid checkpoint and never mark the workflow Completed | `lastError` recorded safely |
| BR-020 | A later effect may be reused only when parent/tree/message/ref/repository/base/head/SHA identity is exact | Conflict; never overwrite/suffix |
| BR-021 | `completionBinding` covers all terminal evidence except itself with the approved domain prefix | Evidence invalid |
| BR-021A | For non-Git evidence, the binding hashes RFC 8785 canonical JSON of all `NotApplicableEvidence` fields except `completionBinding` with `aidlc-publication-completion-v1\0` | Evidence invalid |
| BR-021B | `BuildTestEvidence.sourceSnapshotDigest` equals `WorkspaceSnapshot.testableSourceDigest`; that digest excludes only the active record's canonical `construction/build-and-test/test-results.md`, while `workspaceTreeDigest` remains content-equivalent to the complete prepared tree | Stale Build/Test evidence |
| BR-021D | The testable-source digest uses `aidlc-testable-source-v1\0` over the complete normalized inventory minus exactly one canonical report path; no source/code path may be excluded | Invalid source binding |
| BR-021C | Retry from `failed` before a preview uses `validateFailedRetry`; `validateAttempt(preview, attempt)` is required only after a preview exists | Invalid retry |

Trace: FR-018, FR-019, NFR-001, NFR-002, NFR-004.

## Secret scanning rules

| Rule | Invariant | Failure |
|---|---|---|
| BR-022 | Scan only added/modified blobs in the exact proposed delta | Scan universe mismatch |
| BR-023 | Deleted and unchanged default-tree blobs are outside the scan universe | No historical rescan |
| BR-024 | Required detectors, rules version, delta digest, size limit, and scanned count are deterministic and receipt-bound | Receipt invalid |
| BR-025 | Default direct non-LFS per-blob limit is 10 MiB; an unscannable oversized blob blocks | `secret_scan_blocked` |
| BR-026 | Binary uncertainty, unavailable/hash-mismatched changed LFS data, unsupported modes, read failure, or detector failure blocks; a clean tracked gitlink is represented by SHA and is not scanned as file content | `secret_scan_blocked` |
| BR-027 | Persisted/output findings contain only path and rule/error code | Confidentiality violation |
| BR-028 | A passing receipt has `passed: true` and no findings | Receipt invalid |
| BR-028A | Rules version includes deterministic private-key, GitHub-token, AWS access/secret key, and high-confidence generic token/password detectors independent of extension | Scanner configuration invalid |
| BR-028B | `aidlc-secret-scan-v1` fixes all token alphabets/lengths, generic value range 8–256, three-of-four character classes, Shannon entropy ≥3.5, and the exact placeholder/environment allowlist; other versions fail closed | Scanner configuration invalid |

Trace: FR-007, NFR-003, NFR-011.

## Evidence-store rules

| Rule | Invariant | Failure |
|---|---|---|
| BR-029 | Evidence files live only under the active record's `publication/` directory | Path escape denied |
| BR-030 | Reads validate schema and recompute digest/binding before returning data | Malformed evidence denied |
| BR-031 | Writes use canonical JSON, temporary sibling, restrictive permissions where supported, and atomic rename/create | Persistence failure |
| BR-032 | Identical bytes are idempotent; different immutable bytes for the same identity conflict | Evidence conflict |
| BR-033 | Schema `1.0` rejects unknown top-level fields and enum values | Explicit migration required |
| BR-034 | Raw MCP responses, credentials, authorization headers, file bodies, and secret values are forbidden in evidence | Confidentiality violation |
| BR-035 | Build and Test transports exactly one machine-readable `BuildTestEvidence` JSON block under `## Publication Evidence` in `construction/build-and-test/test-results.md`; the coordinator must parse and validate it, never infer it from prose or CLI scalars | Missing/stale test evidence |
| BR-036 | Build/Test evidence digest uses RFC 8785 over all evidence fields except the digest with prefix `aidlc-build-test-evidence-v1\0`; terminal validation re-reads the canonical block and requires digest equality | Evidence invalid |

Trace: FR-011, FR-015, FR-018–FR-020, NFR-002–NFR-004, NFR-007.

## MCP receipt sink rules

`publication-core` owns only the neutral `McpReceiptSink` interface and receipt
types. It validates the event envelope and returns a typed result. C-02 owns the
implementation that changes `PublicationAttempt`; C-06 owns host normalization;
the workflow composition root wires them. Therefore:

- the core must not import the coordinator, Codex hooks, or MCP tools;
- the bridge must not obtain an evidence-store writer by bypassing C-02;
- a sink invocation must remain correlated to attempt/checkpoint/operation and
  validated provenance;
- invalid provenance or identity must not advance a checkpoint.

Trace: FR-003, FR-013–FR-015, FR-019, NFR-003, NFR-004, NFR-009.

## Verification invariants

- All pure decision tables require unit tests covering every allowed and denied
  branch.
- Digest tests mutate each bound field individually and assert inequality.
- State tests cover every legal edge, every illegal skip/back-edge, idempotent
  replay, mismatched replay, `failed` entry, and retry only to
  `lastError.step`/`checkpointId` when retryable.
- Scanner tests cover a clean delta plus at least secret, oversized, binary,
  available/missing/hash-mismatched LFS, clean/dirty gitlink boundary, read
  failure, detector failure, deletion, and unchanged-content fixtures, plus each
  minimum detector class, without exposing matched bytes.
- Evidence tests cover atomic/idempotent writes, corrupt JSON, unknown schema,
  stale binding, and non-Git reclassification.
- New or modified publication modules contribute to the required scoped line
  coverage of at least 80% while existing suites remain green.
