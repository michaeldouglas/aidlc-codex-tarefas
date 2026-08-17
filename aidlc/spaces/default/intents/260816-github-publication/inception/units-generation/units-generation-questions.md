# Units Generation Questions

**Interaction Mode:** Conversar

## Context reviewed

These questions only confirm the decomposition of the already-approved
Application Design. User Stories was intentionally skipped, so units will trace
directly to `FR-001`–`FR-021` and `NFR-001`–`NFR-011`. The feature remains one
local Codex CLI modular monolith with an external GitHub MCP boundary.

## Questions

### Q1. Which boundary strategy should define the units?

A. Group components into cohesive capability/library boundaries: publication core, Git adapter, Codex MCP bridge, and workflow integration (recommended)
B. Create one unit for every one of the ten design components
C. Put the entire feature in one large unit
X. Other (please specify)

[Answer]: A — 2026-08-17T01:02:00Z — **Mode:** chat

### Q2. What granularity should the decomposition use?

A. Four independently testable units, small enough for focused construction artifacts without fragmenting shared contracts (recommended)
B. Two coarse-grained units: local publication and GitHub integration
C. Ten fine-grained units matching the component map
X. Other (please specify)

[Answer]: A — 2026-08-17T01:02:00Z — **Mode:** chat

### Q3. How should the dependency topology expose parallel work?

A. Keep the pure core independent; allow Git adapter and MCP bridge to depend on it in parallel; make workflow integration depend on all three (recommended)
B. Force a single dependency chain across every unit
C. Declare all units independent and resolve integration later
X. Other (please specify)

[Answer]: A — 2026-08-17T01:02:00Z — **Mode:** chat

### Q4. Which contracts should connect the units?

A. Use the approved provider-neutral TypeScript DTOs, schema-versioned JSON evidence, typed publication directives, and host-provenance MCP receipts (recommended)
B. Share mutable process state between units
C. Communicate only through untyped CLI text
X. Other (please specify)

[Answer]: A — 2026-08-17T01:02:00Z — **Mode:** chat

### Q5. What deployment model should apply?

A. Keep every unit embedded in the existing local Codex CLI modular monolith; GitHub remains an external MCP boundary (recommended)
B. Deploy the publication coordinator as a separate service
C. Package each unit as an independently deployed service
X. Other (please specify)

[Answer]: A — 2026-08-17T01:02:00Z — **Mode:** chat
