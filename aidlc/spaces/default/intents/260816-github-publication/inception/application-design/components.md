# Components — Mandatory GitHub Publication

## Design context

This design implements the approved `requirements.md` within the brownfield
modular CLI described by `architecture.md` and `component-inventory.md`.
`stories.md` is absent by design because User Stories was skipped; behavior is
therefore traced directly to FR/NFR identifiers. Applicable team practices from
`team.md` and `project.md` require feature branches, immutable review, elapsed
time, GitHub MCP, and remote SHA confirmation.

No AWS component is introduced. The design-agent contribution is limited to the
Codex structured-question/terminal experience: preview, approval, progress,
failure, retry, and success states must be scannable and must never reveal secret
values.

## Component map

| ID | Component | Primary responsibility | Owns | Proposed implementation surface |
|---|---|---|---|---|
| C-01 | Publication Domain | Provider-neutral policy, state model, digests, invariants, evidence validation | Types and pure validation rules | `.codex/tools/aidlc-publication-lib.ts` |
| C-02 | Publication Coordinator | CLI application service for prepare, approve, local publish, MCP receipt recording, verify, status | Publication command sequencing | `.codex/tools/aidlc-publication.ts` |
| C-03 | Git Publication Adapter | Read repository state, build isolated index/tree/commit, push safely, resolve refs | Local Git subprocess boundary | `.codex/tools/aidlc-git-publication.ts` |
| C-04 | Secret Scanner | Scan added/modified delta blobs with versioned rules and fail-closed limits | Scanner rules and findings | `.codex/tools/aidlc-secret-scan.ts` |
| C-05 | Publication Evidence Store | Atomic, schema-versioned preview, attempt, and verified evidence | `<record>/publication/*.json` | Functions in publication domain/coordinator |
| C-06 | Codex GitHub MCP Bridge | Invoke configured GitHub MCP and capture normalized, host-provenance receipts | Harness-side MCP interaction | `.agents/skills/aidlc/SKILL.md`, `.codex/hooks.json`, and `.codex/hooks/aidlc-codex-adapter.ts` |
| C-07 | Publication Router | Emit and settle typed `publish-workflow` directives after the final stage | Routing/checkpoint mapping | `.codex/tools/aidlc-orchestrate.ts` |
| C-08 | Terminal Completion Guard | Reject every terminal writer without valid evidence or non-Git exemption | Terminal invariant | `.codex/tools/aidlc-state.ts` using C-01 |
| C-09 | Publication Audit Contract | Register publication lifecycle events and safe fields | Event taxonomy | `.codex/knowledge/aidlc-shared/audit-format.md` plus existing audit tool |
| C-10 | Codex Policy Activation | Enable GitHub-PR completion only for configured Codex sessions | Provider-neutral policy value | `.codex/config.toml` shell environment |

## Component responsibilities and boundaries

### C-01 — Publication Domain

Owns `PublicationPolicy`, `PublicationAttempt`, `PublicationPreview`,
`GitHubReceipt`, `VerifiedPublicationEvidence`, snapshot-digest calculation, legal
state transitions, evidence freshness, and the terminal allow/deny decision.
It depends only on filesystem/path/crypto primitives and domain types. It must not
spawn Git, invoke MCP, read credentials, append audit rows, or mutate workflow
state. This purity makes every invariant deterministic and unit-testable.

### C-02 — Publication Coordinator

Provides the single publication CLI. It resolves the active record, delegates
repository work to C-03, scanning to C-04, validation to C-01, persistence to
C-05, and audit emission to the existing registered audit CLI. It is the only
component allowed to advance publication checkpoints. It never writes
`Status: Completed`.

### C-03 — Git Publication Adapter

Encapsulates all Git subprocess calls. It reads the GitHub default remote ref,
canonicalizes HTTPS/SSH remote URLs, fetches the MCP-reported default branch into
a temporary ref, requires the fetched full SHA to equal GitHub's reported SHA,
creates an alternate temporary index seeded from that tree, stages the current
workspace snapshot into the alternate index, writes the tree, creates one commit
with the approved message, updates only the derived local feature ref, and pushes
without force. The user's checked-out branch, normal index, staged changes, and
working files are never changed.

It rejects dirty submodules, untracked nested repositories, unavailable LFS
objects, ambiguous remotes, default-branch pushes, force updates, non-fast-forward
conflicts, and any post-approval snapshot change.

Preflight verifies canonical owner/repository equality across the local remote and
MCP receipt, fetches the default ref with a 60-second default timeout, requires
its full SHA to equal `defaultBranchSha`, and checks authenticated read transport.
Write authorization is not inferred; the actual non-force push is authoritative,
and an authorization failure preserves the already-created commit checkpoint.

### C-04 — Secret Scanner

Consumes the exact added/modified blob set between the remote default tree and
the prepared feature tree. It records scanner version and the 10 MiB default
limit, reports only path/rule/error identifiers, and blocks on detections,
unscannable binary/oversized content, unavailable LFS objects, or scanner failure.
Deleted and unchanged default-tree blobs are outside its scan universe.

### C-05 — Publication Evidence Store

Owns three atomic JSON documents:

