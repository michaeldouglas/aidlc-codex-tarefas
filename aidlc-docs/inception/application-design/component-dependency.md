# Component Dependencies and Communication

## Dependency Direction

The design follows Clean Architecture dependency inversion:

1. Domain policies have no framework or adapter dependencies.
2. Application use cases depend on domain policies and port interfaces.
3. Delivery and persistence adapters depend inward on application-owned interfaces.
4. The composition root wires implementations; modules do not locate dependencies dynamically.
5. Cross-module calls use public application interfaces or in-process domain events.

## Component Dependency Diagram

```mermaid
flowchart LR
    subgraph Client["Client"]
        PWA["C-01 PWA Experience"]
        Offline["C-02 Offline Data and Sync Client"]
    end
    subgraph Delivery["Delivery"]
        API["C-03 Internal REST API"]
    end
    subgraph Application["Application and Domain"]
        Identity["C-04 Identity and Access"]
        Workspace["C-05 Workspace Administration"]
        Project["C-06 Project Management"]
        Task["C-07 Task Workflow"]
        Collaboration["C-08 Collaboration"]
        Query["C-09 Query and Read Models"]
        Sync["C-10 Sync Coordination"]
        Privacy["C-11 Privacy and Data Rights"]
    end
    subgraph Adapters["Adapters and Cross-Cutting"]
        Persistence["C-12 Persistence Adapters"]
        Observability["C-13 Audit and Observability"]
        ExternalId["C-14 External Identity Adapters"]
    end
    PWA --> Offline
    PWA --> API
    Offline --> API
    API --> Identity
    API --> Workspace
    API --> Project
    API --> Task
    API --> Collaboration
    API --> Query
    API --> Sync
    API --> Privacy
    Workspace --> Identity
    Task --> Project
    Collaboration --> Task
    Collaboration --> Workspace
    Query --> Workspace
    Query --> Project
    Query --> Task
    Query --> Collaboration
    Sync --> Identity
    Sync --> Project
    Sync --> Task
    Sync --> Collaboration
    Identity --> ExternalId
    Identity --> Persistence
    Workspace --> Persistence
    Project --> Persistence
    Task --> Persistence
    Collaboration --> Persistence
    Query --> Persistence
    Sync --> Persistence
    Privacy --> Persistence
    Identity --> Observability
    Workspace --> Observability
    Project --> Observability
    Task --> Observability
    Collaboration --> Observability
    Sync --> Observability
    Privacy --> Observability
```

### Text Alternative

- C-01 uses C-02 for local state and C-03 for online requests.
- C-02 synchronizes only through C-03.
- C-03 invokes public use cases in C-04 through C-11.
- C-05 uses C-04 for administrative authorization.
- C-07 asks C-06 for project policy; C-08 asks C-07 and C-05 for task and membership context.
- C-09 reads through source ports exposed by C-05 through C-08.
- C-10 dispatches operations through C-04 and public use cases in C-06 through C-08.
- Application components depend on persistence and observability ports; C-12 and C-13 implement those ports.
- C-04 accesses Google and Microsoft only through C-14.

## Dependency Matrix

`S` means synchronous public-interface call, `E` means in-process event, and `A` means adapter-port dependency.

