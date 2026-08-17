# Domain Entities — git-publication-adapter

## Upstream traceability

The entities below specialize the C-03 contracts allocated by
`unit-of-work.md` and `unit-of-work-story-map.md`. Their public shapes remain
those approved in `component-methods.md`; invariants come from `requirements.md`,
`components.md`, and `services.md`.

## Repository-scoped adapter context

`GitPublicationContext` is an internal capability object, not durable evidence.
It binds the canonical project root, resolved Git executable, sanitized base
environment, command runner, clock, and network policy. Public methods missing a
`projectDir` parameter may run only through this context, preventing accidental
execution in the process current directory.

| Field | Constraint |
|---|---|
| `projectRoot` | normalized real Git root |
| `gitExecutable` | resolved trusted executable path |
| `baseEnvironment` | allowlisted, non-interactive, no output credential helper |
| `defaultTimeoutMs` | positive finite, 60,000 for external Git by default |
| `networkPolicy` | `allowed` or `forbidden`; terminal facts require forbidden |
| `commandRunner` | argument-array API with bounded stdout/stderr |

## Repository identities

### RepositoryClassification

The approved union distinguishes a genuine `non-git` root from a `git` root.
The Git variant's `gitCommonDirFingerprint` binds linked worktrees to the same
repository identity without persisting a machine-specific common-dir path. A
classification error can never be converted to `non-git` evidence.

### GitHubRemoteIdentity and RepositoryIdentity

`GitHubRemoteIdentity` contains remote name, original local URL, safe canonical
URL, owner, and repository. The original URL remains local/transient if it
contains unsafe user information and must not be printed or persisted until
validated credential-free.

`RepositoryIdentity` is the durable join of root fingerprint, canonical remote,
owner/repository, MCP default branch/SHA, and locally fetched SHA. Both SHA fields
are full lowercase 40-hex and equal before the entity is valid.

## Snapshot aggregate

`WorkspaceSnapshot` is an immutable, canonically sorted statement of the
current reviewable repository content over one verified base commit.

| Field | Constraint |
|---|---|
| `root` | normalized repository root |
| `rootFingerprint` | equals active classification |
| `baseCommitSha` | verified MCP/local remote default full SHA |
| `workspaceTreeDigest` | domain-separated digest over base plus full inventory |
| `testableSourceDigest` | same canonical inventory minus exactly the active Build/Test report path |
| `paths` | complete unique sorted final-path inventory |

Each path value has normalized Git-relative `path`, `kind` (`file`, `symlink`,
or `gitlink`), canonical mode, optional content OID, and optional size. Files and
symlinks require an OID; gitlinks require the clean submodule commit OID and no
payload size. Duplicate, case-colliding, escaping, unsupported-mode, or unstable
entries invalidate the whole aggregate.

The full digest input is schema version, root fingerprint, base commit, and every
path/kind/mode/content-OID/size tuple, serialized canonically with prefix
`aidlc-workspace-tree-v1\0`. The testable digest uses prefix
`aidlc-testable-source-v1\0` and removes exactly the active record's canonical
`construction/build-and-test/test-results.md` tuple. Neither digest contains
timestamps or absolute child paths.

## PreparedGitIndex aggregate

`PreparedGitIndex` is attempt-owned ephemeral capability data.

| Field | Constraint |
|---|---|
| `indexPath` | private real path, never the ordinary `.git/index` |
| `temporaryRef` | collision-resistant `refs/aidlc/publication/...` owned by attempt |
| `baseCommitSha` | exact verified default commit |
| `baseTreeSha` | tree peeled from that commit |

The aggregate also has internal ownership metadata: attempt digest, expected
temporary-ref SHA, created time, and cleanup state. These fields are not added to
the approved public DTO; they stay in the adapter's private runtime handle.

## DeltaEntry value object

`DeltaEntry` is the canonical base-to-prepared-tree difference.

| Status | Required fields |
|---|---|
| `added` | path, new OID/mode, size when file, optional validated LFS OID |
| `modified` | path, old/new OID or mode, size, optional LFS OID |
| `deleted` | path, old OID/mode; no new payload |
| `renamed` | old path, new path, old/new OID/mode, size, optional LFS OID |
| `type-changed` | path, old/new OID and different canonical modes |

Entries are unique and ordered by final path, status, then old path. Added and
modified file payloads form the scanner universe. Renames with byte-identical
content need path review but do not duplicate scanner reads; a changed rename is
scanned once at its new path. Deleted entries are never scanned.

## LocalPublicationReceipt

This public value joins the exact local and remote result.

| Field | Constraint |
|---|---|
| `parentSha` | verified default commit |
| `treeSha` | approved prepared tree |
| `commitSha` | full locally verified commit SHA |
| `branch` | persisted protected `feature/...` branch |
| `remoteName` | resolved local remote |
| `remoteSha` | fresh post-push readback, exactly equals commit SHA |
| `committedAt`, `pushedAt` | UTC ISO-8601, ordered, persisted separately from frozen elapsed time |

`CommitInputs` is a shared durable value persisted in `PublicationAttempt` before
commit creation. It contains tree SHA, parent SHA, exact message, author and
committer names/emails, authored/committed UTC timestamps, and expected digest.
All strings are non-empty, identities contain no control characters, timestamps
are valid Git/ISO-8601 instants, and the digest covers every preceding field with
domain prefix `aidlc-commit-input-v1\0`. `LocalPublicationReceipt.committedAt`
must equal `CommitInputs.committedAt`.

## CurrentPublicationFacts

`CurrentPublicationFacts` is a fresh local observation used only by the terminal
guard. It contains root fingerprint, safe canonical remote URL, default-branch
SHA bound by evidence, feature branch, local feature commit SHA, and recomputed
workspace snapshot digest. It is not a remote receipt and cannot prove a PR;
verified MCP evidence owns that proof.

The facts reader accepts `PublicationPreview` as the expected identity and uses
it only to choose exact refs/base. It independently reads all returned values.
Any missing fact, abbreviated SHA, config ambiguity, timeout, or attempted
network command returns an error rather than a partial facts object.

## Failure values and lifecycle

The adapter returns the shared `PublicationError` contract. Stable adapter codes
include `repository_invalid`, `remote_missing`, `remote_ambiguous`,
`remote_identity_mismatch`, `default_sha_mismatch`, `git_timeout`,
`workspace_unstable`, `nested_repository_dirty`, `lfs_object_unavailable`,
`nothing_to_publish`, `approval_stale`, `commit_conflict`,
`feature_ref_conflict`, `push_permission_denied`, `push_rejected`, and
`remote_sha_mismatch`.

Errors carry safe step/retry/checkpoint information only. Ephemeral entities are
disposed after success or failure; durable `LocalPublicationReceipt` is created
only after exact remote readback succeeds.
