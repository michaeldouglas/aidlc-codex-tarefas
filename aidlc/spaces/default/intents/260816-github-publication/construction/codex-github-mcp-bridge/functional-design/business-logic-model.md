# Business Logic Model — codex-github-mcp-bridge

## Upstream traceability

This artifact implements the `codex-github-mcp-bridge` unit from
`unit-of-work.md` and its allocations in `unit-of-work-story-map.md`. It applies
`requirements.md`, `components.md`, `component-methods.md`, and `services.md`.
The bridge owns C-06 only; C-02 remains in the workflow integration unit.

## Runtime boundary

The bridge converts actual Codex PostToolUse events from configured tools whose
names begin `mcp__github__` into one of the three core-owned receipt variants.
It imports only neutral request/receipt/provenance DTOs and the
`McpReceiptSink` port from `publication-core`. It does not import the coordinator,
state tool, router, Git adapter, or credential environment.

The Codex hook registry adds a PostToolUse matcher for GitHub MCP tool names and
routes the original host event to the Codex adapter. If the host cannot expose
that event, the bridge returns `github_mcp_unavailable`; it never accepts a
manually reconstructed response.

The shared sink contract is exact: `McpReceiptSink.ingest` receives
`{request: GitHubMcpRequest, outcome: GitHubMcpOutcome}` and returns
`Promise<Result<PublicationAttempt>>`. C-02 implements it as
`ingestMcpReceipt`; C-06 never imports that implementation.

`GitHubMcpOutcome` is discriminated. Intermediate calls return
`{kind:"progress", currentRequest, nextRequest, partialDigest, provenance}`.
C-02 verifies the persisted current request, writes `nextRequest` into
`PublicationAttempt.pendingMcpRequest`, records only safe digests/provenance, and
does not advance the publication step/checkpoint. Final calls return
`{kind:"receipt", receipt}`; only then may C-02 attach the receipt, clear the
pending request, and advance the checkpoint.

## GitHub MCP wire envelope

Observed GitHub MCP calls return a `CallToolResult` with exactly one required
text block for these operations. The normalizer accepts only:

1. object `content` array with exactly one `{type: "text", text: string}` block;
2. `isError` absent/false for success;
3. `text` parsing to one JSON object with the operation-specific fields below.

An `isError: true` envelope is mapped to a safe provider error. Raw `text` is
never persisted. Unknown fields may be ignored after type validation, but all
required fields, enum values, URLs, and SHAs must match. This explicit envelope
is the only accepted extraction path; conversational text and alternate JSON
locations are rejected.

## Pending action correlation

Before any MCP call, the coordinator persists the complete approved
`GitHubMcpRequest` in `PublicationAttempt.pendingMcpRequest`, including exact
substep, timeout, and (for PR creation) title/summary/test commands/snapshot
digest/human duration. The bridge may keep safe multi-call progress in
`<record>/.aidlc-publication-mcp-pending.json`, an atomic machine-local scratch
file already covered by the framework's `<record>/.aidlc-*` ignore rule.

Scratch contains only schema version, attempt/checkpoint, operation, expected
tool/substep, ordered request digests, normalized safe partial fields, host audit
IDs, timestamps, and expiry. It contains no token, raw input/output, body text,
or credential-bearing error. It is resumable for the same identity and conflicts
on any mismatch. Final receipt creation deletes the matching scratch file only
after `McpReceiptSink` accepts the receipt.

The first PostToolUse event atomically initializes scratch from that persisted
request if no scratch exists. Under the audit lock, initialization requires
`revision: 0`, the expected first substep/tool/input digest, and the same
attempt/checkpoint. Every later write compares the previously read revision and
writes `revision + 1`; the lock plus revision check serializes concurrent events.

Correlation algorithm for every event:

1. Require `hookEvent: PostToolUse`, server `github`, and an allowlisted
   `mcp__github__*` tool for the current substep.
2. Resolve exactly one pending request for the active intent.
3. Require tool-use ID not previously consumed, non-expired attempt/checkpoint,
   and canonical input digest equality.
4. Parse the response in memory using strict type/range/URL/SHA rules.
5. Normalize only fields needed for the current substep.
6. Hash the canonical safe request and safe normalized response; discard raw
   input/output immediately.
7. Append the registered safe MCP receipt audit event.
8. Construct a typed progress outcome for every non-final substep, or a final
   receipt outcome, and call the injected `McpReceiptSink`. Wait for sink
   acceptance before updating scratch revision or deleting it.

## Repository operation

The repository receipt is a correlated sequence because GitHub exposes default
branch metadata and its commit SHA through separate MCP reads:

1. Call `mcp__github__get_me` with `{}` and require success JSON paths
   `login: string` and `id: integer`; store only safe login/account ID digest and
   event provenance.
   safe login/account ID digest and event provenance.
2. Call `mcp__github__search_repositories` with input
   `{query: "repo:<owner>/<repo>", minimal_output: false, perPage: 5, page: 1}`.
   Parse success JSON paths `total_count`, `incomplete_results`, and `items[]`.
3. Require `incomplete_results === false`, `total_count === 1`, and exactly one
   item whose `owner.login`, `name`, `full_name`, `html_url`, and
   `default_branch` are strings and case-sensitively match the request; extract
   that default branch.
