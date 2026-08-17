# Functional Design Memory

## Interpretations

- 2026-08-17T01:20:00Z — No new publication-core questions are necessary because Requirements, Application Design, and Units Generation already define all functional contracts; Construction questions are exceptional and must not duplicate approved decisions.
- 2026-08-17T01:20:00Z — `frontend-components.md` is not applicable because publication-core is a `library` and has no UI surface.
- 2026-08-17T01:35:00Z — Build/Test source binding is the exact `WorkspaceSnapshot.workspaceTreeDigest`, with preparation proving content-equivalence to the prepared tree; this avoids a circular preview digest.
- 2026-08-17T01:45:00Z — Complete Build/Test evidence travels as one canonical JSON block inside `construction/build-and-test/test-results.md`; the attempt stores only its validated digest.
- 2026-08-17T01:45:00Z — Scanner version `aidlc-secret-scan-v1` compiles exact detector thresholds and placeholder exclusions so callers cannot weaken or improvise security rules.
- 2026-08-17T02:00:00Z — GitHub repository discovery is a correlated multi-call MCP operation (`get_me`, exact repository lookup, default-branch commit read); safe partial state lives in ignored per-intent scratch until a final typed receipt is sink-accepted.
- 2026-08-17T02:00:00Z — PR proof comes from a final read after exact reuse/create, while SHA confirmation requires a later independent read event.
- 2026-08-17T02:20:00Z — Every non-final MCP host event returns typed progress carrying current/next requests; C-02 persists continuation without advancing the publication checkpoint, while only a final receipt advances it.
- 2026-08-17T02:45:00Z — The Git adapter materializes the complete current worktree over the verified remote-default commit through a private alternate index, then requires independent inventory equivalence before approval.
- 2026-08-17T02:45:00Z — Public C-03 methods that omit `projectDir` run only through a repository-scoped adapter context; this prevents accidental reliance on process current directory without widening approved DTOs.
- 2026-08-17T02:45:00Z — Changed LFS entries expose the validated LFS OID while the prepared Git tree retains the pointer blob; the scanner reads and verifies the actual local LFS object.
- 2026-08-17T03:05:00Z — Commit identity and timestamps are now explicit shared `CommitInputs`, atomically persisted before `commit-tree`, closing crash/retry nondeterminism.
- 2026-08-17T03:05:00Z — Alternate-index membership is driven by a frozen desired path set, not by the base index's ignore interpretation; tracked current-branch paths are force-added and absent base paths are explicitly removed.
- 2026-08-17T03:30:00Z — `commit-push` now advances `approved→committed` and `committed→pushed` in separate invocations, with `LocalCommitReceipt` persisted before any network push.
- 2026-08-17T03:30:00Z — Build/Test binds `testableSourceDigest`, which excludes only its canonical self-report; the complete workspace digest, preview, and commit still include that report, eliminating circular hashing without omitting modified files.
- 2026-08-17T03:30:00Z — Final-stage approval completes only the stage; all terminal writers converge on the evidence guard, and success fields are printed from verified evidence before the atomic terminal mutation.

## Deviations

- 2026-08-17T01:20:00Z — Generated a no-open-questions trace file instead of presenting redundant questions; the approved upstream contracts fully determine this unit.

## Tradeoffs

- 2026-08-17T01:20:00Z — Model safe errors and failed operations on the last valid checkpoint rather than adding a skip-capable failure state; this preserves resumability and the fail-closed terminal invariant.
- 2026-08-17T01:35:00Z — Keep `failed` as the upstream literal state while making `lastError.step` and required `checkpointId` the sole validated retry target.
- 2026-08-17T02:45:00Z — Permit content-addressed object writes during isolated preparation while protecting `HEAD`, ordinary index, current branch, staged state, worktree, and all user refs; Git objects are required for `commit-tree` and push but do not alter visible worktree state.
- 2026-08-17T03:30:00Z — Keep the public action name `commit-push` for compatibility while treating it as a resumable two-invocation state action rather than one crash-ambiguous combined effect.

## Open questions

- 2026-08-17T01:20:00Z — None for publication-core.
- 2026-08-17T02:00:00Z — None for codex-github-mcp-bridge.
- 2026-08-17T02:45:00Z — None for git-publication-adapter.
- 2026-08-17T03:30:00Z — None for workflow-publication-integration.
