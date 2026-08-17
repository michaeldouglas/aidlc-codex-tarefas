# Services — Mandatory GitHub Publication

## Service model

The existing AI-DLC product is a filesystem-backed CLI modular monolith, not a
distributed service system. The services below are logical application services
inside one local process boundary plus the external GitHub MCP boundary. This
preserves the brownfield `architecture.md` and `component-inventory.md` while
implementing `requirements.md`; no `stories.md`, database, daemon, AWS resource,
or independently scalable deployment is introduced. A standalone
`team-practices.md` is absent because Practices Discovery was skipped; resolved
practices from `team.md` and `project.md` remain in force.

| Service | Type | Responsibility | Lifecycle/scaling |
|---|---|---|---|
| Publication Application Service | Local CLI application service | Drives one checkpoint per invocation | Ephemeral; one active intent; filesystem concurrency lock |
| Git Publication Service | Local infrastructure service | Constructs and pushes exact approved commit | Ephemeral; bounded Git subprocesses |
| GitHub MCP Bridge Service | Codex harness adapter | Repository lookup, PR create/find, SHA readback | External network; 60-second operation timeout; resumable |
| Completion Policy Service | Pure domain service | Decide whether terminal transition is allowed | Stateless and synchronous |
| Evidence Service | Local persistence service | Atomic preview/attempt/verified JSON | Filesystem-backed; per-intent ownership |
| Workflow Routing Service | Existing orchestrator extension | Map evidence checkpoint to next directive | Stateless read plus guarded report dispatch |

## End-to-end orchestration

```mermaid
sequenceDiagram
    actor Human
    participant Engine as Publication Router
    participant Coordinator as Publication Coordinator
    participant Git as Git Adapter
    participant MCP as Codex GitHub MCP Bridge
    participant Hook as Codex MCP PostToolUse Hook
    participant Evidence as Evidence Store
    participant State as Terminal Guard and State

    Human->>Engine: Approve final Build and Test gate
    Engine->>State: Complete final stage without terminal workflow mutation
    Engine->>Coordinator: start attempt
    Coordinator->>Evidence: checkpoint preflight
    Engine->>MCP: inspect repository/default via typed directive
    MCP-->>Hook: host tool event with actual result
    Hook->>Coordinator: normalize and ingest repository receipt
    Engine->>Coordinator: prepare using receipt digest
    Coordinator->>Git: fetch default and require MCP/local SHA equality
    Coordinator->>Git: build alternate index and delta
    Coordinator->>Coordinator: scan added/modified blobs
    Coordinator->>Evidence: write immutable preview and attempt
    Engine-->>Human: Present exact publication preview
    Human->>Engine: Approve snapshot digest
    Engine->>Coordinator: record approval
    Coordinator->>Git: create commit and push feature ref
    Coordinator->>Evidence: checkpoint committed and pushed
    Engine->>MCP: create or find ready PR
    MCP-->>Hook: host PR tool event
    Hook->>Coordinator: normalize and ingest PR receipt
    Engine->>MCP: independently read PR head/commit SHA
    MCP-->>Hook: host SHA tool event
    Hook->>Coordinator: normalize and ingest SHA confirmation
    Coordinator->>Evidence: write verified evidence
    Engine->>State: complete-workflow with evidence
    State->>Git: read-only local facts under lock
    Git-->>State: current workspace/ref/config digest
    State->>State: compare evidence and atomically complete
```

Text fallback: after final-stage approval, the workflow remains Running. The
coordinator starts an attempt and the router asks Codex MCP for repository facts.
The host hook ingests a normalized receipt. Local Git fetches the default ref and
requires exact SHA agreement before preparing/scanning the delta. The human
approves its digest. Git creates and pushes the commit. Separate MCP calls
create/find the PR and read back its head SHA; host hooks ingest each receipt.
The coordinator writes verified evidence. Under the terminal lock, the guard
recomputes local facts without network and only then atomically completes.

## Publication state machine

