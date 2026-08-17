# Component Methods — Mandatory GitHub Publication

## Contract conventions

These interfaces realize `requirements.md` and preserve the boundaries in
`architecture.md` and `component-inventory.md`. All results are discriminated
unions; expected failures are data, not uncaught exceptions. SHA values are full
40-hex object IDs. Paths stored in evidence are repository-relative POSIX paths.
Timestamps are UTC ISO 8601 and durations are integer seconds.
`stories.md` and a standalone `team-practices.md` are absent by the approved
minimal workflow; layered practices from `team.md` and `project.md` are applied.

```ts
type PublicationPolicy = "off" | "github-pr";

type PublicationStep =
  | "classify"
  | "preflight"
  | "prepare"
  | "awaiting-approval"
  | "approved"
  | "committed"
  | "pushed"
  | "pr-open"
  | "sha-confirmed"
  | "verified"
  | "revision-required"
  | "failed";

type PublicationError = {
  code: string;
  step: PublicationStep;
  retryable: boolean;
  nextAction: string;
  checkpointId: string;
  safeMessage: string;
};

type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: PublicationError };
```

## Canonical schemas and digest rules

```ts
type SchemaVersion = "1.0";

type IntentIdentity = {
  recordSlug: string;
  intentId8: string;
  startDate: string;
};

type RepositoryClassification =
  | { kind: "non-git"; root: string; rootFingerprint: string }
  | { kind: "git"; root: string; gitCommonDirFingerprint: string };

type McpProvenance = {
  harness: "codex";
  toolName: string;
  toolUseId: string;
  hostAuditEventId: string;
  requestDigest: string;
  responseDigest: string;
  capturedAt: string;
};

type GitHubRepositoryReceipt = {
  schemaVersion: SchemaVersion;
  operation: "repository";
  owner: string;
  repo: string;
  canonicalUrl: string;
  defaultBranch: string;
  defaultBranchSha: string;
  provenance: McpProvenance;
};

type RepositoryIdentity = {
  rootFingerprint: string;
  remoteName: string;
  remoteUrlCanonical: string;
  owner: string;
  repo: string;
  defaultBranch: string;
  defaultBranchSha: string;
  fetchedRemoteSha: string;
};

type GitHubRemoteIdentity = {
  name: string;
  originalUrl: string;
  canonicalUrl: string;
  owner: string;
  repo: string;
};

type WorkspaceSnapshot = {
  root: string;
  rootFingerprint: string;
  baseCommitSha: string;
  workspaceTreeDigest: string;
  testableSourceDigest: string;
  paths: Array<{
    path: string;
    kind: "file" | "symlink" | "gitlink";
    mode: string;
    contentOid?: string;
    sizeBytes?: number;
  }>;
};

type PreparedGitIndex = {
  indexPath: string;
  temporaryRef: string;
  baseCommitSha: string;
  baseTreeSha: string;
};

type DeltaStatus = "added" | "modified" | "deleted" | "renamed" | "type-changed";

type DeltaEntry = {
  path: string;
  oldPath?: string;
  status: DeltaStatus;
  oldOid?: string;
  newOid?: string;
  oldMode?: string;
  newMode?: string;
  sizeBytes?: number;
  lfsOid?: string;
};

type SecretScanReceipt = {
  rulesVersion: string;
  maxBlobBytes: number;
  deltaDigest: string;
  scannedPaths: number;
  findings: Array<{ path: string; ruleOrErrorCode: string }>;
  passed: true;
};

type InternalFinding = {
  path: string;
  ruleOrErrorCode: string;
  matchedBytes?: Uint8Array; // transient and never persisted
};

type SafeSecretFinding = {
  path: string;
  ruleOrErrorCode: string;
};

type BuildTestEvidence = {
  stage: "build-and-test";
  status: "passed";
  sourceSnapshotDigest: string;
  commands: string[];
  evidenceDigest: string;
  completedAt: string;
};

type SnapshotDigestInput = {
  schemaVersion: SchemaVersion;
  policy: "github-pr";
  intent: IntentIdentity;
  repository: RepositoryIdentity;
  featureBranch: string;
  baseCommitSha: string;
  preparedTreeSha: string;
  delta: DeltaEntry[];
  commitSubject: string;
  commitBody: string;
  publicationReadyAt: string;
  elapsedSeconds: number;
  scanReceiptDigest: string;
  buildTestEvidenceDigest: string;
};

type PublicationPreview = SnapshotDigestInput & {
  attemptId: string;
  checkpointId: string;
  snapshotDigest: string;
  humanDuration: string;
};

type PublicationApproval = {
  snapshotDigest: string;
  exactUserInput: string;
  humanTurnAuditId: string;
  approvedAt: string;
};

type CommitInputs = {
  treeSha: string;
  parentSha: string;
  message: string;
  authorName: string;
  authorEmail: string;
  committerName: string;
  committerEmail: string;
  authoredAt: string;
  committedAt: string;
  expectedDigest: string;
};

type LocalCommitReceipt = {
  parentSha: string;
  treeSha: string;
  commitSha: string;
  branch: string;
  remoteName: string;
  committedAt: string;
};

type LocalPublicationReceipt = LocalCommitReceipt & {
  remoteSha: string;
  pushedAt: string;
};

type GitHubPullRequestReceipt = {
  schemaVersion: SchemaVersion;
  operation: "pull-request";
  owner: string;
  repo: string;
  number: number;
  url: string;
  state: "open";
  draft: false;
  base: string;
  head: string;
  headSha: string;
  provenance: McpProvenance;
};

type GitHubShaReceipt = {
  schemaVersion: SchemaVersion;
  operation: "sha-confirmation";
  owner: string;
  repo: string;
  commitSha: string;
  prNumber: number;
  prHeadSha: string;
  provenance: McpProvenance;
};

type PublicationAttempt = {
  schemaVersion: SchemaVersion;
  attemptId: string;
  checkpointId: string;
  step: PublicationStep;
  intent: IntentIdentity;
  classification: RepositoryClassification;
  localRemote?: GitHubRemoteIdentity;
  repositoryReceipt?: GitHubRepositoryReceipt;
  preview?: PublicationPreview;
  approval?: PublicationApproval;
  commitInputs?: CommitInputs;
  localCommit?: LocalCommitReceipt;
  localReceipt?: LocalPublicationReceipt;
  pullRequestReceipt?: GitHubPullRequestReceipt;
  shaReceipt?: GitHubShaReceipt;
  pendingMcpRequest?: GitHubMcpRequest;
  lastError?: PublicationError;
  createdAt: string;
  updatedAt: string;
};

type CurrentPublicationFacts = {
  rootFingerprint: string;
  remoteUrlCanonical: string;
  defaultBranchSha: string;
  featureBranch: string;
  featureCommitSha: string;
  workspaceSnapshotDigest: string;
};

type CurrentCompletionFacts =
  | CurrentPublicationFacts
  | { kind: "non-git"; rootFingerprint: string };

type VerifiedPublicationEvidence = {
  schemaVersion: SchemaVersion;
  status: "verified";
  attemptId: string;
  checkpointId: string;
  policy: "github-pr";
  intent: IntentIdentity;
  repository: RepositoryIdentity;
  repositoryReceipt: GitHubRepositoryReceipt;
  preview: Pick<PublicationPreview,
    | "snapshotDigest"
    | "preparedTreeSha"
    | "commitSubject"
    | "commitBody"
    | "publicationReadyAt"
    | "elapsedSeconds"
    | "humanDuration"
    | "scanReceiptDigest"
    | "buildTestEvidenceDigest">;
  approval: PublicationApproval;
  local: LocalPublicationReceipt;
  pullRequest: GitHubPullRequestReceipt;
  shaConfirmation: GitHubShaReceipt;
  verifiedAt: string;
  completionBinding: string;
};

type NotApplicableEvidence = {
  schemaVersion: SchemaVersion;
  status: "not-applicable";
  policy: "github-pr";
  reason: "workspace-not-git";
  intent: IntentIdentity;
  classification: Extract<RepositoryClassification, { kind: "non-git" }>;
  observedAt: string;
  completionBinding: string;
};

type CompletionEvidenceRecord =
  | VerifiedPublicationEvidence
  | NotApplicableEvidence;

type GitHubMcpRequest = {
  attemptId: string;
  checkpointId: string;
  operation: "repository" | "pull-request" | "sha-confirmation";
  owner?: string;
  repo?: string;
  base?: string;
  head?: string;
  commitSha?: string;
  prNumber?: number;
  substep:
    | "authenticate"
    | "locate-repository"
    | "read-default-commit"
    | "template-root"
    | "template-directory"
    | "search-pull-request"
    | "read-pull-request"
    | "create-pull-request"
    | "confirm-pull-request-sha";
  timeoutSeconds: number;
  pullRequestContent?: {
    title: string;
    summary: string;
    testCommands: string[];
    snapshotDigest: string;
    humanDuration: string;
  };
  requestDigest: string;
};

type GitHubMcpReceipt =
  | GitHubRepositoryReceipt
  | GitHubPullRequestReceipt
  | GitHubShaReceipt;

type GitHubMcpProgress = {
  kind: "progress";
  currentRequest: GitHubMcpRequest;
  nextRequest: GitHubMcpRequest;
  partialDigest: string;
  provenance: McpProvenance;
};

type GitHubMcpOutcome =
  | GitHubMcpProgress
  | { kind: "receipt"; receipt: GitHubMcpReceipt };

type McpReceiptSinkInput = {
  request: GitHubMcpRequest;
  outcome: GitHubMcpOutcome;
};

type McpReceiptSink = {
  ingest(input: McpReceiptSinkInput): Promise<Result<PublicationAttempt>>;
};

type PublicationPreviewView = {
  repository: string;
  remote: string;
  base: string;
  branch: string;
  files: Array<Pick<DeltaEntry, "path" | "oldPath" | "status">>;
  commitSubject: string;
  commitBody: string;
  humanDuration: string;
  scannerVersion: string;
  snapshotDigest: string;
};

type PublicationStatusView = {
  applicable: boolean;
  attemptId?: string;
  checkpointId?: string;
  step?: PublicationStep;
  remote?: string;
  branch?: string;
  commitSha?: string;
  pullRequestNumber?: number;
  pullRequestUrl?: string;
  confirmedSha?: string;
  humanDuration?: string;
  failure?: PublicationError;
};

type LocalPublishProgress = {
  attempt: PublicationAttempt;
  checkpoint: "committed" | "pushed";
  localCommit: LocalCommitReceipt;
  localReceipt?: LocalPublicationReceipt;
};

type CodexMcpToolEvent = {
  hookEvent: "PostToolUse";
  server: "github";
  toolName: string;
  toolUseId: string;
  input: unknown;   // transient; normalized then discarded
  output: unknown;  // transient; normalized then discarded
  occurredAt: string;
};

type CompletionEvidence = {
  applicability: "required" | "not-applicable";
  evidenceDigest: string;
  currentFacts: CurrentCompletionFacts;
};
```

