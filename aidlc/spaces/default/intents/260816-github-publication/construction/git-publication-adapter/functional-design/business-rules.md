# Business Rules — git-publication-adapter

## Upstream traceability

These rules implement `unit-of-work.md`, `unit-of-work-story-map.md`,
`requirements.md`, `components.md`, `component-methods.md`, and `services.md` for
C-03 without widening the adapter boundary.

## Repository and remote rules

| Rule | Invariant | Failure |
|---|---|---|
| GIT-001 | Non-Git is returned only for a genuine absence of a Git worktree; malformed, unsafe, or inaccessible Git is an error | Classification failure |
| GIT-002 | One normalized root/common-dir fingerprint binds the attempt | Repository drift |
| GIT-003 | HTTPS, SSH URL, and SCP-like GitHub forms normalize to one safe `https://github.com/<owner>/<repo>` identity | Invalid remote |
| GIT-004 | Preferred remote is exact; otherwise one unambiguous canonical owner/repository identity is required | Ambiguous remote |
| GIT-005 | Local owner/repository must exactly equal the MCP repository receipt | Identity mismatch |
| GIT-006 | Remote/default fetch and transport reads finish within 60 seconds by default | Timeout |
| GIT-007 | Fetched full default-branch SHA equals the MCP full SHA before any snapshot/commit mutation | Default SHA mismatch |

Trace: FR-002, FR-003, FR-014, FR-019; NFR-002, NFR-007, NFR-010.

## Snapshot and index rules

| Rule | Invariant | Failure |
|---|---|---|
| GIT-008 | The final snapshot is the complete current worktree over the fetched default tree, including local-commit content, tracked changes, deletions, renames, modes, symlinks, and non-ignored untracked paths | Incomplete snapshot |
| GIT-008A | Alternate-index membership comes from the frozen current tracked-present set plus non-ignored untracked set; desired tracked paths are force-added and absent base paths force-removed | Ignored tracked path omission |
| GIT-009 | Ignored untracked paths remain excluded; tracked paths remain represented; `.gitignore` changes appear as ordinary preview delta | Scope mismatch |
| GIT-010 | Ordinary `.git/index`, `HEAD`, checked-out branch, staged state, and working files never change | Isolation violation |
| GIT-011 | Alternate index real path is private and distinct from the ordinary index | Unsafe index |
| GIT-012 | Frozen workspace inventory and prepared-tree inventory are exactly content-equivalent by path, kind, mode, and content OID | Snapshot drift |
| GIT-012A | `workspaceTreeDigest` covers the full inventory; `testableSourceDigest` excludes only the canonical Build/Test report path and must equal Build/Test evidence | Stale/recursive test evidence |
| GIT-013 | Only modes 100644, 100755, 120000, and clean 160000 gitlinks are supported | Unsupported entry |
| GIT-014 | Dirty/uninitialized submodules and untracked nested repositories block | Nested repository conflict |
| GIT-015 | Changed LFS pointers require an available object with matching SHA-256 and size; `lfsOid` identifies the scanner payload | LFS unavailable/corrupt |
| GIT-016 | Delta is NUL-safe, canonical, rename-aware, and non-empty; empty uses canonical code `nothing_to_publish` | Empty/invalid delta |
| GIT-017 | A workspace mutation during or after capture invalidates the snapshot and requires a new preview | Stale approval |

Trace: FR-005–FR-009, FR-021; NFR-003, NFR-005, NFR-011.

## Commit and local-ref rules

| Rule | Invariant | Failure |
|---|---|---|
| GIT-018 | Commit parent is the verified remote default SHA and tree/message equal the approved preview | Commit mismatch |
| GIT-019 | Subject describes the approved task and body contains the approved frozen human duration | Invalid message |
| GIT-020 | Complete `CommitInputs` (parent/tree/message, identities, authored/committed timestamps, digest) is persisted on `PublicationAttempt` before creation and reused exactly | Non-idempotent retry |
| GIT-021 | `commit-tree` output is a full verified commit SHA and exact replays produce/reuse the same object | Commit conflict |
| GIT-022 | Only the persisted `refs/heads/feature/<name>` may be updated; current SHA equal to target is idempotent success, otherwise update uses compare-and-set | Ref conflict |
| GIT-023 | Current branch and `HEAD` never move as a side effect of feature-ref creation | Isolation violation |

Trace: FR-004, FR-010, FR-011, FR-019; NFR-002, NFR-006, NFR-009.

## Push and retry rules

| Rule | Invariant | Failure |
|---|---|---|
| GIT-024 | Push refspec is exactly `<fullSha>:refs/heads/<persisted-feature-branch>` | Invalid push |
| GIT-025 | Default-branch push, force option, deletion refspec, wildcard, and branch suffixing are forbidden | Unsafe push |
| GIT-026 | Absent remote ref may be created; exact SHA is idempotent success; any different SHA is a conflict | Branch conflict |
| GIT-027 | Actual push is the only authoritative write-permission test | Permission failure |
| GIT-028 | Fresh remote readback returns exactly the pushed full SHA before `pushed` checkpoint | SHA mismatch |
| GIT-029 | Push/readback failure preserves local commit and `committed` checkpoint; retry never deletes or compensates remotely | Retry safety failure |

Trace: FR-012, FR-014, FR-017–FR-019; NFR-002, NFR-007, NFR-010.

## Terminal-read and security rules

- `readCurrentFacts` is bounded, local, read-only, and network-forbidden while
  the terminal lock is held.
- It recomputes repository root, remote URL, default base, feature ref, and
  complete workspace digest rather than trusting cached conversational input.
- Git subprocess environment is allowlisted and non-interactive; output is
  bounded and errors are reduced to safe codes.
- Credential-bearing URLs, raw stderr, file bodies, LFS payload bytes, secret
  findings, tokens, and environment values never cross the adapter boundary.
- Cleanup is ownership-bound to the attempt's temporary index/ref and can never
  touch user refs, remote refs, worktree content, or ordinary index.

Trace: FR-007, FR-016, FR-017, FR-020; NFR-001, NFR-003–NFR-005, NFR-009.

## Verification matrix

- URL fixtures cover HTTPS/SSH/SCP-like, `.git`, credentials, ports, traversal,
  case, ambiguity, preferred remote, and non-GitHub hosts.
- Snapshot fixtures cover all statuses, modes, symlink bytes, ignored/untracked,
  `.gitignore`, local commits, case collision, dirty/clean submodules, nested Git,
  LFS available/missing/corrupt, concurrent mutation, and empty delta.
- Isolation fixtures hash `HEAD`, current branch, ordinary index, staged status,
  and worktree before/after every success and failure.
- Retry fixtures cover exact commit/ref/push reuse, ref CAS conflict, remote
  conflict, auth failure, timeout, uncertain push, and exact readback.
- Terminal instrumentation makes every network or mutating command fail the
  test and verifies stale root/remote/ref/workspace facts block completion.
