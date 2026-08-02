# Unit of Work Definition

## Status and Scope

- **Unit ID**: UOW-01
- **Name**: Task Management Platform
- **Deployment model**: One modular-monolith product release containing a PWA and an internal API
- **Ownership**: One cross-functional team
- **Scope**: All 35 approved MVP stories, FR-001 to FR-038, DR-001 to DR-010 and NFR-001 to NFR-019
- **Implementation status**: Not started; this artifact defines documentation boundaries only

## Unit Responsibility

UOW-01 delivers the complete task-management product: controlled workspace access, projects, tasks, collaboration, unified views, offline work and synchronization, privacy operations, and security observability. It is one deployable Unit of Work because the approved architecture is a cohesive modular monolith. Internal modules retain exclusive business ownership and communicate only through defined public interfaces or post-commit in-process events.

## Capability Modules

### M-01 — Access

**Owns**: Authentication, server sessions, MFA, role and resource authorization policies, and external identity integration.

**Components and services**: C-04, C-14, S-01; delivery support from C-03.

**Primary stories**: US-003 to US-006 and US-028.

**Data ownership**: Credential references, federated identity mappings, sessions, MFA configuration and authentication-attempt controls. Password material is adaptive-hashed; secrets remain outside source code.

**Public boundaries**: Authentication, session, MFA and authorization ports. Access never delegates authorization decisions to the PWA.

### M-02 — Workspace

**Owns**: The single logical workspace, controlled invitations, membership, user lifecycle, roles and user preferences such as interface language.

**Components and services**: C-05, S-02; C-01 presents the associated journeys.

**Primary stories**: US-001, US-002, US-007 and US-008.

**Data ownership**: Users' workspace profile data, memberships, invitation metadata, roles and preferences.

**Public boundaries**: Invitation and user-administration use cases plus membership query ports.

### M-03 — Projects

**Owns**: Project lifecycle, archive state and the fixed Kanban workflow definition.

**Components and services**: C-06, S-03.

**Primary stories**: US-009 to US-012.

**Data ownership**: Projects, archive state and workflow configuration values fixed by the MVP.

**Public boundaries**: Project commands, project queries and project-policy ports. Other modules cannot mutate project records directly.

### M-04 — Tasks

**Owns**: Task and subtask lifecycle, assignment, dates, priority, hierarchy, labels, links, workflow transitions, optional review and reversible trash.

**Components and services**: C-07, S-04.

**Primary stories**: US-013 to US-021.

**Data ownership**: Tasks, task hierarchy, assignments, status, review configuration, labels and external links.

**Public boundaries**: Task commands, task policies and task query-source ports. Project and member information is consumed through public ports without foreign-table access.

### M-05 — Collaboration

**Owns**: Task comments, valid member mentions and active-session collaboration events.

**Components and services**: C-08, S-05.

**Primary stories**: US-026 and US-027.

**Data ownership**: Comments and mention associations.

**Public boundaries**: Comment use cases, mention resolution and collaboration event ports. Task and membership context comes from M-04 and M-02 interfaces.

### M-06 — Queries

**Owns**: Consistent read models for Kanban, list, calendar, text search, filters and deterministic ordering.

**Components and services**: C-09, S-06.

**Primary stories**: US-022 to US-025.

**Data ownership**: No canonical mutable business entity. Any projection or index is derived and rebuildable from module-owned sources.

**Public boundaries**: Kanban, task-list, calendar and search query services. The module reads only through source ports or module-authorized read adapters.

### M-07 — Synchronization

**Owns**: Client operation queue coordination, idempotency receipts, resource versions, causal submission, retry status and conflict preservation.

**Components and services**: C-02, C-10, S-07; C-01 displays local and synchronization state.

**Primary stories**: US-029 to US-033.

**Data ownership**: IndexedDB local projections, preferences and pending operations on the client; operation receipts and resource versions on the server. PostgreSQL remains canonical for business entities.

**Public boundaries**: Client synchronization, operation queue, local schema migration, batch synchronization, operation receipt and resource version ports. Server operations dispatch through the same public use cases used online.

### M-08 — Privacy

**Owns**: Verified LGPD access, correction, export and legally permitted deletion workflows, including retention decisions.

**Components and services**: C-11, S-08.

**Primary stories**: US-034.

**Data ownership**: Privacy request metadata, verification evidence and outcome records. Personal business data remains with its originating module.

**Public boundaries**: Privacy request, personal-data provider and retention-policy ports. Providers return subject-scoped data and do not expose unrestricted repositories.

### M-09 — Observability

**Owns**: Structured logs, correlation, metrics, traces, tamper-resistant audit records, alert routing and operational security signals.

**Components and services**: C-13, S-09.