Canonical digest rules:

1. Normalize paths to repository-relative POSIX form and reject duplicates,
   absolute paths, `..`, NUL, or case-collisions on case-insensitive filesystems.
2. Sort `delta` by UTF-8 byte order of `(path, oldPath, status)`; sort object keys
   recursively; preserve array order only where specified.
3. Serialize `SnapshotDigestInput` using RFC 8785 JSON Canonicalization Scheme.
4. `snapshotDigest = sha256("aidlc-publication-preview-v1\0" + canonicalJson)`.
5. Receipt digests use the same canonicalizer with an operation-specific domain
   prefix. `completionBinding` hashes the verified evidence excluding the binding
   field with prefix `aidlc-publication-completion-v1\0`.
6. Schema `1.0` rejects unknown required-enum values and unknown top-level fields;
   migrations must be explicit rather than silently coercing older evidence.

## C-01 — Publication Domain methods

```ts
readPublicationPolicy(env: NodeJS.ProcessEnv): Result<PublicationPolicy>;

deriveFeatureBranch(input: {
  intentSlug: string;
  intentId8: string;
  persistedBranch?: string;
}): Result<string>;

computeSnapshotDigest(input: SnapshotDigestInput): string;

assertTransition(
  current: PublicationStep,
  requested: PublicationStep,
): Result<void>;

validatePreview(preview: PublicationPreview): Result<PublicationPreview>;

validateAttempt(
  preview: PublicationPreview,
  attempt: PublicationAttempt,
): Result<PublicationAttempt>;

buildVerifiedEvidence(
  preview: PublicationPreview,
  attempt: PublicationAttempt,
): Result<VerifiedPublicationEvidence>;

evaluateCompletion(input: {
  policy: PublicationPolicy;
  repository: RepositoryClassification;
  intentIdentity: IntentIdentity;
  evidence?: CompletionEvidenceRecord;
  currentFacts?: CurrentCompletionFacts;
}): Result<{ allowed: true; applicability: "required" | "not-applicable" }>;
```

