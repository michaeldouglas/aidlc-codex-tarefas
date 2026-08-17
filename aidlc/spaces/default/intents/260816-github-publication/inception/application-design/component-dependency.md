# Component Dependencies — Mandatory GitHub Publication

## Dependency principles

The dependency direction follows the ports-and-adapters choice recorded from
`application-design-questions.md`: domain policy is central, side-effect adapters
point inward, and the terminal state machine consumes verified evidence rather
than GitHub responses. This is consistent with `requirements.md`, the brownfield
`architecture.md`, `component-inventory.md`, and applicable team practices.
`stories.md` and standalone `team-practices.md` inputs are absent by approved
stage skips; layered `team.md` and `project.md` rules provide the fallback.

## Dependency graph

```mermaid
flowchart LR
    Human[Human approver] --> Router[C-07 Publication Router]
    Router --> Coordinator[C-02 Publication Coordinator]
    Coordinator --> Domain[C-01 Publication Domain]
    Coordinator --> Git[C-03 Git Publication Adapter]
    Coordinator --> Scanner[C-04 Secret Scanner]
    Coordinator --> Store[C-05 Evidence Store]
    Router --> Bridge[C-06 Codex GitHub MCP Bridge]
    Bridge --> GitHub[GitHub MCP]
    Bridge --> Coordinator
    Coordinator --> Audit[C-09 Publication Audit Contract]
    State[C-08 Terminal Completion Guard] --> Domain
    State -->|read-only local facts| Git
    State --> Store
    Config[C-10 Codex Policy Activation] --> Domain
    Router --> State
```

Text fallback: the human interacts with the router. The router invokes the local
coordinator and the Codex MCP bridge. The coordinator depends on the pure domain,
Git adapter, scanner, evidence store, and audit contract. The MCP bridge talks to
GitHub and returns normalized data to the coordinator. The terminal guard depends
only on the domain and evidence store. Codex configuration supplies the policy.

## Dependency matrix

Legend: `D` direct compile/runtime dependency, `P` protocol/data dependency,
`—` none.

| From / To | C-01 | C-02 | C-03 | C-04 | C-05 | C-06 | C-07 | C-08 | C-09 | C-10 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| C-01 Domain | — | — | — | — | — | — | — | — | — | — |
| C-02 Coordinator | D | — | D | D | D | — | — | — | D | — |
| C-03 Git Adapter | P | — | — | — | — | — | — | — | — | — |
| C-04 Scanner | P | — | — | — | — | — | — | — | — | — |
| C-05 Evidence Store | D | — | — | — | — | — | — | — | — | — |
| C-06 MCP Bridge | D | P | — | — | — | — | — | — | D | — |
| C-07 Router | D | — | — | — | D | — | — | D | D | — |
| C-08 Terminal Guard | D | — | D | — | D | — | — | — | D | P |
| C-09 Audit Contract | — | — | — | — | — | — | — | — | — | — |
| C-10 Activation | P | — | — | — | — | — | — | — | — | — |

There are no circular compile-time or synchronous service dependencies. C-01
owns the neutral directive and receipt DTOs. C-07 emits a DTO and later reads
C-05; C-06 consumes the DTO and the host hook writes through C-02 at a process
boundary; C-02 never calls or imports C-06/C-07. Temporal continuation through a
durable checkpoint is not a callback edge.

## Data flow

```mermaid
flowchart TD
    Policy[Codex policy value] --> Classification[Repository classification]
    RepoReceipt[Host-provenance repository receipt with default SHA] --> Fetch[Fetch default ref and compare SHA]
    Fetch --> Preview
    Classification --> Preview[Preview JSON]
    Workspace[Workspace tree] --> TempIndex[Alternate Git index]
    DefaultTree[Remote default tree] --> TempIndex
    TempIndex --> Delta[Tree delta]
    Delta --> Scan[Secret scan receipt]
    Scan --> Preview
    Preview --> Approval[Human approval bound to digest]
    Approval --> Commit[Local commit receipt]
    Commit --> Push[Remote branch receipt]
    Push --> PR[Normalized PR receipt]
    PR --> Confirm[Independent SHA receipt]
    Confirm --> Verified[Verified evidence JSON]
    Verified --> Guard[Terminal completion guard]
    Guard --> Completed[Atomic workflow completion]
```

Text fallback: policy and repository facts establish applicability. The current
workspace and remote default tree produce an alternate-index delta, which is
scanned and frozen in the preview. Human approval authorizes a commit and push.
MCP PR and independent SHA receipts complete verified evidence, which the terminal
guard consumes before atomic completion.

## Shared resources

| Resource | Writers | Readers | Coordination |
|---|---|---|---|
| Git object database/local feature ref | C-03 only | C-03, C-01 facts | Git ref compare-and-set; no audit lock during push |
| User working tree/current index | User only during publication | C-03 read-only | Snapshot digest detects change; never mutated by C-03 |
| `preview.json` | C-02/C-05 once per digest | C-01, C-02, C-07, C-08 | Canonical JSON + atomic create/replace on new preview |
| `attempt.json` | C-02/C-05 | C-01, C-02, C-07 | Audit lock for checkpoint compare-and-set |
| `verified-evidence.json` | C-02/C-05 after full validation | C-01, C-08 | Immutable for attempt; stale facts invalidate terminal use |
| Audit shard | Existing audit tool only | Runtime/replay/doctor | Registered events under audit lock |
| GitHub remote/PR | Git push through C-03; PR through C-06 | C-03/C-06 | Exact identity; no force, no auto-delete, no auto-merge |

## Coupling and change impact

- Git implementation changes stay behind C-03.
- GitHub MCP schema/tool-name changes stay behind C-06 and its normalized receipt.
- Evidence schema changes are versioned in C-01/C-05 and require migrator or safe
  rejection; state does not parse raw MCP data.
- Additional providers can add bridge/receipt variants later without weakening
  the terminal guard, but are outside this release.
- Other harnesses remain unaffected while C-10 policy is unset.

## Forbidden dependency edges

- C-08 state machine → Git fetch/push/ref mutation or GitHub network adapter;
  its only C-03 edge is the bounded read-only current-facts port.
- C-01 domain → process environment, Git subprocess, MCP, or audit writer.
- C-06 MCP bridge → direct workflow-state mutation.
- C-03 Git adapter → `aidlc-state.md` or intent registry.
- Any component → raw credential persistence or secret-value audit fields.