**Primary stories**: US-035.

**Data ownership**: Audit and operational event records, retention metadata and alert delivery state, separated from ordinary business data.

**Public boundaries**: Structured logger, audit event, metrics, tracing and security alert ports. Functional modules emit structured events without selecting a destination.

## Supporting Technical Areas

| Area | Approved components | Placement and ownership rule |
|---|---|---|
| PWA experience | C-01 | Located in `apps/pwa`; feature UI follows the primary capability module and delegates all local persistence to M-07. |
| Internal REST delivery | C-03 | Located in `apps/api`; controllers and DTOs invoke public use cases and own no business rule. |
| Persistence adapters | C-12 | Located beside the port-owning API module or in an internal adapter package; each table remains owned by one capability module. |
| External identity adapters | C-14 | Located under the Access adapter boundary; Google and Microsoft cannot create sessions or roles directly. |
| Shared contracts | Cross-cutting | Located in reusable packages; contains versioned DTOs and technical primitives, never shared mutable domain ownership. |

## Ownership and Boundary Rules

1. Every approved story has exactly one primary module; collaborators do not share story ownership.
2. Every mutable business record has exactly one owning module.
3. A module cannot read or write another module's tables directly.
4. Cross-module commands use synchronous public application interfaces.
5. Secondary effects use explicit in-process events emitted only after transaction commit.
6. M-06 mediates unified reads and may use module-owned source ports; it cannot mutate source data.
7. M-07 reuses canonical online use cases and cannot bypass M-01 authorization or module policies.
8. M-09 implements observability ports but does not control functional outcomes, except when a mandatory audit failure requires fail-safe handling.
9. Dependency cycles and runtime service location are forbidden.
10. Extraction seams are documented through ports and contracts; no broker, independent data service or distributed transaction is introduced for the MVP.

## Greenfield Code Organization Strategy

The following is the approved future organization strategy. It documents paths only; this Units Generation stage does not create them.

```text
apps/
  pwa/                  React and TypeScript PWA
  api/                  NestJS and TypeScript modular-monolith API
packages/
  contracts/            OpenAPI-derived or shared boundary contracts
  test-support/         Reusable generators and test utilities
  tooling/              Shared lint, type and build configuration
tests/
  integration/          Cross-module and adapter verification
  e2e/                  Complete PWA and API journeys
  property/             Cross-cutting property-based suites when applicable
config/                 Versioned non-secret configuration templates
```

Within `apps/api`, capability code will be grouped by M-01 through M-09 and layered inward according to Clean Architecture. Within `apps/pwa`, features align with the same capabilities while offline state remains behind the M-07 IndexedDB adapter. Concrete path and package names require later Code Generation plan approval.

## Traceability Summary

| Module | Requirement groups | Story count | Personas |
|---|---|---:|---|
| M-01 Access | FR-001 to FR-004, FR-026; SECURITY-06, SECURITY-08, SECURITY-11, SECURITY-12, SECURITY-15 | 5 | P-01, P-02 |
| M-02 Workspace | FR-005, FR-006, FR-037, FR-038; DR-001, DR-006 | 4 | P-01, P-02 |
| M-03 Projects | FR-007 to FR-011; DR-002 | 4 | P-01, P-02 |
| M-04 Tasks | FR-012 to FR-022; DR-003, DR-005, DR-007 | 9 | P-01, P-02 |
| M-05 Collaboration | FR-023 to FR-025; DR-004 | 2 | P-01, P-02 |
| M-06 Queries | FR-027 to FR-030; NFR-006, NFR-008 | 4 | P-01, P-02 |
| M-07 Synchronization | FR-031 to FR-036; DR-010; NFR-009, NFR-011 | 5 | P-01, P-02 |
| M-08 Privacy | DR-009; NFR-013 to NFR-016 | 1 | P-01 as data subject, P-02 as administrator |
| M-09 Observability | SECURITY-02, SECURITY-03, SECURITY-13, SECURITY-14 | 1 | P-02 |

Total primary story ownership: 35 of 35 approved stories.

## Security and Testing Routing

- SECURITY-01 to SECURITY-15 remain mandatory across UOW-01. Their primary module routing is detailed in the dependency artifact; technical configuration is deferred to the approved NFR and Infrastructure stages.
- PBT rules are not directly enforceable at Units Generation according to the extension matrix. PBT-R01 to PBT-R08 are nevertheless routed to M-01, M-03 through M-07 and M-09 for later Functional Design, NFR Requirements, Code Generation and Build and Test.
- Resiliency Baseline remains disabled.

## Readiness Gate

UOW-01 is ready for dependency and story-map documentation. It is not ready for implementation until Units Generation is approved and the required Construction design gates are completed per the execution plan.