`evaluateCompletion` rejects missing, stale, mismatched, malformed, or non-verified
evidence. For non-Git workspaces it requires an explicit schema-valid
`not-applicable` record rather than silently returning true.

## C-02 — Publication Coordinator methods and CLI

```ts
startPublication(input: {
  projectDir?: string;
  expectedIntent?: string;
}): Promise<Result<{ attempt: PublicationAttempt; request?: GitHubMcpRequest }>>;

ingestMcpReceipt(input: McpReceiptSinkInput): Promise<Result<PublicationAttempt>>;

preparePublication(input: {
  attemptId: string;
  expectedRepositoryReceiptDigest: string;
}): Promise<Result<PublicationPreview>>;

recordApproval(input: {
  snapshotDigest: string;
  exactUserInput: string;
  humanTurnRef: string;
}): Promise<Result<PublicationAttempt>>;

rejectPreview(input: {
  snapshotDigest: string;
  exactUserInput: string;
}): Promise<Result<PublicationAttempt>>;

commitAndPush(input: {
  attemptId: string;
  expectedSnapshotDigest: string;
}): Promise<Result<LocalPublishProgress>>;

verifyPublication(input: {
  attemptId: string;
}): Promise<Result<VerifiedPublicationEvidence>>;

publicationStatus(input: {
  projectDir?: string;
}): Promise<Result<PublicationStatusView>>;
```

