# Application Services and Orchestration

## Service Layer Principles

1. Application services implement one use case or cohesive orchestration; they do not contain transport or database code.
2. Controllers validate delivery concerns and call one service interface.
3. Services depend inward on domain policies and outward only through ports defined by inner layers.
4. Every protected service receives an authenticated `ActorContext` and invokes authorization before resource access.
5. A command transaction covers one aggregate boundary or one explicitly coordinated unit of work.
6. In-process domain events trigger secondary effects only after the primary transaction succeeds.
7. Failures are explicit, fail closed and return safe typed errors.

## S-01 — Access Service

**Components**: C-03, C-04, C-14, C-12, C-13.

**Responsibilities**:

- Orchestrate password and external-provider authentication.
- Require MFA for administrative accounts.
- Create and invalidate server sessions.
- Apply brute-force protection and emit security events.

**Primary Flows**:

1. Validate request boundaries.
2. Ask C-04 to authenticate credentials or verified external identity.
3. Require and validate MFA when the resolved role is Administrator.
4. Create a server session and return only cookie metadata to C-03.
5. Emit audit, metric and alert events through C-13.

**Transaction Boundary**: User/session state changes and security counters are committed atomically where required.

## S-02 — Workspace Administration Service

**Components**: C-03, C-04, C-05, C-12, C-13.

**Responsibilities**:

- Orchestrate invitation lifecycle and membership admission.
- Manage user state and roles.
- Invalidate sessions after deactivation or privilege changes.

**Primary Flows**:

- Create invitation: authorize administrator, validate limits, persist token metadata, audit creation.
- Accept invitation: validate token, expiration and usage, establish membership, consume one use atomically.
- Change user state: authorize, update user, invalidate affected sessions, publish audit/security events.

**Transaction Boundary**: Membership and invitation consumption are one transaction; user state/role and privilege audit are one coordinated unit.

## S-03 — Project Service

**Components**: C-03, C-04, C-06, C-12, C-13.

**Responsibilities**:

- Create and update project metadata.
- Archive projects with administrative authorization and integrity checks.
- Expose project state through a public query port.

**Primary Flows**:

- Create/update: authorize, validate, version-check, persist and emit lifecycle event.
- Archive: require administrator, verify dependent task integrity, mark archived and audit.

**Transaction Boundary**: One project aggregate plus required integrity metadata.

## S-04 — Task Service

**Components**: C-03, C-04, C-06, C-07, C-12, C-13.

**Responsibilities**:

- Orchestrate task creation, editing, assignment, hierarchy, classification and status transitions.
- Enforce project-active and membership prerequisites.
- Manage reversible trash and restoration.

**Primary Flows**:

- Task mutation: authorize, load project/task versions, apply domain policy, persist and emit event.
- Assignment: verify active membership through C-05's public query port before mutation.
- Subtask change: evaluate hierarchy through C-07 without reaching into persistence internals.
- Trash/restore: require administrator, preserve relationships and audit the critical change.

**Transaction Boundary**: One task aggregate, plus consistency checks against project and membership snapshots.

## S-05 — Collaboration Service

**Components**: C-03, C-04, C-05, C-07, C-08, C-12, C-13.

**Responsibilities**:

- Add comments to authorized tasks.
- Resolve mentions to active workspace members.
- Publish session-scoped mention feedback after commit.

**Primary Flow**:

1. Authorize access to the target task.
2. Validate and sanitize supported comment content.
3. Resolve mentioned members.
4. Persist the comment and mention references.
5. After commit, publish mention feedback and diagnostics.

**Transaction Boundary**: Comment and mention references are atomic; active-session feedback is post-commit and may be retried safely.

## S-06 — Unified Query Service

**Components**: C-03, C-04, C-05, C-06, C-07, C-08, C-09, C-12.

**Responsibilities**:

- Produce Kanban, list, calendar and search DTOs from shared visibility/filter/order semantics.
- Apply authorization scope before querying.
- Keep read behavior consistent without coupling views to mutation modules.

**Primary Flow**:

1. Resolve actor visibility scope.
2. Normalize search, filter, sort, date and pagination inputs.
3. Query scoped sources through C-09 ports.
4. Build a view-specific DTO from the same canonical semantics.

