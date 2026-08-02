# Unit of Work Plan

## Status

- **Stage**: INCEPTION — Units Generation, Part 1 (Planning)
- **Project**: Greenfield modular monolith in a monorepo
- **Status**: Definitive artifacts generated and validated; awaiting explicit Units Generation approval
- **Generation Gate**: No definitive unit artifact will be generated before plan approval.
- **Implementation Gate**: No application code, dependency, infrastructure or test implementation is authorized.

## Context Used

- Approved requirements, including FR-001 to FR-038, DR-001 to DR-010 and NFR-001 to NFR-019
- Two approved personas and 35 approved user stories across seven epics
- Approved Application Design with 14 components and nine application services
- Modular monolith, Clean Architecture, versioned REST API, PostgreSQL and IndexedDB
- Security Baseline and Property-Based Testing enabled; Resiliency Baseline disabled

## Proposed Decomposition Principle

The approved architecture indicates one deployable **Unit of Work** for the product, containing explicit business and technical modules. This respects the AI-DLC definition for a monolith while retaining boundaries that support staged construction, ownership and possible future extraction.

The final module grouping, ownership conventions and code organization depend on the answers below. These are planning decisions only; the definitive unit and module list will be produced after approval.

## Validated Decomposition Decisions

| Area | Validated decision | Consistency result |
|---|---|---|
| Unit boundary | One deployable Unit of Work for the complete modular monolith | Consistent with the approved Application Design and AI-DLC monolith definition |
| Story grouping | Business capabilities aligned with approved component boundaries | All 35 stories can receive one primary module without splitting story ownership |
| Data dependencies | Module-owned tables; access only through ports, public interfaces or Query and Read Models | Preserves Clean Architecture, prevents direct cross-module persistence coupling and matches C-09/C-12 |
| Team alignment | One cross-functional team owns the full unit | Avoids artificial delivery boundaries while retaining module-level responsibility |
| Technical evolution | Cohesive MVP with documented extraction seams only | Matches the no-broker modular monolith and avoids unapproved distributed-system complexity |
| Domain granularity | Nine capability modules: Access, Workspace, Projects, Tasks, Collaboration, Queries, Synchronization, Privacy and Observability | Maps directly to C-04 through C-11 and C-13; supporting adapters remain inside their owning boundary |
| Code organization | `apps/pwa`, `apps/api`, reusable `packages`, root `tests` and `config` | Matches the approved monorepo and separates deployable applications from reusable contracts |

### Supporting Technical Areas

The following approved components do not create additional Units of Work or business ownership:

- C-01 and C-02 reside in `apps/pwa`; offline persistence and synchronization client code remain explicit internal boundaries.
- C-03 resides in the API delivery boundary and invokes only public application contracts.
- C-12 supplies persistence adapters to module-owned ports; it does not own business tables or rules.
- C-14 remains an adapter owned by the Access module.
- Shared packages contain contracts and technical primitives only, never shared mutable business ownership.

## Planned Definitive Output

After explicit approval, generation will document:

1. **UOW-01 — Task Management Platform** as the only deployable Unit of Work.
2. Nine internal capability modules with explicit responsibilities and component ownership.
3. Client, REST delivery, persistence and external-identity adapter placement as supporting technical areas.
4. A dependency matrix enforcing module-owned writes, query mediation, synchronous public interfaces and post-commit in-process events.
5. A complete story map in which US-001 to US-035 each have exactly one primary module and may identify secondary collaborators.
6. A traceability chain from stories to modules, components, services, requirements and personas.
7. The approved greenfield monorepo organization without creating any directory or source-code structure.

## Planning Questions

### Question 1 — Story Grouping

Within the single Unit of Work, which principle should primarily group stories into modules and construction slices?

A) Group by business capability aligned with the approved component boundaries, while keeping each story wholly assigned to one primary module

B) Group by the seven user-story epics, even when an epic crosses several approved components

C) Group by technical layer, such as interface, application, domain and persistence

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 2 — Dependencies and Shared Data

How should backend modules share data stored in the single PostgreSQL database?

A) Each module owns its tables and exposes ports or public application interfaces; cross-module reads use the approved Query and Read Models component

B) Modules may read each other's tables directly for queries, but all writes remain with the owning module

C) Each module uses a separate PostgreSQL schema and all cross-schema access occurs through public application interfaces

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 3 — Team Alignment

Which ownership model should the unit artifacts assume for future delivery planning?

A) One cross-functional team owns the complete Unit of Work and collaborates across all modules

B) Stable owners are assigned by business capability, with shared responsibility for integration

C) Ownership is divided by technical specialty, with separate PWA, API and data responsibilities

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 4 — Technical Evolution

How strongly should module boundaries optimize for possible future extraction into independent services?