CLI surface:

```text
aidlc-publication start [--project-dir <path>]
aidlc-publication prepare --attempt <id> --repository-receipt <digest>
aidlc-publication approve --digest <sha256> --user-input <exact> --human-turn <id>
aidlc-publication reject --digest <sha256> --user-input <exact>
aidlc-publication commit-push --attempt <id> --digest <sha256>
aidlc-publication verify --attempt <id>
aidlc-publication status [--json]
```

`commit-push` advances at most one durable side-effect checkpoint per invocation.
At `approved` it persists `CommitInputs`, creates/verifies the commit, updates the
feature ref, persists `LocalCommitReceipt`, and returns checkpoint `committed`
without network push. At `committed` it pushes the exact persisted commit,
verifies remote SHA, persists `LocalPublicationReceipt`, and returns `pushed`.
The router re-emits the same action between those invocations.

All commands return one JSON envelope on stdout and safe diagnostics on stderr.
MCP receipt ingestion is not a public conductor command. The Codex PostToolUse
adapter normalizes the host-issued event into a typed outcome, discards the raw
tool result, and calls the injected `McpReceiptSink`, whose C-02 implementation is
`ingestMcpReceipt`. For `kind: progress`, C-02 validates the persisted current
request, stores `nextRequest` plus safe partial/provenance digests, and leaves the
publication step/checkpoint unchanged. Only `kind: receipt` attaches the final
receipt, advances the checkpoint, and clears the pending request. C-02 never
accepts outcome scalars from a public CLI.

## C-03 — Git Publication Adapter methods