- `preview.json` — immutable human-review snapshot and digest.
- `attempt.json` — resumable checkpoint state and normalized local/MCP receipts.
- `verified-evidence.json` — immutable terminal proof consumed by C-08; its
  discriminated union is either GitHub `status: verified` or explicit non-Git
  `status: not-applicable` with intent/root binding.

Writes use the existing atomic-file primitive. Mutable attempt writes occur under
the workspace audit lock only for local validation/persistence; no Git push or
MCP call occurs while the lock is held.

### C-06 — Codex GitHub MCP Bridge

Handles only directive actions that require GitHub. It invokes the existing MCP
for repository/default-branch lookup, PR create/find, and independent PR-head/SHA
readback. A Codex PostToolUse MCP hook receives the actual host-issued tool event,
matches its tool-use id and request digest to the pending publication action,
normalizes allowlisted fields in memory, persists safe provenance plus response
digest, and discards the raw response. There is no public `record-mcp` command.
The bridge never persists the PAT, authorization headers, raw response bodies, or
secret-bearing errors. This is a trusted harness adapter, not business policy.

### C-07 — Publication Router

Extends the orchestration union with `kind: "publish-workflow"` and typed actions,
starting with `inspect-repository` before local preparation. When all in-scope
stages are completed but terminal evidence is absent, `next` emits the action
matching `attempt.json`. The router reads neutral DTOs/evidence from C-01/C-05; it
does not import the MCP bridge or coordinator. `report` accepts only the result
valid for that action and never skips checkpoints. Failed actions remain
re-emittable and resumable.

### C-08 — Terminal Completion Guard

Is called by the shared internal terminal mutation and protects the three
externally reachable paths: canonical final approval, `finalize`, and generic
`set Status=Completed`. It reads the configured policy, classifies Git/non-Git,
and validates C-05 evidence against current repository/intent identity. Under the
terminal lock it may call only C-03's bounded read-only local-facts method to hash
the current workspace and read local refs/config; fetch, push, MCP, GitHub, and Git
mutation are forbidden. This closes the stale-evidence race while keeping every
remote operation outside the lock. It is fail-closed when policy is active.
`handleSet` cannot directly write the protected terminal field.

### C-09 — Publication Audit Contract

Registers lifecycle events before emitters use them. Fields are identifiers,
digests, refs, URLs, checkpoint/error codes, and timestamps only. File content,
tokens, raw GitHub payloads, and detected secret values are forbidden.

Required registered events are `PUBLICATION_STARTED`,
`PUBLICATION_NOT_APPLICABLE`,
`PUBLICATION_MCP_RECEIPT_RECORDED`, `PUBLICATION_PREVIEW_READY`,
`PUBLICATION_APPROVED`, `PUBLICATION_CHECKPOINT_REACHED`,
`PUBLICATION_FAILED`, and `PUBLICATION_VERIFIED`. The MCP receipt event includes
host tool-use id, request/response digests, attempt/checkpoint, operation, and safe
GitHub identity fields so terminal validation can correlate evidence with an
actual Codex host tool event.

### C-10 — Codex Policy Activation

Adds `AIDLC_COMPLETION_PUBLICATION=github-pr` to
`.codex/config.toml` under `[shell_environment_policy.set]`. The core recognizes
`off`/unset and `github-pr`; unknown values fail closed at terminal evaluation.
Other harnesses remain unchanged unless they explicitly opt in.

## Public interaction states

| State | User-visible content | Allowed action |
|---|---|---|
| Preparing | Current publication step, no credentials | Wait for deterministic preparation result |
| Awaiting approval | Remote, base, branch, all paths, message, frozen duration, digest | Approve exact snapshot or request revision |
| Publishing locally | Commit/push checkpoint and safe identifiers | Wait; on failure use explicit retry |
| Creating PR | Repository, branch, base, SHA | MCP create/find only |
| Confirming SHA | Local SHA and remote lookup target | MCP readback only |
| Failed | `code`, `step`, `retryable`, `nextAction`, `checkpointId` | Retry or resolve the named conflict |
| Verified | Remote, branch, exact SHA, PR number/URL, duration | Permit terminal transition |

## Ownership rules

- C-01 owns truth; C-02 owns sequencing; C-03/C-06 own side-effect adapters.
- C-05 owns durable publication data; C-09 owns audit vocabulary.
- C-07 routes but does not validate evidence; C-08 validates but does not publish.
- No component other than the existing state machine owns workflow terminal state.
- C-01 owns all neutral directive/receipt DTOs; C-02, C-06, and C-07 do not own
  one another and communicate only through those DTOs plus C-05 checkpoints.
- No AWS service, database, background daemon, or graphical UI is required.

## Trust boundary

The trusted computing base is the local OS account, Codex host, configured GitHub
MCP connector, framework code, hook registry, and Git executable. The feature
prevents accidental/stale evidence, agent routing mistakes, and the known terminal
bypasses. A malicious user with permission to replace framework code, hooks,
audit shards, evidence, and Git objects is outside scope; local JSON cannot offer
cryptographic proof against that same account. Within the supported boundary,
only host-delivered MCP PostToolUse events can create remote receipts, and the
terminal guard correlates their safe audit provenance.
