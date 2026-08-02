# Component Definitions

## Architectural Context

The MVP uses a modular monolith for the backend, organized with Clean Architecture boundaries, and a separate PWA in the same monorepo. Components communicate through explicit public interfaces. Domain events remain in process and are used only for secondary effects; no message broker is introduced in the MVP.

## Client Components

### C-01 — PWA Experience

**Purpose**: Provide the responsive, bilingual user experience for members and administrators.

**Responsibilities**:

- Render authentication, project, Kanban, list, calendar, task, collaboration and administration journeys.
- Maintain UI state separately from authoritative domain state.
- Expose online, offline, pending, syncing, conflict and failure states.
- Enforce presentation-level accessibility and localization.
- Delegate persistence and synchronization to C-02.

**Public Interfaces**:

- `ApplicationViewPort`
- `NavigationPort`
- `LocalizationPort`
- `SyncStatusPort`

**Does Not Own**: Authorization decisions, domain rules, server persistence or conflict resolution policy.

### C-02 — Offline Data and Sync Client

**Purpose**: Manage the complete local data set, preferences and operation queue in IndexedDB.

**Responsibilities**:

- Provide a versioned IndexedDB schema behind a dedicated adapter.
- Store local projections, preferences and queued operations transactionally.
- Assign idempotency IDs and base versions to offline operations.
- Coordinate push/pull with the internal sync API.
- Preserve conflicting local versions as explicit copies.
- Publish synchronization state to C-01.

**Public Interfaces**:

- `LocalDataPort`
- `OperationQueuePort`
- `ClientSyncPort`
- `LocalSchemaMigrationPort`

**Does Not Own**: Server-side authorization, canonical version assignment or domain validation.

## Delivery Component

### C-03 — Internal REST API

**Purpose**: Expose the versioned internal HTTP contract used by the PWA.

**Responsibilities**:

- Implement `/v1` REST resources described by OpenAPI.
- Validate request type, size, format and supported content.
- Apply authentication, authorization, CORS, rate limiting and correlation IDs.
- Translate DTOs to application commands and queries.
- Return safe error representations and never expose internal details.

**Public Interfaces**:

- `AuthenticationApi`
- `WorkspaceApi`
- `ProjectApi`
- `TaskApi`
- `CollaborationApi`
- `QueryApi`
- `SyncApi`
- `PrivacyApi`

**Does Not Own**: Business decisions, database queries or external identity details.

## Backend Application and Domain Components

### C-04 — Identity and Access

**Purpose**: Centralize authentication, sessions, MFA and authorization policy.

**Responsibilities**:

- Authenticate local credentials and federated identities.
- Create, validate, expire and invalidate server-side sessions.
- Enforce administrative MFA.
- Evaluate role, workspace and object-level permissions.
- Protect authentication flows from brute-force abuse.
- Publish security-relevant identity events.

**Public Interfaces**:

- `AuthenticationUseCases`
- `SessionUseCases`
- `MfaUseCases`
- `AuthorizationPort`
- `IdentityEventPort`

### C-05 — Workspace Administration

**Purpose**: Manage membership, users and controlled entry into the single logical workspace.

**Responsibilities**:

- Create, limit, expire and revoke invitation links.
- Admit users from valid links.
- Create, activate, deactivate and assign roles to users.
- Protect all administrative operations with C-04 authorization.
- Publish auditable membership and privilege events.

**Public Interfaces**:

- `InvitationUseCases`
- `UserAdministrationUseCases`
- `MembershipQueryPort`

### C-06 — Project Management

**Purpose**: Own project lifecycle and the fixed Kanban structure.

**Responsibilities**:

- Create and edit projects.
- Archive projects without orphaning tasks.
- Provide fixed workflow status definitions.
- Publish project lifecycle events.

**Public Interfaces**:

- `ProjectCommandUseCases`
- `ProjectQueryPort`
- `ProjectPolicyPort`

### C-07 — Task Workflow

**Purpose**: Own task lifecycle, hierarchy, assignment and workflow transitions.

**Responsibilities**:

- Create and edit tasks and subtasks.
- Validate dates, priorities, assignments and hierarchy.
- Prevent cycles in parent-child relationships.
- Apply fixed status and optional-review transition policies.
- Manage labels and external links as task values.
- Move tasks to and from the reversible trash.
- Publish task lifecycle events.

**Public Interfaces**:

- `TaskCommandUseCases`
- `TaskPolicyPort`
- `TaskQuerySourcePort`

### C-08 — Collaboration

**Purpose**: Own comments, mentions and session-scoped collaboration feedback.

**Responsibilities**:

- Add validated comments to accessible tasks.
- Resolve mentions only for active workspace members.
- Publish mention events for active-session notification.
- Ensure comments do not execute unsafe content.

**Public Interfaces**:

- `CommentUseCases`
- `MentionResolutionPort`
- `CollaborationEventPort`