```ts
classifyRepository(projectDir: string): Result<RepositoryClassification>;

resolveGitHubRemote(input: {
  projectDir: string;
  preferredRemote?: string;
}): Result<GitHubRemoteIdentity>;

canonicalizeGitHubRemoteUrl(url: string): Result<{
  canonicalUrl: string;
  owner: string;
  repo: string;
}>;

fetchAndVerifyDefaultBranch(input: {
  projectDir: string;
  remoteName: string;
  repositoryReceipt: GitHubRepositoryReceipt;
  timeoutMs: number;
}): Result<{ fetchedCommitSha: string; fetchedTreeSha: string }>;

checkPushTransport(input: {
  projectDir: string;
  remoteName: string;
  expectedCanonicalUrl: string;
  timeoutMs: number;
}): Result<{
  authenticatedRead: true;
  writePermission: "unknown-until-push";
}>;

readWorkspaceSnapshot(input: {
  projectDir: string;
  remoteDefaultTree: string;
}): Result<WorkspaceSnapshot>;

prepareAlternateIndex(input: {
  projectDir: string;
  baseCommit: string;
  tempDir: string;
}): Result<PreparedGitIndex>;

writeApprovedTree(input: {
  preparedIndex: PreparedGitIndex;
  workspaceSnapshot: WorkspaceSnapshot;
}): Result<{ treeSha: string; delta: DeltaEntry[] }>;

createCommit(input: CommitInputs): Result<{ commitSha: string }>;

updateFeatureRef(input: {
  branch: string;
  commitSha: string;
  expectedPriorSha?: string;
}): Result<void>;

pushFeatureRef(input: {
  remote: string;
  branch: string;
  commitSha: string;
  timeoutMs: number;
}): Result<{ remoteSha: string }>;

readCurrentFacts(input: PublicationPreview): Result<CurrentPublicationFacts>;
```

`CommitInputs` is persisted atomically on `PublicationAttempt` before
`commit-tree` runs. Exact retry reuses its parent, tree, message, identities,
timestamps, and digest, so a crash cannot change the resulting commit SHA.

Git subprocesses use argument arrays, explicit working directories, sanitized
environment variables, no shell interpolation, and no credential output.
Temporary indexes are created beneath a narrow runtime directory and removed
after success; failed attempts retain only the durable checkpoint, not secret
content. `fetchAndVerifyDefaultBranch` fetches the exact default ref into a
temporary namespaced ref and requires its full SHA to equal the MCP repository
receipt before preparation. Remote HTTPS and SSH forms are canonicalized to the
same `github.com/<owner>/<repo>` identity. `checkPushTransport` verifies remote
identity and authenticated read access; Git write permission is authoritative
only at the actual non-force push, whose failure leaves checkpoint `committed`.

## C-04 — Secret Scanner methods

```ts
scanPublicationDelta(input: {
  entries: DeltaEntry[];
  readBlob: (oid: string) => Promise<Uint8Array>;
  rulesVersion: string;
  maxBlobBytes: number;
}): Promise<Result<SecretScanReceipt>>;

redactFinding(finding: InternalFinding): SafeSecretFinding;
```

`SecretScanReceipt` contains delta digest, rule-set version, size limit, scanned
path count, and safe path/rule/error identifiers. It never contains matching
bytes or context excerpts.

## C-05 — Evidence Store methods

```ts
publicationDir(recordDir: string): string;
readPreview(recordDir: string): Result<PublicationPreview | undefined>;
writePreview(recordDir: string, value: PublicationPreview): Result<void>;
readAttempt(recordDir: string): Result<PublicationAttempt | undefined>;
writeAttempt(recordDir: string, value: PublicationAttempt): Result<void>;
readVerifiedEvidence(
  recordDir: string,
): Result<CompletionEvidenceRecord | undefined>;
writeVerifiedEvidence(
  recordDir: string,
  value: CompletionEvidenceRecord,
): Result<void>;
```

Writes use canonical JSON serialization, restrictive file permissions where the
platform supports them, temporary-file plus atomic rename, schema validation on
read, and compare-before-write idempotency.

## C-06 — Codex MCP Bridge host-event contract

