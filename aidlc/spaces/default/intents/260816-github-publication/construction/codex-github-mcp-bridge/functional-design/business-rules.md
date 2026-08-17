# Business Rules — codex-github-mcp-bridge

## Upstream traceability

These rules refine the MCP unit in `unit-of-work.md` and
`unit-of-work-story-map.md`, preserving `requirements.md`, `components.md`,
`component-methods.md`, and `services.md` as the authoritative cross-unit
contracts.

## Host provenance rules

| Rule | Invariant | Failure |
|---|---|---|
| MCP-001 | Only actual Codex `PostToolUse` events for allowlisted `mcp__github__*` tools are accepted | `github_mcp_unavailable` |
| MCP-002 | Server, tool, tool-use ID, request digest, attempt, checkpoint, operation, and expected substep all match one pending action | Provenance mismatch |
| MCP-003 | A tool-use ID is consumed at most once; an exact replay is idempotent and a changed replay conflicts | Receipt conflict |
| MCP-004 | Raw input/output is transient; persisted fields are normalized allowlisted scalars and digests only | Confidentiality failure |
| MCP-005 | The sink is the injected core-owned port; C-06 never imports C-02 or writes workflow state | Boundary violation |
| MCP-005A | The shared sink signature is `ingest({request, outcome}): Promise<Result<PublicationAttempt>>`; only C-02 implements pending-request/checkpoint persistence | Boundary violation |
| MCP-005B | Intermediate events return `kind: progress` with current/next requests, partial digest, and provenance; C-02 persists continuation without advancing the publication checkpoint | Invalid substep advancement |
| MCP-005C | Only `kind: receipt` may attach a final receipt, clear the pending request, and advance the publication checkpoint | Invalid checkpoint advancement |

Trace: FR-003, FR-013–FR-015, FR-019, NFR-003, NFR-004, NFR-009.

## Repository rules

| Rule | Invariant | Failure |
|---|---|---|
| MCP-006 | `get_me` proves authenticated connector access before repository lookup | Authentication failure |
| MCP-007 | Exact `repo:<owner>/<repo>` search returns one case-sensitive identity and canonical GitHub URL | Missing/ambiguous repository |
| MCP-008 | Default branch comes from full repository metadata, not local inference | Receipt invalid |
| MCP-009 | Full default SHA comes from a later `get_commit` event for that exact branch | Receipt invalid |
| MCP-010 | Composite provenance digest covers all ordered safe substeps; each event has a registered audit row | Audit/evidence incomplete |
| MCP-010A | Success normalizes only `content[0].text` JSON from a single text block; alternate/raw extraction paths are rejected | Provider schema failure |

Trace: FR-002, FR-003, FR-014, NFR-004, NFR-010.

## Pull-request rules

| Rule | Invariant | Failure |
|---|---|---|
| MCP-011 | Search for the repository PR template before creation; absence is allowed, malformed/auth failure is not | Template lookup failure |
| MCP-012 | Reuse requires exactly one open, non-draft PR with exact owner/repo/base/head/head-SHA | `publication_pr_conflict` |
| MCP-013 | Creation uses `draft: false` and the exact base/head; no auto-merge or branch deletion follows | Mutation denied |
| MCP-014 | A final `pull_request_read(get)` validates create/search results before the receipt is accepted | Receipt invalid |
| MCP-015 | Existing mismatched or ambiguous effects are conflicts, never suffix/overwrite cues | Conflict |
| MCP-015A | PR title/summary/tests/snapshot/duration come only from persisted `GitHubMcpRequest.pullRequestContent`; template lookup may structure but not invent them | Request incomplete |

Trace: FR-013, FR-018–FR-020, NFR-002, NFR-007, NFR-010.

## SHA confirmation rules

| Rule | Invariant | Failure |
|---|---|---|
| MCP-016 | SHA confirmation uses a separate pending request and host event after PR receipt acceptance | Independence failure |
| MCP-017 | Local commit SHA, pushed SHA, prior PR head SHA, and new GitHub readback SHA are identical full 40-hex values | `publication_sha_mismatch` |
| MCP-018 | A create response or earlier PR read cannot satisfy independent confirmation | Evidence invalid |
| MCP-019 | Confirmed owner/repo/PR/base/head remain exact and PR remains open/non-draft | Evidence stale |

Trace: FR-014, FR-015, FR-019, FR-020, NFR-001–NFR-004.

## Scratch and resilience rules

- Safe scratch lives only at `<record>/.aidlc-publication-mcp-pending.json`, uses
  canonical JSON plus atomic revision compare-and-write under the audit lock, and
  is excluded from Git. The first event initializes revision 0 from
  `PublicationAttempt.pendingMcpRequest`.
- Scratch identity includes schema, attempt, checkpoint, operation, substep, and
  ordered request digests; identity drift conflicts.
- Every external call is bounded before invocation by Codex
  `[mcp_servers.github] tool_timeout_sec = 60`; request timeout must match the
  enabled server configuration reported by `codex mcp get github --json`.
- Timeout/rate-limit/auth/provider failures preserve the last accepted substep
  and show code, step, retryability, safe message, checkpoint, and next action.
- No retry performs compensating deletion or mutation.
- No evidence/audit/scratch field contains PAT, authorization header, raw body,
  PR template body, file content, or secret-bearing provider error.

Trace: FR-018, FR-019, NFR-002–NFR-004, NFR-007, NFR-010.

## Verification rules

- Fixtures cover every allowed tool/substep plus wrong server, wrong tool, stale
  checkpoint, reused tool ID, changed replay, malformed response, and timeout.
- Repository tests cover exact, missing, ambiguous, case mismatch, default branch
  extraction, and full-SHA readback.
- PR tests cover template found/absent, exact reuse, mismatch, ambiguity, create,
  final read, draft/closed rejection, and no unintended mutation.
- SHA tests prove a genuinely later event and equality across all four SHA facts.
- Cross-channel tests assert raw secret/token/template contents never enter
  scratch, evidence, audit, stdout, or stderr.