| Current state | Required evidence | Next action | Failure behavior |
|---|---|---|---|
| `classify` | Policy and current workspace classification | Git: preflight; non-Git: atomically write bound `not-applicable` evidence | Stay Running with safe error |
| `preflight` | Host-provenance GitHub default name/SHA receipt, canonical local remote, fetched SHA equality | Prepare delta | No local commit |
| `prepare` | Base SHA, tree SHA, delta, scan receipt, duration | Persist preview | No user/index mutation |
| `awaiting-approval` | Preview digest | Human approve/reject | Reject → `revision-required` |
| `approved` | Human-turn reference bound to digest | Create commit | Stale digest → new preview |
| `committed` | Local commit SHA | Push exact ref | Retry same commit only |
| `pushed` | Remote branch SHA equals local | Create/find PR | Preserve pushed ref |
| `pr-open` | Matching open ready PR | Independent SHA readback | Preserve PR/ref |
| `sha-confirmed` | Full SHA equality | Build verified evidence | Mismatch blocks |
| `verified` | Schema-valid immutable evidence | Guarded completion | Stale current facts block |
| `failed` | Error and last valid checkpoint | Explicit retry | Never auto-skip |

Every transition is compare-and-set against attempt/checkpoint identity. A later
invocation can safely resume after process exit, network timeout, or compaction.

## Communication contracts

### Local service communication

- Synchronous TypeScript function calls inside the publication CLI.
- Git subprocesses use argument arrays and bounded timeouts.
- Cross-command continuity uses schema-versioned JSON, never process memory.
- Audit writes use registered event names and safe scalar fields.

### Codex-to-MCP communication

- The router emits a typed `mcpRequest` containing owner, repository, branch,
  base, SHA, and idempotency correlation identifiers.
- The conductor selects the installed GitHub MCP capability for repository read,
  PR read/create, or commit/PR-head readback.
- A PostToolUse hook, not conversational prose or a public CLI command, submits
  the actual host event for in-memory normalization by the coordinator.
- The PAT and raw authenticated response remain within the MCP connector boundary.

### Evidence-to-state communication

- The state tool receives no evidence on the command line.
- Under the terminal lock it resolves the active record and reads
  `verified-evidence.json` itself.
- It rechecks schema, intent, MCP host/audit provenance, repository, remote,
  branch, snapshot, commit, PR, and confirmed SHA. It invokes a bounded read-only
  local Git facts reader under the lock to detect workspace/ref/config drift; no
  fetch, push, MCP, GitHub request, or ref/index mutation is allowed there.

## Failure, retry, and idempotency

- Retry keys derive from intent identity, repository identity, persisted feature
  branch, and snapshot digest.
- Preflight canonicalizes the local GitHub remote, fetches the MCP-reported
  default ref, requires exact full-SHA equality, and performs an authenticated
  read check. Write permission is not guessed; actual non-force push is the
  authoritative check and failure preserves checkpoint `committed`.
- Local commit reuse requires exact parent/tree/message identity.
- Remote branch reuse requires exact full SHA and no force update.
- PR reuse requires exact owner/repo/base/head/head-SHA and open ready state.
- A mismatched existing effect is a conflict, never a cue to suffix or overwrite.
- No compensating delete runs automatically after a partial remote effect.
- Timeouts, rate limits, authentication failures, and MCP errors preserve the last
  valid checkpoint and require explicit retry.

## Security and privacy

- GitHub credentials stay in the connector environment and never enter evidence.
- Secret findings contain no matching bytes or context.
- Command output and audit use safe error codes and identifiers.
- Receipt fields are type/range/format validated; URLs must identify the resolved
  GitHub repository and full SHA values must match exactly.
- Evidence files contain no token, authorization header, raw MCP response, file
  body, or secret value.
- The Codex host-issued MCP tool-use id and safe request/response digests are
  correlated in audit and evidence; arbitrary conversational or CLI-provided
  receipt fields are rejected.
- Threat model: the OS account, Codex host, MCP connector, hook registry,
  framework files, and Git executable are trusted. A malicious account holder
  able to rewrite all of them is outside scope; this local workflow provides
  strong operational evidence, not hardware-backed remote attestation.

## User experience contract

The structured preview uses stable headings in this order: Repository, Branches,
Files, Commit Message, Duration, Security Scan, Snapshot Digest, Approval. Error
output always shows Step, Code, What remains safe, Next action, and Checkpoint.
Success output shows remote, feature branch, local/confirmed SHA, PR number/URL,
and elapsed duration. Long file lists remain complete but are grouped by added,
modified, deleted, renamed, and special Git metadata changes for scanability.