```ts
normalizeMcpHostEvent(input: {
  event: CodexMcpToolEvent;
  pendingRequest: GitHubMcpRequest;
}): Result<GitHubMcpOutcome>;
```

The PostToolUse adapter accepts only host-delivered events for the configured
GitHub MCP server and a tool name/call id matching the pending request. It hashes
the actual request and response, appends a registered safe audit event with the
host tool-use id, normalizes allowlisted fields in memory, and discards raw data.
The bridge must obtain PR and SHA confirmation through separate MCP calls so a
create response cannot serve as independent final confirmation.

Trust assumption: the Codex host, its configured GitHub MCP connector, and the
local OS account running the workflow are trusted. The design prevents accidental
or stale local fabrication and bypasses by checking host hook/audit provenance;
it does not claim cryptographic resistance against a malicious user who can edit
the repository, framework executable, hook configuration, audit, and evidence.

## C-07 — Publication Router directive contract

```ts
type PublishWorkflowDirective = {
  kind: "publish-workflow";
  action:
    | "inspect-repository"
    | "prepare"
    | "present-preview"
    | "commit-push"
    | "create-or-find-pr"
    | "confirm-sha"
    | "verify"
    | "complete"
    | "halt";
  attemptId?: string;
  checkpointId?: string;
  command?: string;
  preview?: PublicationPreviewView;
  status?: PublicationStatusView;
  mcpRequest?: GitHubMcpRequest;
  failure?: PublicationError;
};
```

`next` derives the action from durable state. `report` accepts publication
results bound to `attemptId`, `checkpointId`, and the current action; stale or
out-of-order reports are rejected.

## C-08 — Terminal Guard integration

```ts
assertCompletionAllowed(input: {
  projectDir: string;
  stateContent: string;
  requestedBy: "approve" | "finalize" | "complete-workflow" | "set";
  readCurrentLocalFacts: () => Result<CurrentCompletionFacts>;
}): Result<CompletionEvidence>;
```

For a non-Git classification, `startPublication` creates
`verified-evidence.json` immediately with `status: "not-applicable"`, the active
intent, normalized root fingerprint, observation time, reason, and canonical
completion binding; it emits registered `PUBLICATION_NOT_APPLICABLE`. No preview,
approval, commit, push, or MCP operation occurs. `handleCompleteWorkflow` invokes
the guard before terminal audit/state/registry writes. Under the lock the guard
reclassifies the current workspace and accepts this record only when it is still
non-Git and its intent/root fingerprint/binding match.

`handleFinalize` routes its terminal case through `handleCompleteWorkflow`.
`handleSet` rejects direct protected-field mutation and instructs callers to use
the guarded completion path. The injected facts reader may execute bounded,
read-only local Git commands and hash the workspace while the terminal lock is
held; it must never fetch, push, contact GitHub, invoke MCP, or mutate a ref/index.
The guard compares these facts to verified evidence immediately before terminal
audit and state writes, closing the stale-snapshot race without network-in-lock.

## Error handling matrix

| Failure | Code | Retryable | Preserved checkpoint |
|---|---|---:|---|
| Not a Git repository | `publication_not_applicable` | No retry needed | Explicit exemption evidence |
| Missing/ambiguous GitHub remote | `github_remote_invalid` | Yes | `preflight` |
| MCP missing/unauthenticated | `github_mcp_unavailable` | Yes | `preflight` |
| Empty delta | `nothing_to_publish` | Yes | `prepare` |
| Secret/unscannable blob | `secret_scan_blocked` | Yes | `prepare` |
| Preview rejected or stale | `publication_revision_required` | Yes | `awaiting-approval` |
| Ref conflict | `publication_ref_conflict` | No until resolved | `approved` or later valid checkpoint |
| Push timeout/failure | `publication_push_failed` | Yes | `committed` |
| PR mismatch | `publication_pr_conflict` | No until resolved | `pushed` |
| MCP confirmation mismatch | `publication_sha_mismatch` | Yes after investigation | `pr-open` |
| Evidence stale/malformed | `publication_evidence_invalid` | Yes from safe prior checkpoint | Last validated step |
