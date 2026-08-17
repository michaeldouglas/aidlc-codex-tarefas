# Units of Work — Mandatory GitHub Publication

## Upstream sources

This decomposition is derived from `components.md`, `component-methods.md`,
`services.md`, `component-dependency.md`, `decisions.md`, and `requirements.md`.
`stories.md` is absent by the approved workflow composition, so requirement IDs
are the authoritative behavioral trace. The four-unit boundary implements the
approved answers in `units-generation-questions.md` without introducing a new
deployment target.

## Unit summary

| Unit | Kind | Components | Deployment model | Complexity |
|---|---|---|---|---|
| `publication-core` | `library` | C-01, C-04, C-05, C-09 | Embedded in the existing Codex CLI | L |
| `git-publication-adapter` | `library` | C-03 | Embedded local Git subprocess adapter | L |
| `codex-github-mcp-bridge` | `library` | C-06 | Embedded Codex harness adapter; GitHub remains external | L |
| `workflow-publication-integration` | `library` | C-02, C-07, C-08, C-10 | Embedded in the existing AI-DLC tools and configuration | XL |

All units are modules of the existing filesystem-backed TypeScript CLI. None is
an independently deployed service, database, daemon, AWS workload, or web UI.

## Unit: publication-core

### Purpose and boundary

Own the provider-neutral publication types, canonical JSON schemas and digests,
state-transition rules, secret-scanning policy, atomic evidence persistence, and
registered audit vocabulary. This unit may use filesystem, path, crypto, and
pure parsing primitives, but it must not execute Git, invoke MCP, read GitHub
credentials, or mutate workflow terminal state.

### Responsibilities and deliverables

- Implement `PublicationPolicy`, preview, attempt, verified/not-applicable
  evidence, receipts, errors, and snapshot-digest inputs from
  `component-methods.md`.
- Own the neutral `McpReceiptSink` port whose `ingestMcpHostEvent` operation is
  implemented by the coordinator and injected into the Codex bridge at the
  composition root; owning the interface does not own checkpoint mutation.
- Implement deterministic secret scanning of added/modified blobs, including
  binary, size, LFS, detector-version, and redaction rules.
- Persist schema-versioned JSON atomically under `<record>/publication/`.
- Register publication audit events and safe allowlisted fields before emitters
  use them.
- Provide pure validation and terminal allow/deny functions used by the other
  units.

### Constraints and acceptance boundary

- Canonicalization and SHA-256 digest rules must be deterministic.
- Secret values, raw MCP bodies, tokens, and authorization headers must never be
  returned, persisted, logged, or printed.
- Unit tests own schema validity, transition matrices, digest mutation,
  not-applicable evidence, scanner fixtures, and redaction behavior.
- Primary trace: FR-001, FR-007–FR-011, FR-015, FR-018–FR-021 and NFR-001–NFR-004,
  NFR-006–NFR-009, NFR-011.

The required non-Git terminal record is not left for Construction to design. It
is the following `CompletionEvidenceRecord` variant from
`component-methods.md`, persisted at
`<record>/publication/verified-evidence.json`:

```ts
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
```

`startPublication` creates this record immediately after a non-Git
classification, emits `PUBLICATION_NOT_APPLICABLE`, and performs no preview,
approval, Git, or MCP operation. Under the terminal lock the guard reclassifies
the workspace and accepts the record only while the intent, normalized root
fingerprint, classification, and canonical completion binding still match.

## Unit: git-publication-adapter

### Purpose and boundary

Own all local Git subprocess interaction behind typed ports from
`publication-core`. It reads repository facts, validates GitHub remotes, fetches
the MCP-reported default ref, constructs an alternate index/tree/commit, and
pushes only the protected feature ref without force. It never mutates the user's
checked-out branch, ordinary index, or working files.

### Responsibilities and deliverables

- Canonicalize HTTPS and SSH GitHub remotes and reject ambiguous/non-GitHub
  identities.
- Fetch the reported default branch with a bounded timeout and require exact
  full-SHA agreement.
- Detect nested repositories, dirty submodules, missing LFS objects, special
  entries, empty deltas, and post-approval workspace changes.
- Build the complete reviewable snapshot over the remote default tree using an
  alternate index and `commit-tree`.
- Create/reuse the exact approved local commit and perform a non-force feature
  branch push with conflict-safe retry semantics.
- Expose a bounded read-only current-facts port for the terminal guard.