A) Optimize for the cohesive modular monolith and document extraction seams, without adding distributed-system complexity now

B) Design Identity, Synchronization and Audit as explicit future extraction candidates from the outset

C) Give every business module equal service-extraction readiness, even if this adds contracts and isolation overhead to the MVP

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 5 — Business-Domain Granularity

What granularity should the definitive module map use?

A) Capability modules based on the approved backend components: Access, Workspace, Projects, Tasks, Collaboration, Queries, Synchronization, Privacy and Observability

B) Broader domains: Access and Administration, Work Management, Offline Collaboration, and Governance

C) One module for each of the 14 approved components, including client, delivery and adapter components

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 6 — Greenfield Code Organization

Which monorepo directory strategy should be documented for the single Unit of Work?

A) `apps/pwa`, `apps/api`, reusable `packages`, root-level `tests` and `config`, with domain modules inside the appropriate application or package

B) Root-level `src/client`, `src/server` and `src/shared`, accompanied by `tests` and `config`

C) Top-level directories per business capability, each containing its client, server and tests

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Category Evaluation

| Mandatory category       | Planning treatment                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| Story Grouping           | Question 1 selects affinity and clustering strategy.                                              |
| Dependencies             | Question 2 decides data ownership and inter-module access.                                        |
| Team Alignment           | Question 3 establishes ownership assumptions without assigning individuals.                       |
| Technical Considerations | Question 4 balances MVP cohesion and future deployment independence.                              |
| Business Domain          | Question 5 establishes bounded-context granularity.                                               |
| Code Organization        | Question 6 applies because this is a greenfield monorepo, even though it has one deployable unit. |

## Part 1 — Planning Checklist

- [x] Load approved requirements, personas, stories, workflow plan and Application Design.
- [x] Confirm that Units Generation remains required by the approved execution plan.
- [x] Evaluate all mandatory decomposition-question categories.
- [x] Create and validate this Unit of Work plan with `[Answer]:` tags.
- [x] Collect a valid answer for every planning question.
- [x] Analyze answers for ambiguity, contradiction and missing decomposition criteria.
- [x] Determine that no follow-up questions are required.
- [x] Present the completed plan for explicit approval.
- [x] Record the plan approval response.

## Part 2 — Definitive Generation Checklist

These steps remain blocked until Part 1 is answered and explicitly approved.

- [x] Read the complete approved `unit-of-work-plan.md` and identify the first uncompleted generation step.
- [x] Generate `aidlc-docs/inception/application-design/unit-of-work.md` with unit definitions, module boundaries and responsibilities.
- [x] Document the approved greenfield code-organization strategy in `unit-of-work.md`.
- [x] Generate `aidlc-docs/inception/application-design/unit-of-work-dependency.md` with the dependency matrix and communication rules.
- [x] Generate `aidlc-docs/inception/application-design/unit-of-work-story-map.md` mapping all 35 stories to a primary module and relevant collaborators.
- [x] Verify that every story is assigned exactly once as primary ownership.
- [x] Validate unit and module boundaries against the approved Application Design.
- [x] Validate dependency direction and absence of circular ownership.
- [x] Validate Markdown and any diagrams before file creation; include text alternatives for complex visuals.
- [x] Evaluate SECURITY-01 to SECURITY-15 for applicable unit boundaries and resolve blocking findings.
- [x] Record Property-Based Testing applicability and route PBT-R01 to PBT-R08 to the appropriate future construction units and stages.
- [x] Update each checkbox immediately after completing its step.
- [x] Update `aidlc-docs/aidlc-state.md` and append all actions to `aidlc-docs/audit.md`.
- [x] Present the definitive units for explicit approval before entering Construction.

## Mandatory Artifacts After Plan Approval

- [x] `aidlc-docs/inception/application-design/unit-of-work.md`
- [x] `aidlc-docs/inception/application-design/unit-of-work-dependency.md`
- [x] `aidlc-docs/inception/application-design/unit-of-work-story-map.md`

## Extension Compliance — Planning

| Extension              | Status    | Rationale                                                                                                             |
| ---------------------- | --------- | --------------------------------------------------------------------------------------------------------------------- |
| Security Baseline      | Compliant | The plan preserves component ownership, access boundaries and an explicit SECURITY-01 to SECURITY-15 validation gate. |
| Property-Based Testing | Compliant | The plan requires PBT-R01 to PBT-R08 routing to future units and construction stages.                                 |
| Resiliency Baseline    | Disabled  | The extension remains disabled by the approved Requirements Analysis decision.                                        |

## Approval Rule

All six answers passed completeness, consistency, dependency and traceability validation. Approval of this plan will authorize only the three definitive Units Generation Markdown artifacts; it will not authorize implementation.
