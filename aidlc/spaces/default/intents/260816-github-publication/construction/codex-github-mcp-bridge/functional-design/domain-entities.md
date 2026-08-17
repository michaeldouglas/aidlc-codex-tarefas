# Domain Entities — codex-github-mcp-bridge

## Upstream traceability

The entity model implements the MCP boundary from `unit-of-work.md` and
`unit-of-work-story-map.md`, using `requirements.md`, `components.md`,
`component-methods.md`, and `services.md` as authoritative contracts.

## PendingMcpAction aggregate

Machine-local scratch holds the safe resumable state for a multi-call MCP
operation.

| Field | Constraint |
|---|---|
| `schemaVersion` | literal `1.0` |
| `attemptId`, `checkpointId` | exact non-empty active identity |
| `operation` | `repository`, `pull-request`, or `sha-confirmation` |
| `substep` | exact `GitHubMcpRequest.substep` literal |
| `expectedToolName` | exact `mcp__github__*` tool for substep |
| `revision` | non-negative integer CAS version, starts at 0 |
| `orderedRequestDigests` | append-only canonical digest list |
| `partial` | discriminated safe union below |
| `consumedToolUseIds` | append-only unique host IDs |
| `hostAuditEventIds` | append-only safe IDs |
| `createdAt`, `updatedAt`, `expiresAt` | UTC ISO-8601 with finite TTL |

The aggregate is not terminal evidence. The first PostToolUse event initializes
revision 0 from `PublicationAttempt.pendingMcpRequest`; no conversational input
can initialize it. Every update occurs under the audit lock and requires the
expected prior revision before incrementing. It is deleted after sink acceptance and
may be reconstructed by safely reissuing the current substep after expiry.

`PendingMcpPartial` is exactly one of:

- `RepositoryPartial`: authenticated login/account ID digest, exact owner/repo,
  canonical URL, default branch, and repository-search provenance digests;
- `PullRequestPartial`: template path/SHA/digest or explicit absence, candidate
  PR numbers (maximum 10), selected/created PR number, exact base/head/head SHA,
  and ordered provenance digests;
- `ShaConfirmationPartial`: exact PR number, expected commit SHA, newly read
  head SHA, and ordered provenance digests.

No generic dictionary or raw MCP value is allowed in `partial`.

## GitHubMcpRequest entity

The request is persisted in `PublicationAttempt` before any remote call. Besides
attempt/checkpoint/operation/owner/repo/base/head/commit/pr number, it contains an
exact substep, positive `timeoutSeconds`, and request digest. Pull-request
operations additionally require `pullRequestContent` with title, summary,
complete test commands, snapshot digest, and human duration. The bridge may use a
repository template to arrange those fields but cannot source them elsewhere.

Substeps map deterministically to tools:

| Substep | Tool |
|---|---|
| `authenticate` | `mcp__github__get_me` |
| `locate-repository` | `mcp__github__search_repositories` |
| `read-default-commit` | `mcp__github__get_commit` |
| `template-root`, `template-directory` | `mcp__github__get_file_contents` |
| `search-pull-request` | `mcp__github__search_pull_requests` |
| `read-pull-request`, `confirm-pull-request-sha` | `mcp__github__pull_request_read` |
| `create-pull-request` | `mcp__github__create_pull_request` |

## CodexMcpToolEvent boundary entity

The host event contains `PostToolUse`, server, tool name, tool-use ID, unknown raw
input/output, and occurrence time. Raw fields exist only during normalization.
The bridge validates them against `PendingMcpAction`, produces safe hashes and
normalized fields, then drops all raw references before persistence/audit.

For the currently installed connector, the accepted success envelope is exactly
one `content` text block whose `text` parses as JSON. Repository search extracts
`total_count`, `incomplete_results`, `items[].owner.login`, `name`, `full_name`,
`html_url`, and `default_branch`; commit read extracts `sha`; PR search extracts
candidate numbers; PR read extracts number/URL/state/draft plus
`head.{ref,sha,repo.full_name}` and `base.{ref,repo.full_name}`. Other paths do
not satisfy a receipt.

## Receipt entities

### GitHubMcpProgress

Every non-final host event produces a progress outcome containing the exact
current request, deterministic next request, safe partial digest, and provenance.
C-02 accepts it only when `currentRequest` equals the persisted pending request,
then persists `nextRequest` while keeping the publication step and checkpoint ID
unchanged. This gives every multi-call substep a durable legal continuation.

`GitHubMcpOutcome` is either this `kind: progress` entity or
`{kind: "receipt", receipt: GitHubMcpReceipt}`. There is no untyped intermediate
result.

### GitHubRepositoryReceipt

Owns exact owner/repository, canonical URL, authoritative default branch, full
default-branch SHA, and composite host provenance. Valid only after authenticated
identity, exact full repository lookup, and branch commit readback.

### GitHubPullRequestReceipt

Owns exact owner/repository, PR number/URL, literal open state, literal
`draft: false`, base, head, head SHA, and composite provenance. It is built from a
final `pull_request_read(get)` event, not directly from create/search.

### GitHubShaReceipt

Owns exact owner/repository, commit SHA, PR number, independently read PR head
SHA, and new provenance. It cannot reuse the PR receipt's tool-use ID or request
digest.

## McpProvenance value object

| Field | Meaning |
|---|---|
| `harness` | literal `codex` |
| `toolName` | final allowlisted GitHub MCP tool |
| `toolUseId` | final host-issued ID |
| `hostAuditEventId` | final registered audit row |
| `requestDigest` | composite ordered safe request-substep digest |
| `responseDigest` | composite ordered safe normalized-response digest |
| `capturedAt` | UTC ISO-8601 final capture time |

Earlier substeps remain correlated through registered audit IDs and scratch
digests. Provenance is operational evidence inside the trusted local boundary,
not hardware-backed attestation.

## Operation state models

### Repository

`authenticate → locate-repository → read-default-commit → receipt-ready →
sink-accepted`.

### Pull request

`template-lookup → search → candidate-read | create → final-read →
receipt-ready → sink-accepted`.

### SHA confirmation

`independent-pr-read → optional-commit-read → receipt-ready → sink-accepted`.

Any substep may enter `retry-pending` with the same identity. Identity mismatch
enters terminal `conflict` for that attempt and requires external resolution.

## Relationships

```mermaid
classDiagram
    PendingMcpAction *-- CodexMcpToolEvent
    PendingMcpAction --> McpProvenance
    McpProvenance <|-- GitHubRepositoryReceipt
    McpProvenance <|-- GitHubPullRequestReceipt
    McpProvenance <|-- GitHubShaReceipt
    GitHubRepositoryReceipt --> McpReceiptSink
    GitHubPullRequestReceipt --> McpReceiptSink
    GitHubShaReceipt --> McpReceiptSink
```

Text fallback: a pending action correlates one or more host events and produces
composite provenance. Exactly one typed final receipt is submitted through the
injected sink; the bridge does not own the sink implementation.

## Redaction model

Persistable values are limited to repository names, branch names, full SHAs, PR
number/URL/state, tool/audit IDs, digests, timestamps, operation/substep, and safe
error codes. Credentials, authorization headers, raw request/response, template
body, file content, provider traces, and secret-bearing messages are transient
and forbidden outside the normalizer stack frame.
