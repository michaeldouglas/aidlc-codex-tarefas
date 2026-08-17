# Units Generation Memory

## Interpretations

- 2026-08-17T00:55:00Z — User Stories is absent by approved scope; map requirements directly to units and do not invent story identifiers.
- 2026-08-17T01:10:00Z — The MCP PostToolUse callback uses dependency inversion: publication-core owns the neutral sink interface, C-02 implements it, and the workflow composition root injects it into C-06; checkpoint mutation remains with C-02.

## Deviations

- 2026-08-17T00:55:00Z — None.

## Tradeoffs

- 2026-08-17T00:55:00Z — A four-unit decomposition balances focused ownership with minimal workflow overhead; component-per-unit would fragment tightly related contracts, while one large unit would hide the side-effect boundaries.
- 2026-08-17T01:10:00Z — Kept C-02 and C-06 in separate units while eliminating the apparent cycle through a core-owned port; merging them would reduce parallelism and obscure the approved adapter boundary.

## Open questions

- 2026-08-17T01:02:00Z — None; the user confirmed option A for all five decomposition decisions in chat mode.