### C-09 — Query and Read Models

**Purpose**: Produce consistent read models for Kanban, list, calendar, search and filters.

**Responsibilities**:

- Read from project, task, user and comment sources through ports.
- Apply common visibility, search, filter and deterministic ordering semantics.
- Create view-specific DTOs from the same canonical rules.
- Support the approved initial volume without loading unrelated data.

**Public Interfaces**:

- `KanbanQueryService`
- `TaskListQueryService`
- `CalendarQueryService`
- `TaskSearchService`

### C-10 — Sync Coordination

**Purpose**: Apply queued client operations idempotently to canonical server state.

**Responsibilities**:

- Accept batches with operation IDs and resource base versions.
- Authenticate and authorize every operation independently.
- Dispatch operations to public use-case interfaces.
- Detect stale base versions and report conflicts.
- Return an individual result for every operation.
- Prevent duplicate effects when an operation is retried.

**Public Interfaces**:

- `SyncApplicationService`
- `OperationReceiptPort`
- `ResourceVersionPort`

### C-11 — Privacy and Data Rights

**Purpose**: Orchestrate verified LGPD access, correction, export and deletion requests.

**Responsibilities**:

- Verify requester identity and administrative authorization.
- Locate personal data through component-owned ports.
- Coordinate correction, export and legally permitted deletion.
- Respect retention obligations and preserve audit evidence.

**Public Interfaces**:

- `PrivacyRequestUseCases`
- `PersonalDataProviderPort`
- `RetentionPolicyPort`

## Adapter and Cross-Cutting Components

### C-12 — Persistence Adapters

**Purpose**: Implement repository and transaction ports using PostgreSQL and technical stores.

**Responsibilities**:

- Persist Users, Projects, Tasks and Comments.
- Persist sessions, invitation metadata, operation receipts, resource versions and audit metadata.
- Provide parameterized queries and transaction boundaries.
- Apply encryption and connection security configured by infrastructure.

**Public Interfaces**:

- Repository implementations for C-04 through C-11
- `TransactionPort`
- `UnitOfWorkPort`

### C-13 — Audit and Observability

**Purpose**: Receive structured operational, access and security events without coupling functional modules to destinations.

**Responsibilities**:

- Provide logging, metrics, tracing, audit and alert ports.
- Add timestamps, levels and correlation IDs.
- Redact secrets and unnecessary personal data.
- Separate tamper-resistant audit records from ordinary diagnostics.
- Route high-value security events to alerting.

**Public Interfaces**:

- `StructuredLoggerPort`
- `AuditEventPort`
- `MetricsPort`
- `TracingPort`
- `SecurityAlertPort`

### C-14 — External Identity Adapters

**Purpose**: Isolate Google and Microsoft identity-provider protocols from C-04.

**Responsibilities**:

- Start and complete approved provider flows.
- Validate provider responses and map external identities.
- Handle timeouts and provider errors safely.
- Keep provider secrets outside application code.

**Public Interfaces**:

- `GoogleIdentityAdapter`
- `MicrosoftIdentityAdapter`
- `ExternalIdentityPort`

## Component-to-Requirement Mapping

| Components | Requirements and Stories |
|---|---|
| C-01, C-02 | FR-011, FR-031 to FR-038; US-008, US-012, US-022 to US-025, US-029 to US-033 |
| C-03 | IR-002, IR-003; SECURITY-04, SECURITY-05, SECURITY-08, SECURITY-11, SECURITY-15 |
| C-04, C-05, C-14 | FR-001 to FR-006; US-001 to US-007; SECURITY-08, SECURITY-11, SECURITY-12, SECURITY-14 |
| C-06, C-07 | FR-007 to FR-022; US-009 to US-021 |
| C-08 | FR-023 to FR-025; US-026, US-027 |
| C-09 | FR-011, FR-027 to FR-030; US-012, US-022 to US-025 |
| C-10 | FR-033 to FR-036; US-031 to US-033; PBT-R02 to PBT-R05 |
| C-11 | NFR-013 to NFR-016; US-034 |
| C-12 | DR-001 to DR-010; SECURITY-01, SECURITY-05 |
| C-13 | SECURITY-02, SECURITY-03, SECURITY-13, SECURITY-14; US-035 |

## Boundary Rules

1. C-03 depends only on application input ports, never directly on repositories.
2. Domain and use-case layers do not depend on NestJS, PostgreSQL, identity providers or logging destinations.
3. C-06, C-07 and C-08 expose public interfaces; cross-module access to their internals is forbidden.
4. C-09 reads through explicit source ports and never reimplements domain mutation rules.
5. C-10 dispatches through the same public use cases as online requests.
6. C-13 receives structured events through interfaces; functional modules do not select log backends.
7. C-02 and C-12 are separate persistence adapters with different authority: IndexedDB is local and provisional; PostgreSQL is canonical.