4. Produce a progress outcome containing the typed safe partial digest and
   `nextRequest.substep = read-default-commit`; C-02 persists that next request
   before the router may emit the next directive.
5. Call `mcp__github__get_commit` with
   `{owner, repo, sha: defaultBranch, detail: "none", perPage: 1, page: 1}`.
   Parse success JSON path `sha` and require a full lowercase 40-hex commit SHA;
   `html_url`, when present, must identify the same repository and SHA.
6. Build `GitHubRepositoryReceipt` with canonical URL, default branch, and SHA.
   Its provenance uses the final host event; `requestDigest` and
   `responseDigest` are domain-separated hashes over the ordered normalized
   get-me, repository-search, and get-commit substep digests. Audit rows retain
   each host tool-use ID, making the composite reproducible.

No search result may silently choose a similarly named repository. Missing,
ambiguous, unauthenticated, or schema-incomplete results fail at `preflight`.

## Pull-request operation

Input is exact owner/repository, default base, feature head, pushed full SHA,
attempt, and checkpoint.

1. Read template candidates through `mcp__github__get_file_contents` at the
   exact pushed head SHA. Precedence is:
   `.github/pull_request_template.md`, root `pull_request_template.md`,
   `docs/pull_request_template.md`, then the lexicographically first `.md` entry
   returned by listing `.github/PULL_REQUEST_TEMPLATE` with
   `fields: ["type","name","path","sha"]`. A selected file is fetched with
   `{owner, repo, path, sha: headSha}` and must parse as JSON object paths
   `type: "file"`, `encoding: "base64"`, `content: string`, `path`, and `sha`;
   base64 is decoded in memory. A
   not-found result is a safe optional absence; authentication/schema failures
   are not.
2. Call `mcp__github__search_pull_requests` with
   `{owner, repo, query: "state:open head:<owner>:<head> base:<base>",
   fields:["number","title","state","draft","html_url","pull_request",
   "repository_url"], perPage:10, page:1}`. Parse `incomplete_results`,
   `total_count`, and `items[]`; reject incomplete results or more than 10.
3. For each candidate integer `number`, call `mcp__github__pull_request_read`
   with `{owner, repo, pullNumber:number, method:"get"}`. Parse exact paths
   `number`, `html_url`, `state`, `draft`, `head.ref`, `head.sha`,
   `head.repo.full_name`, `base.ref`, and `base.repo.full_name`.
4. Reuse only one exact candidate with state `open`, `draft: false`, exact base,
   head branch, and head SHA. Zero matches proceeds to creation; more than one or
   any identity conflict blocks.
5. When none exists, build the PR body only from the persisted request's
   `pullRequestContent`: preserve the selected template text, then append/fill
   deterministic sections `Summary`, `Tests`, `Publication Evidence`, and
   `Elapsed Time` using its summary, complete command list, snapshot digest,
   feature branch/head SHA, and human duration. Call
   `mcp__github__create_pull_request` with `{owner,repo,base,head,
   title:pullRequestContent.title,body,draft:false,
   maintainer_can_modify:true}`. Parse the success JSON integer `number`; no
   other create-response field becomes evidence.
6. After create, call `pull_request_read(method: get)` and validate the returned
   PR rather than trusting the create response as final proof.
7. Build `GitHubPullRequestReceipt` only from that final read. Composite request
   and response digests cover the ordered safe substeps.

The bridge never merges, closes, marks draft, deletes a branch, updates the base,
or requests unrelated mutation.

## Independent SHA-confirmation operation

This operation begins only after the pull-request receipt has been accepted and
uses a new `toolUseId`, pending request digest, and host event.

1. Call `mcp__github__pull_request_read` with method `get`, exact repository, and
   PR number.
2. Require open/non-draft state, exact base/head, and a full 40-hex head SHA.
3. Require that SHA to equal both the request's local `commitSha` and the prior
   PR receipt head SHA.
4. Optionally call `mcp__github__get_commit` with that full SHA only to validate
   object existence; if called, it becomes part of the composite digest.
5. Build `GitHubShaReceipt` from the new readback. A prior create/search/read event
   cannot be reused for this operation.

## Retry, timeout, and cleanup

Every MCP call is bounded by the Codex host configuration
`[mcp_servers.github] tool_timeout_sec = 60`. Preflight runs
`codex mcp get github --json` and requires `enabled: true`, server name `github`,
the expected URL, and a positive finite `tool_timeout_sec` equal to the request's
`timeoutSeconds` (60 for this release). Thus timeout starts before the MCP call,
not in the PostToolUse normalizer. A host timeout produces no accepted receipt;
if an error event is delivered it is safely classified, otherwise the persisted
pending request remains retryable. Timeout, rate limit,
authentication, permission, provider, schema, and transport failures preserve
the scratch/checkpoint and return a safe retry action. Exact replay of an already
accepted tool-use ID is idempotent; a different response or request for the same
substep is a conflict. Scratch expires only after a conservative configured TTL;
expiry requires the coordinator to reissue the substep without advancing state.

Raw responses are discarded after normalization even on error. Cleanup never
deletes a remote PR or branch.
