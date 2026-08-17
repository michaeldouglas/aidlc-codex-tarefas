# Requirement-to-Unit Map — Mandatory GitHub Publication

## Upstream sources and story fallback

This map is grounded in `components.md`, `component-methods.md`, `services.md`,
`component-dependency.md`, `decisions.md`, and `requirements.md`. The User Stories
stage was intentionally skipped, so no `stories.md` or invented story IDs exist.
Functional and non-functional requirement IDs serve as the authoritative
implementation slices for Construction.

## Functional requirement coverage

| Requirement | Implementing unit(s) | Cross-unit concern |
|---|---|---|
| FR-001 | `publication-core`, `workflow-publication-integration` | Git/non-Git classification and bound evidence |
| FR-002 | `git-publication-adapter`, `codex-github-mcp-bridge`, `workflow-publication-integration` | Exact repository identity across local and remote facts |
| FR-003 | `git-publication-adapter`, `codex-github-mcp-bridge`, `workflow-publication-integration` | Prerequisites block before local mutation |
| FR-004 | `publication-core`, `git-publication-adapter`, `workflow-publication-integration` | Protected feature branch derivation and persistence |
| FR-005 | `git-publication-adapter` | Complete workspace snapshot over remote default tree |
| FR-006 | `git-publication-adapter`, `workflow-publication-integration` | Explicit `.gitignore` delta in preview |
| FR-007 | `publication-core`, `git-publication-adapter` | Exact blob universe and fail-closed scan |
| FR-008 | `publication-core`, `workflow-publication-integration` | Complete stable preview fields |
| FR-009 | `publication-core`, `workflow-publication-integration` | Human approval bound to immutable digest |
| FR-010 | `publication-core`, `git-publication-adapter`, `workflow-publication-integration` | Descriptive timed commit from frozen preview |
| FR-011 | `publication-core`, `workflow-publication-integration` | Machine-verifiable elapsed duration |
| FR-012 | `git-publication-adapter`, `workflow-publication-integration` | Non-force feature-ref push only |
| FR-013 | `codex-github-mcp-bridge`, `workflow-publication-integration` | Green Build/Test evidence and ready PR |
| FR-014 | `git-publication-adapter`, `codex-github-mcp-bridge`, `workflow-publication-integration` | Exact local, remote, and PR-head SHA equality |
| FR-015 | `publication-core`, `codex-github-mcp-bridge`, `workflow-publication-integration` | Complete provenance-bound terminal evidence |
| FR-016 | `publication-core`, `workflow-publication-integration` | One terminal invariant across every completion writer |
| FR-017 | `git-publication-adapter`, `workflow-publication-integration` | Remote effects outside terminal lock |
| FR-018 | `publication-core`, `codex-github-mcp-bridge`, `workflow-publication-integration` | Durable failures, checkpoints, and resume |
| FR-019 | All four units | Exact-match idempotency and conflict-safe retries |
| FR-020 | `publication-core`, `codex-github-mcp-bridge`, `workflow-publication-integration` | Output equals persisted verified evidence |
| FR-021 | `publication-core`, `git-publication-adapter`, `workflow-publication-integration` | Empty delta cannot create a commit or PR |

## Non-functional requirement coverage

| Requirement | Implementing unit(s) | Verification focus |
|---|---|---|
| NFR-001 | `publication-core`, `workflow-publication-integration` | Zero unpublished terminal transitions |
| NFR-002 | All four units | Multi-replay cardinality and exact reuse |
| NFR-003 | All four units | No secret value across output, evidence, audit, or errors |
| NFR-004 | `publication-core`, `codex-github-mcp-bridge`, `workflow-publication-integration` | Complete causal evidence/audit chain |
| NFR-005 | `git-publication-adapter`, `workflow-publication-integration` | Lock instrumentation and stale-facts race |
| NFR-006 | All four units | Existing suites green and at least 80% scoped line coverage |
| NFR-007 | All four units | Actionable, typed, redacted failure output |
| NFR-008 | `publication-core`, `codex-github-mcp-bridge`, `workflow-publication-integration` | Codex-only policy and non-Git compatibility |
| NFR-009 | All four units | Enforced ports/adapters dependency direction |
| NFR-010 | `git-publication-adapter`, `codex-github-mcp-bridge`, `workflow-publication-integration` | Bounded external operations and preserved checkpoints |
| NFR-011 | `publication-core`, `git-publication-adapter` | Deterministic scanner version, limits, LFS, and replay |

## Within-unit behavioral slices

These are cohesion groupings inside each unit, not an economic order between
units or a cross-unit critical path.

### publication-core

1. Canonical DTOs, schemas, validation, and digest fixtures.
2. Publication transition/idempotency policy, safe error contract, and neutral
   `McpReceiptSink` port.
3. Secret scanner and exact-delta fixtures.
4. Atomic evidence store, exact `NotApplicableEvidence` lifecycle, and
   registered audit vocabulary.

### git-publication-adapter

1. Repository/remote/ref normalization and bounded read facts.
2. Alternate-index snapshot and exact delta extraction.
3. Commit-tree creation, local ref compare-and-set, and safe push/reuse.
4. Conflict, special-entry, timeout, and index-isolation fixtures.

### codex-github-mcp-bridge

1. Typed MCP request mapping, pending-action correlation, and injected
   core-owned receipt sink.
2. PostToolUse provenance capture and safe response normalization.
3. Repository, ready-PR, and independent SHA receipt validation.
4. Timeout/auth/rate-limit/mismatch retry fixtures.

### workflow-publication-integration

1. Coordinator checkpoint commands and user-visible preview/failure/success DTOs.
2. Typed router actions and report settlement.
3. Shared terminal guard across approve/finalize/set/internal paths.
4. Codex policy activation, non-Git evidence, and end-to-end state matrices.

## Coverage verification

- Every FR-001–FR-021 requirement is assigned to at least one unit.
- Every NFR-001–NFR-011 requirement is assigned to at least one unit.
- Every unit owns functional requirements, non-functional verification, and a
  focused test boundary.
- Cross-cutting requirements identify all participating units rather than hiding
  integration ownership in a single catch-all unit.
- No story remains unassigned because no user-story artifact exists in this
  approved scope; direct requirement traceability is complete.
