# Business Logic Model — git-publication-adapter

## Upstream traceability

This design realizes the `git-publication-adapter` unit in `unit-of-work.md`
and its slices in `unit-of-work-story-map.md`. It refines C-03 from
`components.md` and its exact public signatures in `component-methods.md`, while
preserving the local Git service boundary in `services.md` and the behavioral
contract in `requirements.md`.

## Boundary and execution context

C-03 owns all Git subprocess interaction. A repository-scoped adapter instance
binds one canonical project root and a command runner; public signatures that do
not repeat `projectDir` execute only through that already-bound instance. Every
command receives an argument array, explicit working directory, finite timeout,
non-interactive environment, and bounded captured output. Shell interpolation,
credential helpers that print secrets, and unredacted stderr are forbidden.

The adapter may write Git objects, a collision-resistant temporary ref, an
alternate index, and the derived feature ref. It never checks out another
branch, resets, stashes, cleans, edits a working file, or writes the ordinary
index. Network operations occur only in preflight fetch/read and explicit push,
never through `readCurrentFacts`.

## Repository classification and remote identity

`classifyRepository` first normalizes the requested path without following it
outside the supplied workspace. `git rev-parse --show-toplevel` and
`--git-common-dir` distinguish a worktree from a non-Git directory. A Git result
contains a normalized root and a SHA-256 fingerprint over the root plus resolved
common-dir identity; a non-Git result contains the normalized requested root and
its fingerprint. Permission, dubious-ownership, malformed-repository, and
subprocess failures are errors rather than non-Git exemptions.

`resolveGitHubRemote` reads all configured fetch/push URLs. A preferred remote
must exist and have one canonical GitHub identity. Without a preference, exactly
one canonical owner/repository identity must remain after deduplicating remotes;
multiple names pointing to that same identity are acceptable only when one has
an unambiguous push URL, otherwise resolution blocks.

Accepted URL families are HTTPS `https://github.com/<owner>/<repo>[.git]`, SSH
URL `ssh://git@github.com/<owner>/<repo>[.git]`, and SCP-like
`git@github.com:<owner>/<repo>[.git]`. Host comparison is case-insensitive;
owner and repository spelling is preserved for the case-sensitive MCP match.
Credentials, query/fragment, ports other than the protocol default, extra path
segments, empty segments, dot traversal, and non-GitHub hosts are rejected. The
safe canonical value is `https://github.com/<owner>/<repo>`.

## Default-branch verification

`fetchAndVerifyDefaultBranch` requires the local canonical identity to equal the
MCP `GitHubRepositoryReceipt`. It validates the default branch with
`git check-ref-format --branch`, rejects the planned feature branch or any
default-branch push target, and allocates
`refs/aidlc/publication/<attempt-digest>/<nonce>` after proving it does not exist.

The bounded fetch is equivalent to:

`git fetch --no-tags --no-write-fetch-head <remote> +refs/heads/<default>:<temporary-ref>`

The leading plus applies only to the disposable local temporary ref; it is not a
remote force update. After fetch, the adapter peels the temporary ref to a full
commit and tree SHA, requires the commit SHA to equal the MCP-reported full SHA,
and returns both. The temporary ref is deleted with compare-and-set cleanup once
preparation no longer needs it. Timeout or SHA mismatch leaves no commit, branch,
index, or push effect.

`checkPushTransport` repeats canonical remote equality and performs a bounded,
authenticated read-only `git ls-remote <remote> HEAD`. Success proves connector
transport only; write permission remains literal `unknown-until-push`.

## Complete workspace snapshot

Snapshot capture uses the fetched default commit as its content base and the
current worktree as the desired final state. The implementation records the
base commit/tree association produced by the preceding verified fetch; the
`remoteDefaultTree` argument is accepted only when it equals that association's
tree SHA.

The adapter takes two independently derived inventories and requires equality:

1. Git status and filesystem traversal enumerate all tracked entries plus every
   non-ignored untracked path, using NUL-delimited porcelain/plumbing output. The
   frozen desired set is current-index tracked paths that still exist, plus
   `git ls-files --others --exclude-standard` paths; a path staged for deletion
   is absent even if an ignored worktree file happens to exist at that name.
2. An alternate index seeded from the fetched default commit is reconciled to
   that exact frozen set. Base paths absent from the set are force-removed;
   desired paths are added with NUL-delimited `--pathspec-from-file` and `-f` so
   a path tracked by the current branch cannot be lost merely because it was
   absent from the default base and matched by `.gitignore`. No unrestricted
   `git add -A` decides membership. `git ls-files --stage -z` then yields the
   materialized path/mode/blob set.

This captures current local-commit content, tracked modifications, deletions,
renames, executable-bit changes, symlinks, and non-ignored untracked files.
Rename is presentation metadata inferred later from the base-to-prepared tree;
the tree itself contains only final paths. Ignored paths stay excluded, except a
path already tracked by the current workspace remains tracked. A changed
`.gitignore` is an ordinary explicit delta entry and cannot silently remove a
path already tracked by the current branch during the same capture; the frozen
membership set, staged index, and post-stage inventory must agree.

Mode `100644`/`100755` denotes a file, `120000` a symlink whose blob is the link
target bytes, and `160000` a gitlink. Unsupported modes, case-fold collisions,
invalid UTF-8/path normalization, paths escaping the root, or filesystem changes
during capture block preparation. Inventory is sorted by raw normalized Git path
bytes before its domain-separated workspace digest is computed. A second
`testableSourceDigest` uses the same inventory and ordering but excludes exactly
the active record's canonical
`construction/build-and-test/test-results.md`; it excludes no code, configuration,
or other generated artifact. The complete digest still covers that report.

### Submodules, nested repositories, and LFS

