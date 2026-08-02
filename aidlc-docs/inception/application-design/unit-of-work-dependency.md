# Unit of Work Dependencies

## Scope

This artifact defines dependencies inside **UOW-01 — Task Management Platform**. There is no inter-unit network dependency because UOW-01 is the only deployable Unit of Work. The relationships below are compile-time or in-process boundaries inside the modular monolith, plus the PWA-to-API REST boundary.

## Dependency Principles

1. Dependencies point toward a public application interface or port, never module internals.
2. PostgreSQL is shared infrastructure, not shared ownership: one module owns every mutable table.
3. Direct cross-module table access is forbidden, including read-only shortcuts.
4. M-06 Queries obtains data through module source ports and produces derived, rebuildable read models.
5. M-07 Synchronization invokes the same public use cases as online traffic.
6. M-09 Observability implements cross-cutting ports; callers emit structured events without knowing destinations.
7. In-process domain events carry secondary effects only and are published after commit.
8. The composition root performs dependency wiring; dynamic service location is forbidden.

## Module Dependency Matrix

`S` means synchronous public-interface call, `R` means authorized read-source port, `E` means post-commit in-process event, and `A` means adapter or cross-cutting port dependency. A dash means no direct dependency.

| Source | M-01 Access | M-02 Workspace | M-03 Projects | M-04 Tasks | M-05 Collaboration | M-06 Queries | M-07 Sync | M-08 Privacy | M-09 Observability |
|---|---|---|---|---|---|---|---|---|---|
| M-01 Access | — | — | — | — | — | — | — | — | E/A |
| M-02 Workspace | S | — | — | — | — | — | — | — | E/A |
| M-03 Projects | S | — | — | — | — | — | — | — | E/A |
| M-04 Tasks | S | S | S | — | — | — | — | — | E/A |
| M-05 Collaboration | S | S | — | S | — | — | — | — | E/A |
| M-06 Queries | S | R | R | R | R | — | — | — | A |
| M-07 Sync | S | — | S | S | S | — | — | — | E/A |
| M-08 Privacy | S | R | R | R | R | — | — | — | E/A |
| M-09 Observability | — | — | — | — | — | — | — | — | — |

## Dependency Register

| ID | Source | Target | Type | Contract purpose | Failure rule |
|---|---|---|---|---|---|
| D-01 | M-02 | M-01 | S | Administrator authorization and affected-session invalidation | Deny the administration operation on unavailable or negative authorization |
| D-02 | M-03 | M-01 | S | Project command authorization | Deny by default and disclose no project details |
| D-03 | M-04 | M-01 | S | Task resource and action authorization | Deny by default for every task identifier |
| D-04 | M-04 | M-02 | S | Active assignee and membership validation | Reject invalid or inactive assignees without direct user-table access |
| D-05 | M-04 | M-03 | S | Active project and workflow policy | Reject task mutation when project context is invalid or archived |
| D-06 | M-05 | M-01 | S | Comment and mention authorization | Deny the operation when access cannot be proven |
| D-07 | M-05 | M-02 | S | Active member mention resolution | Do not create a mention for an unknown or inactive member |
| D-08 | M-05 | M-04 | S | Accessible task context | Do not create a comment without a valid accessible task |
| D-09 | M-06 | M-01 | S | Authorized query scope | Return no protected projection when scope validation fails |
| D-10 | M-06 | M-02 to M-05 | R | Source data for consistent Kanban, list, calendar and search views | Return safe typed query errors; never fall back to direct tables |
| D-11 | M-07 | M-01 | S | Session and per-operation authorization | Reject each unauthorized operation independently |
| D-12 | M-07 | M-03 to M-05 | S | Canonical command dispatch using online use cases | Preserve retryable operation or conflict evidence on failure |
| D-13 | M-08 | M-01 | S | Verified requester identity and administrator authorization | Disclose or mutate no personal data when verification fails |
| D-14 | M-08 | M-02 to M-05 | R | Subject-scoped personal-data discovery and mutation ports | Respect retention decisions and audit every result |
| D-15 | M-01 to M-08 | M-09 | E/A | Structured diagnostics, audit, metrics and security alerts | Redact sensitive data; mandatory audit paths fail safely |

## Technical Boundary Dependencies

| Source area | Target | Contract | Constraint |
|---|---|---|---|
| PWA experience | M-07 client boundary | Local data, queue and sync-status ports | PWA code cannot access IndexedDB outside the adapter. |
| PWA experience | Internal REST API | Versioned `/v1` OpenAPI contract | Server state and authorization remain authoritative. |
| Internal REST API | M-01 to M-08 | Application input ports | Controllers own validation and translation, not business rules. |
| M-01 | External identity adapters | External identity port | Provider failures deny access and return generic errors. |
| M-01 to M-09 | Persistence adapters | Module-owned repository and transaction ports | Parameterized access only; adapters cannot invoke use cases. |
| All deployed areas | M-09 ports | Logger, audit, metrics, tracing and alerts | No module chooses or mutates the final log destination. |

## Data Ownership Matrix