**Transaction Boundary**: Read-only; a consistent snapshot is preferred where multiple sources contribute to one response.

## S-07 — Synchronization Service

**Components**: C-02, C-03, C-04, C-06, C-07, C-08, C-10, C-12, C-13.

**Responsibilities**:

- Receive bounded ordered operation batches.
- Deduplicate by `OperationId`.
- Authorize and apply each operation through existing use cases.
- Compare `ResourceVersion` values and return applied/conflict/rejected outcomes.

**Server Orchestration**:

1. Authenticate the session and validate batch limits.
2. For each operation in causal order, look for an existing receipt.
3. If new, authorize the operation and compare its base version.
4. Dispatch valid work through S-03, S-04 or S-05 public use cases.
5. Record an idempotent receipt and return one safe result per operation.
6. Stop dependent operations when a prerequisite fails; independent operations may continue.

**Client Orchestration**:

1. Read pending operations from IndexedDB in causal order.
2. Send a bounded batch when a server session and connection are available.
3. Apply results transactionally in IndexedDB.
4. On conflict, retain canonical data and create a separate local copy.
5. On retryable failure, preserve the pending operation and expose recovery state.

**Transaction Boundary**: Each server operation is atomic with its receipt. Client application of a result and queue transition is atomic in IndexedDB.

## S-08 — Privacy Service

**Components**: C-03, C-04, C-05, C-11, C-12, C-13.

**Responsibilities**:

- Register and authorize privacy requests.
- Collect personal data through component-owned provider ports.
- Coordinate correction, export, deletion or anonymization.
- Respect retention holds and create audit evidence.

**Primary Flow**:

1. Verify the data subject and administrator authorization.
2. Resolve the applicable purpose and retention rules.
3. Ask each provider for subject-scoped data.
4. Execute only the legally and functionally permitted operation.
5. Produce a redacted outcome and protected audit event.

**Transaction Boundary**: Each provider mutation is atomic; the coordinator records partial outcomes and never reports success for uncompleted providers.

## S-09 — Security and Observability Service

**Components**: All functional components through C-13 ports.

**Responsibilities**:

- Accept structured logs, metrics, traces, audit records and security alerts.
- Redact secrets and unnecessary personal data.
- Preserve immutable evidence for critical changes.
- Correlate authentication failures, access denials and privilege changes.

**Interaction Pattern**:

- Diagnostic events may be non-blocking when loss does not affect a security guarantee.
- Required audit events for critical changes are part of the use-case success contract.
- Failure to persist a required audit record causes the protected operation to fail closed.
- Alert delivery failure produces an operational fallback signal.

## In-Process Domain Events

| Event | Producer | Consumers | Purpose |
|---|---|---|---|
| `UserPrivilegeChanged` | C-05 | C-04, C-13 | Invalidate sessions and audit/alert privilege changes. |
| `UserDeactivated` | C-05 | C-04, C-13 | End sessions and record security event. |
| `ProjectArchived` | C-06 | C-09, C-13 | Remove from active projections and audit. |
| `TaskChanged` | C-07 | C-09, C-13 | Refresh projections and diagnostics. |
| `TaskTrashed` | C-07 | C-09, C-13 | Remove from active views and audit. |
| `CommentMentionedUsers` | C-08 | C-01 session feedback, C-13 | Notify active sessions and record diagnostics. |
| `SyncConflictDetected` | C-10 | C-13 | Measure and diagnose conflicts. |
| `AuthenticationFailureThresholdReached` | C-04 | C-13 | Raise a security alert. |

## Dependency and Failure Rules

1. Services call component public interfaces, never adapter internals.
2. External identity calls use timeouts and return typed failures.
3. Authorization occurs before loading or revealing protected resource data.
4. Required audit failure causes critical operations to fail closed.
5. Post-commit events must not roll back an already committed primary outcome; failed effects remain observable.
6. Sync retries are safe because operation receipts are persisted with the outcome.
7. Query failures do not mutate state and return safe correlation IDs.
8. Detailed retry limits, timeouts and consistency algorithms are deferred to NFR/Functional Design.