### Constraints and acceptance boundary

- No default-branch push, force update, silent path omission, empty commit, or
  mutation of the user's current Git state is permitted.
- Git commands use argument arrays, explicit refs, compare-and-set semantics,
  sanitized errors, and the approved timeout.
- Tests own URL/ref normalization, alternate-index isolation, tree equality,
  conflict/retry behavior, timeout behavior, and no-network-under-lock
  instrumentation for the read-only port.
- Primary trace: FR-002–FR-007, FR-010, FR-012, FR-014, FR-017, FR-019, FR-021 and
  NFR-002, NFR-003, NFR-005–NFR-007, NFR-009–NFR-011.

## Unit: codex-github-mcp-bridge

### Purpose and boundary

Own the Codex-host integration with the already configured GitHub MCP. It maps
typed publication actions to repository/default-branch lookup, ready PR
create/find, and independent PR-head SHA readback. Only actual host-delivered
PostToolUse events may produce normalized receipts. The bridge imports only the
core-owned `McpReceiptSink` port; it never imports C-02 or the workflow unit.

### Responsibilities and deliverables

- Extend the Codex adapter and hook registry to correlate tool-use ID, request
  digest, operation, attempt, and checkpoint, then invoke the injected
  `McpReceiptSink` implementation.
- Normalize only allowlisted GitHub repository, branch, PR, URL, state, and full
  SHA fields; persist provenance and response digest, then discard raw payloads.
- Enforce exact owner/repository/base/head/head-SHA identity and ready-for-review
  PR state.
- Surface actionable authentication, permission, provider, rate-limit, timeout,
  mismatch, and unavailable-MCP errors without credentials.
- Preserve the trusted-local threat boundary documented by ADR-002.

### Constraints and acceptance boundary

- There is no public scalar `record-mcp` injection path and no direct terminal
  state mutation.
- Receipt validation types and the sink interface are core-owned; the C-02
  coordinator implements ingestion/checkpoint persistence inside
  `workflow-publication-integration`. Dependency injection at the workflow
  composition root keeps the compile-time dependency one-way.
- MCP receipt fixtures must prove provenance correlation, idempotent PR reuse,
  full-SHA equality, redaction, and resumability after external failures.
- Primary trace: FR-002, FR-003, FR-013–FR-015, FR-018–FR-020 and NFR-002–NFR-004,
  NFR-006–NFR-010.

## Unit: workflow-publication-integration

### Purpose and boundary

Own the application coordinator, typed `publish-workflow` routing, policy
activation, preview/success/failure interaction, and the shared terminal guard.
It sequences side effects through ports and durable checkpoints but never
performs raw Git or MCP operations itself.

### Responsibilities and deliverables

- Implement the resumable publication CLI and one-checkpoint-per-invocation
  coordinator.
- Extend `next`/`report` with the typed publication directive and exact action
  settlement rules.
- Route repository inspection, preparation, immutable approval, local publish,
  PR creation/readback, verification, and guarded completion.
- Protect canonical approval, `finalize`, generic `set Status=Completed`, and the
  shared internal terminal mutation with the same fail-closed evidence check.
- Rehash current local facts under the terminal lock while keeping fetch, push,
  MCP, and all remote work outside it.
- Activate `AIDLC_COMPLETION_PUBLICATION=github-pr` only in the Codex project
  configuration and retain explicit non-Git completion evidence.
- Print the verified remote, feature branch, commit SHA, GitHub-confirmed SHA,
  PR URL/number, and elapsed duration.

### Constraints and acceptance boundary

- Final-stage approval completes the stage but leaves the workflow Running until
  verified or not-applicable evidence authorizes the atomic terminal transition.
- Every failure preserves the last valid checkpoint and emits a safe next action;
  retries may reuse only an exact identity match.
- Integration tests own the terminal-path matrix, directive/checkpoint matrix,
  stale-snapshot race, external-failure resume, output/evidence equality, Codex
  policy matrix, and zero unpublished terminal transitions.
- Primary trace: FR-001–FR-004, FR-008–FR-020 and NFR-001–NFR-010.

## Cross-unit completion contract

The feature is complete only when all four units conform to the schemas and
boundaries in `component-methods.md`, all FR/NFR mappings below are tested, the
existing suites remain green, and scoped line coverage for new/modified
publication modules is at least 80%. The Build and Test stage remains the owner
of the aggregate test evidence used before opening the Pull Request.