| Source | Target | Type | Reason |
|---|---|---|---|
| C-01 | C-02 | S | Local projections, preferences, queued operations and sync state. |
| C-01 | C-03 | S | Online commands and queries. |
| C-02 | C-03 | S | Versioned synchronization batches. |
| C-03 | C-04 to C-11 | S | Delivery adapter invokes one application contract. |
| C-05 | C-04 | S | Administrative authorization and session invalidation. |
| C-06 | C-13 | E/A | Project lifecycle audit and diagnostics. |
| C-07 | C-06 | S | Active-project and project-context policies. |
| C-07 | C-13 | E/A | Task lifecycle audit, metrics and diagnostics. |
| C-08 | C-07 | S | Task existence and access context. |
| C-08 | C-05 | S | Active-member mention resolution. |
| C-08 | C-13 | E/A | Mention and comment diagnostics. |
| C-09 | C-05 to C-08 | S | Read-source contracts for consistent projections. |
| C-10 | C-04 | S | Authentication and per-operation authorization. |
| C-10 | C-06 to C-08 | S | Dispatch through canonical online use cases. |
| C-10 | C-13 | E/A | Conflict metrics, audit and error diagnostics. |
| C-11 | C-04/C-05 | S | Verified identity and administrative authorization. |
| C-11 | Data providers | S | Subject-scoped access, correction, export and erasure. |
| C-04 | C-14 | A | Google and Microsoft protocol isolation. |
| C-04 to C-11 | C-12 | A | Repository, transaction and version ports. |
| C-04 to C-11 | C-13 | A | Logging, audit, metrics, tracing and alerts. |

## Forbidden Dependencies

- C-01 must not access PostgreSQL or external identity providers directly.
- C-02 must not treat local state as canonical server state.
- C-03 must not execute SQL or implement domain policies.
- C-06 through C-11 must not depend on NestJS, HTTP DTOs or concrete PostgreSQL classes.
- C-07 must not mutate Project or User internals.
- C-09 must not call mutation methods or invent view-specific business rules.
- C-10 must not bypass existing application use cases.
- C-12 must not call application use cases.
- C-13 must not expose logging destinations to functional components.
- C-14 must not create application sessions or roles.

## Offline Synchronization Data Flow

```mermaid
sequenceDiagram
    participant PWA
    participant Local as IndexedDB Adapter
    participant SyncClient
    participant API
    participant SyncApp
    participant Domain
    participant DB
    PWA->>Local: Save local operation
    Local-->>PWA: Pending state
    SyncClient->>Local: Read pending operations
    SyncClient->>API: Submit operation batch
    API->>SyncApp: Apply batch
    SyncApp->>Domain: Authorize validate and apply
    Domain->>DB: Persist state and receipt
    DB-->>Domain: Versioned result
    Domain-->>SyncApp: Applied conflict or rejected
    SyncApp-->>API: Per-operation results
    API-->>SyncClient: Safe result batch
    SyncClient->>Local: Confirm or preserve conflict copy
```

### Text Alternative

1. The PWA asks the IndexedDB adapter to save a local change and operation atomically.
2. The sync client reads pending operations in causal order.
3. The internal API validates the bounded batch and invokes C-10.
4. C-10 authenticates, authorizes, deduplicates and version-checks each operation.
5. The canonical use case persists the state and operation receipt in PostgreSQL.
6. C-10 returns applied, conflict or rejected results per operation.
7. The client atomically confirms success, preserves retryable work or creates a conflict copy in IndexedDB.

## Key Data Flows

### Online Command

PWA → C-03 → session validation in C-04 → application service → domain policy → C-12 transaction → C-13 audit/event → safe response.

### Unified Query

PWA → C-03 → C-04 authorization scope → C-09 normalized query → C-12 parameterized read → view DTO.

### External Login

PWA → C-03 → C-04 → C-14 provider flow → C-04 identity mapping/MFA/session → secure cookie response.

### Critical Administration

PWA → C-03 → C-04 administrator authorization → C-05/C-06/C-07 mutation → C-12 transaction plus required audit evidence → session/alert event where applicable.

### Privacy Request

PWA → C-03 → verified identity and admin authorization → C-11 → subject-scoped provider ports → retention policy → protected export/mutation and audit outcome.

## Coupling Controls

1. Public interfaces are versioned within the monorepo and changed with their consumers.
2. OpenAPI is the source contract at the network boundary; internal domain types are not exposed directly.
3. Shared packages contain contracts and cross-cutting primitives, not business ownership shared by multiple modules.
4. In-process events have explicit schemas and must be emitted after commit.
5. Cyclic module dependencies are forbidden and verified during build.
6. Adapter failures are translated to typed port errors at the boundary.