| Data group | Authoritative owner | Permitted consumers | Access form |
|---|---|---|---|
| Credentials, sessions, MFA and federated mappings | M-01 | Delivery boundary; M-02 for invalidation requests | M-01 public interfaces only |
| Users, memberships, invitations, roles and preferences | M-02 | M-04, M-05, M-06, M-08 | Commands or scoped read ports |
| Projects and workflow definition | M-03 | M-04, M-06, M-07, M-08 | Commands, policies or scoped read ports |
| Tasks, subtasks, labels, links, assignment and trash state | M-04 | M-05, M-06, M-07, M-08 | Commands, policies or scoped read ports |
| Comments and mentions | M-05 | M-06, M-07, M-08 | Commands or scoped read ports |
| Derived projections and search indexes | M-06 | PWA delivery | Rebuildable query DTOs |
| Local projections, operation queue and preferences in IndexedDB | M-07 client boundary | PWA experience | Local adapter transactions |
| Idempotency receipts and resource versions | M-07 server boundary | M-07 only; audit evidence to M-09 | Repository ports |
| Privacy request evidence and outcomes | M-08 | Authorized administrators and auditors | Privacy use cases only |
| Audit, diagnostic and alert records | M-09 | Authorized operational viewers | Append-only or tamper-evident access paths |

## Acyclic Dependency Order

The dependency graph is acyclic when read from consumers toward providers:

1. M-06, M-07 and M-08 orchestrate scoped dependencies but are not called by their provider modules.
2. M-05 depends on M-04, M-02 and M-01.
3. M-04 depends on M-03, M-02 and M-01.
4. M-03 and M-02 depend on M-01 for authorization.
5. M-01 through M-08 depend on M-09 ports; M-09 does not call functional modules.

M-06, M-07 and M-08 are exposed only to delivery or scheduled orchestration boundaries, preventing reverse calls that would introduce cycles.

## Forbidden Dependencies

- No module may import another module's repository implementation, ORM entity or database migration.
- M-06 cannot call mutation contracts or invent business rules for a view.
- M-07 cannot persist canonical project, task or comment changes directly.
- M-08 cannot issue unrestricted repository queries across the database.
- M-09 cannot call functional use cases or alter a business decision.
- The PWA cannot depend on PostgreSQL, server session internals or external identity-provider SDKs.
- Shared packages cannot become a general business-logic or shared-entity module.
- No dependency may introduce an independent service, broker or distributed transaction in the MVP.

## Security Routing

| Security rule | Primary boundary | Required downstream verification |
|---|---|---|
| SECURITY-01 | M-07, persistence adapters and deployment | Encrypted IndexedDB approach, encrypted PostgreSQL/backups and TLS 1.2 or newer |
| SECURITY-02 | Network intermediary and M-09 | Persistent access logging for every deployed intermediary |
| SECURITY-03 | M-09 and all entry points | Central structured logs with correlation and sensitive-data redaction |
| SECURITY-04 | PWA hosting and REST delivery | Restrictive CSP, HSTS and required browser headers |
| SECURITY-05 | REST delivery and persistence adapters | Bounded schema validation, content safety and parameterized queries |
| SECURITY-06 | M-01 and deployment identities | Least-privilege roles with documented exceptions only |
| SECURITY-07 | Deployment boundary | Deny-by-default network and restricted database/API origins |
| SECURITY-08 | M-01 plus every application input port | Authentication, role and object authorization on every protected request |
| SECURITY-09 | Delivery and deployment | Supported versions, generic errors and removal of default/sample resources |
| SECURITY-10 | UOW-01 build boundary | Lockfile, trusted registries, scanning, SBOM and pinned build images |
| SECURITY-11 | M-01 and delivery | Dedicated security logic, defense in depth, rate limits and abuse cases |
| SECURITY-12 | M-01 | Adaptive password hashing, breached-password check, admin MFA and secure sessions |
| SECURITY-13 | Delivery, capability modules and M-09 | Safe deserialization, artifact integrity and auditable critical changes |
| SECURITY-14 | M-01 and M-09 | Alerts, tamper resistance, minimum 90-day retention and dashboards |
| SECURITY-15 | All adapters and delivery | Explicit failures, fail-closed behavior, cleanup and global error handling |

No security rule is left without a responsible boundary. Concrete configuration and code verification remain mandatory in their approved future stages.

## Property-Based Testing Routing

| Requirement | Routed modules | Future enforcement stage |
|---|---|---|
| PBT-R01 | M-01, M-03 to M-07 and M-09 | Functional Design: identify testable properties or justify N/A |
| PBT-R02 | M-07 and boundary contracts | Functional Design and Code Generation: offline serialization round trips |
| PBT-R03 | M-03, M-04, M-06 and M-07 | Functional Design and Code Generation: date, order, hierarchy and transition invariants |
| PBT-R04 | M-07 | Functional Design and Code Generation: repeated operation idempotency |
| PBT-R05 | M-07 with M-03 to M-05 models | Functional Design and Code Generation: stateful offline sequences and conflicts |
| PBT-R06 | M-01 to M-07 | Code Generation: reusable valid domain generators |
| PBT-R07 | UOW-01 test support | NFR Requirements, Code Generation and Build and Test: `fast-check`, shrinking, seeds and CI |
| PBT-R08 | Every critical routed module | Code Generation and Build and Test: example-based tests remain complementary |

PBT-01 to PBT-10 are N/A as blocking rules in Units Generation because the extension enforcement matrix begins at Functional Design. This routing preserves all later obligations.

## Dependency Validation Result

- One Unit of Work means no inter-unit runtime contract is required.
- All 15 documented module dependencies terminate at public interfaces or ports.
- Every mutable data group has exactly one authoritative owner.
- The declared dependency order has no reciprocal module pair and no cycle.
- Component mappings remain consistent with `component-dependency.md`.
- Security and PBT responsibilities have explicit future verification points.