A tracked submodule is accepted only as the clean gitlink SHA recorded by the
current superproject. `git submodule status --recursive` plus per-submodule
porcelain checks reject modified, staged, untracked, conflicted, missing, or
uninitialized submodule worktrees. A `.git` file/directory below the root that is
not a tracked gitlink is an untracked nested repository and blocks.

For each added or modified blob, attributes are read from the prepared tree. An
LFS pointer must parse canonically, name a `sha256` OID, and have its local object
available with matching size and digest. Missing/corrupt objects block. The
`DeltaEntry` exposes `lfsOid` so C-04 scans the actual LFS payload rather than
only the pointer. Clean unchanged default-tree blobs and deletions are outside
the scanner universe.

## Alternate index and tree materialization

`prepareAlternateIndex` creates a permission-restricted temporary directory
beneath the framework runtime area, resolves its real path, requires it to be
outside `.git/index`, and records the exact fetched base commit and tree. With
only `GIT_INDEX_FILE` redirected, `git read-tree <baseCommit>` seeds the index.
Git's shared object database may receive content-addressed blobs, but no user ref
or ordinary index changes at this step.

`writeApprovedTree` stages the captured snapshot into that index and executes
`git write-tree`. It then derives a NUL-safe, rename-aware delta with
`git diff-tree -r --root --raw -z -M <baseCommit> <tree>`, enriches entries with
sizes and validated LFS OIDs, and sorts them canonically. A second `ls-tree -rz`
inventory of the prepared tree must be content-equivalent to the frozen
`WorkspaceSnapshot` path/kind/mode/content-OID inventory. Empty delta blocks with
`nothing_to_publish` before approval, commit, or push.

The adapter also recomputes `testableSourceDigest` from that prepared-tree
inventory using the one canonical report-path exclusion and requires it to equal
the Build/Test evidence source digest. The full prepared tree and preview retain
the report path and its exact blob OID.

```mermaid
flowchart LR
    A[Verified remote default commit] --> B[Private alternate index]
    C[Current complete worktree] --> D[Stable inventory]
    B --> E[Stage complete worktree]
    D --> E
    E --> F[Write prepared tree]
    F --> G[Compare inventory and derive delta]
    G --> H[Preview and secret scan]
```

Text fallback: seed a private index from the verified remote default, inventory
and stage the complete current worktree, write a tree, require exact inventory
equivalence, derive the review delta, and only then allow preview/scanning.

## Exact commit creation and reuse

After approval, the coordinator re-reads a workspace snapshot and requires its
digest, prepared tree, base, message, branch, and snapshot digest to equal the
approved preview. `createCommit` recomputes the expected commit-input digest over
parent, tree, exact UTF-8 message, author/committer identity, and frozen commit
timestamp. The message subject is the approved task description; its body
contains the approved human-readable elapsed duration. Duration is never
recalculated.

Before invoking C-03, C-02 atomically persists the complete shared
`CommitInputs` on `PublicationAttempt`: tree, parent, exact message, author and
committer names/emails, authored/committed timestamps, and expected digest.
`createCommit(input: CommitInputs)` calls `git commit-tree <tree> -p <parent>`
with the full approved message on stdin and passes those persisted identities and
dates explicitly. On retry, exact inputs reuse the same resulting SHA; a
different field is a conflict. The resulting commit is verified with
`git cat-file` before any ref mutation.

`updateFeatureRef` addresses only `refs/heads/feature/<name>`. It rejects the
default ref and invalid names. It first reads the ref: `currentSha === commitSha`
is idempotent success, including a crash after a prior update but before
checkpoint persistence. Otherwise an absent ref uses the all-zero old SHA and an
existing ref must equal `expectedPriorSha`; only then does `git update-ref`
compare-and-set. The update never changes `HEAD`, the checked-out branch, or the
index.

## Push and remote verification

`pushFeatureRef` rejects a default branch, missing `feature/` prefix, abbreviated
SHA, remote identity drift, and any option/refspec that implies force. It first
reads the remote feature ref. Absence permits creation; exact equality is an
idempotent success; any other SHA is `publication_branch_conflict`.

The only write is a bounded non-force push of the exact object:

`git push --porcelain <remote> <commitSha>:refs/heads/<featureBranch>`

After success, a fresh bounded `git ls-remote --refs` must return exactly one
feature ref whose full SHA equals the local commit. The returned
`LocalPublicationReceipt.remoteSha` is that readback SHA, not parsed optimistic
push text. Authentication, authorization, timeout, rejection, or uncertain
readback leaves the checkpoint at `committed`; retry performs the same pre-read
and never force-pushes or deletes anything.

## Read-only terminal facts

`readCurrentFacts` runs under the terminal lock and therefore has a strict local
allowlist: `rev-parse`, `show-ref`, `config --get-regexp`, `status`, `ls-files`,
`ls-tree`, `cat-file`, `check-attr`, and filesystem reads needed for the same
snapshot digest. It has a shared bounded deadline and an injected
`networkForbidden` guard; fetch, push, ls-remote, credential helpers, hooks, and
any ref/index/object/worktree mutation fail the call.

It recomputes root fingerprint, canonical configured remote URL, frozen default
base SHA, feature ref SHA, and complete workspace snapshot digest. These values
must match verified evidence inside the terminal guard. Any timeout, repository
drift, remote-config drift, feature-ref drift, or workspace drift fails closed.

## Cleanup and observable failures

Alternate indexes and temporary refs carry attempt ownership. Success removes
them using exact-path and compare-and-set checks. Failure cleanup may remove only
the owned temporary index directory and owned temporary ref; it never removes
Git objects, user refs, worktree content, remote branches, or commits. Safe
errors contain step, code, retryability, checkpoint, and redacted command class,
never command environment, credential-bearing URL, file content, or raw stderr.
