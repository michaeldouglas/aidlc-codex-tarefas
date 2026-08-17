# Unit Dependency Topology — Mandatory GitHub Publication

## Upstream sources

The topology mirrors `components.md`, `component-methods.md`, `services.md`,
`component-dependency.md`, `decisions.md`, and `requirements.md`. It preserves
ADR-001's inward dependency direction and ADR-003's durable checkpoint protocol.
`stories.md` is absent by approved scope and does not alter the topology.

## Machine-readable dependency DAG

```yaml
units:
  - name: publication-core
    kind: library
    depends_on: []
  - name: git-publication-adapter
    kind: library
    depends_on: [publication-core]
  - name: codex-github-mcp-bridge
    kind: library
    depends_on: [publication-core]
  - name: workflow-publication-integration
    kind: library
    depends_on: [publication-core, git-publication-adapter, codex-github-mcp-bridge]
```

Each unit is declared exactly once, every dependency names a declared unit, and
the graph is acyclic. This artifact describes permitted topology only; it does
not select an economic implementation order or critical path.

## Dependency graph

```mermaid
flowchart LR
    Core[publication-core]
    Git[git-publication-adapter]
    MCP[codex-github-mcp-bridge]
    Integration[workflow-publication-integration]

    Git --> Core
    MCP --> Core
    Integration --> Core
    Integration --> Git
    Integration --> MCP
```

Text fallback: `publication-core` has no unit dependency. Both adapters depend on
its neutral contracts and have no dependency on one another.
`workflow-publication-integration` consumes the core and both adapter ports.

## Integration contracts

| Consumer | Provider | Contract | Integration point |
|---|---|---|---|
| `git-publication-adapter` | `publication-core` | Git facts, snapshot, commit, push, and error DTOs | Typed TypeScript functions; no state-file access |
| `codex-github-mcp-bridge` | `publication-core` | MCP request/receipt/provenance DTOs, safe error schema, and `McpReceiptSink` port | Typed directive plus actual Codex PostToolUse hook event |
| `workflow-publication-integration` | `publication-core` | Preview/attempt/evidence schemas, digest and terminal policy | Atomic JSON under `<record>/publication/` plus pure validators |
| `workflow-publication-integration` | `git-publication-adapter` | Preflight, prepare, commit, push, and read-only current facts | Bounded local subprocess adapter port |
| `workflow-publication-integration` | `codex-github-mcp-bridge` | Repository, PR, and SHA-confirmation host adapter | Composition root injects C-02's `McpReceiptSink` implementation into C-06 |

The coordinator owns sequencing but receives all side effects through these
contracts. The state layer has no dependency on MCP and may use only the Git
adapter's bounded read-only current-facts operation while holding the terminal
lock.

There is no hidden reverse unit edge. C-06 calls `ingestMcpHostEvent` through
the `McpReceiptSink` interface owned by `publication-core`, not by importing
C-02. C-02 implements the interface and remains the sole checkpoint/evidence
writer. The composition root belongs to `workflow-publication-integration`,
which already depends on both the core and bridge units. Thus the runtime
callback is dependency inversion over a core-owned port, not a cyclic unit
dependency or a transfer of persistence ownership into the core.

## Parallel development opportunities

Once the shared `publication-core` contracts are stable, the
`git-publication-adapter` and `codex-github-mcp-bridge` form an independent set:
neither imports, calls, persists through, or otherwise depends on the other.
Their contract tests can use core-owned fixtures and fakes. The integration unit
joins both adapters through ports after their public contracts exist.

This describes concurrency allowed by the DAG, not a recommended delivery or
build sequence. Economic sequencing is intentionally not selected here.

## Cycle and coupling guardrails

- `publication-core` must not import Git, MCP, orchestrator, state, or audit
  emitters.
- The two adapters must not import each other or mutate workflow state.
- `codex-github-mcp-bridge` must not import C-02; it receives only the
  core-owned `McpReceiptSink` at composition time.
- `workflow-publication-integration` must not parse raw MCP payloads or execute
  raw Git commands.
- Durable checkpoints replace callback cycles between router, bridge, and
  coordinator.
- No unit may persist credentials, secret values, raw authenticated responses,
  or file contents in audit events.
