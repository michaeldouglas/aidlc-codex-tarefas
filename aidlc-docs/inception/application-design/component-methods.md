# Component Method Contracts

## Scope

These signatures describe application-level contracts, not implementation code. Names and types are conceptual TypeScript contracts and may be refined during Units Generation and Functional Design.

## Shared Contract Types

| Type | Purpose |
|---|---|
| `ActorContext` | Authenticated actor ID, role, workspace and correlation context. |
| `Result<T, E>` | Explicit success or safe typed failure. |
| `PageRequest` | Cursor/limit and supported ordering inputs. |
| `Page<T>` | Items and continuation metadata. |
| `ResourceVersion` | Opaque version used for concurrency and synchronization. |
| `OperationId` | Client-generated idempotency identifier. |
| `DomainEvent` | In-process event emitted after a successful state change. |
| `AuditContext` | Actor, action, target, timestamp and correlation metadata. |

## C-01 — PWA Experience

| Method | Input | Output | Purpose |
|---|---|---|---|
| `navigate(route, actor)` | Route and current user context | `ViewState` | Resolve a protected application view. |
| `changeLocale(locale)` | `pt-BR` or `en` | `LocaleState` | Change and persist the UI language preference. |
| `presentSyncState(state)` | `SyncState` | `UiFeedback` | Render pending, syncing, conflict and failure feedback. |
| `presentSafeError(error)` | Typed application error | `UiFeedback` | Produce actionable output without internal details. |

## C-02 — Offline Data and Sync Client

| Method | Input | Output | Purpose |
|---|---|---|---|
| `openLocalStore(targetSchemaVersion)` | Schema version | `Result<LocalStore, MigrationError>` | Open or migrate the IndexedDB store transactionally. |
| `readProjection(query)` | Local projection query | `Result<LocalProjection, LocalStoreError>` | Read previously synchronized data. |
| `applyLocalChange(command)` | Validated local command | `Result<PendingOperation, LocalValidationError>` | Change the local projection and enqueue one operation atomically. |
| `listPendingOperations(limit)` | Batch limit | `PendingOperation[]` | Return operations ordered by causal dependency. |
| `applySyncResults(results)` | Per-operation server results | `Result<SyncState, LocalStoreError>` | Confirm, reject or preserve conflicted operations atomically. |
| `createConflictCopy(operation, canonical)` | Pending local change and canonical resource | `Result<ConflictCopy, LocalStoreError>` | Preserve the local version without overwriting canonical data. |
| `savePreference(preference)` | Typed preference | `Result<void, LocalStoreError>` | Persist non-domain preferences in IndexedDB. |

## C-03 — Internal REST API

| Method | Input | Output | Purpose |
|---|---|---|---|
| `handleCommand(request)` | Authenticated validated HTTP request | Versioned response DTO | Route a mutation to one application use case. |
| `handleQuery(request)` | Authenticated validated query request | Versioned read DTO | Route a read to C-09. |
| `handleSyncBatch(request)` | Authenticated sync DTO | `SyncBatchResponseDto` | Route an operation batch to C-10. |
| `mapError(error, correlationId)` | Typed error and correlation ID | Safe HTTP error DTO | Return consistent fail-closed errors. |

## C-04 — Identity and Access

| Method | Input | Output | Purpose |
|---|---|---|---|
| `authenticatePassword(command)` | Email, secret and request context | `Result<AuthenticationStep, AuthError>` | Validate local credentials and determine the next authentication step. |
| `authenticateExternal(command)` | Provider result and request context | `Result<AuthenticationStep, AuthError>` | Map a verified external identity to a user. |
| `verifyAdminMfa(command)` | Session challenge and factor response | `Result<AuthenticatedSession, AuthError>` | Complete privileged authentication. |
| `createSession(user, context)` | User and request context | `Result<SessionDescriptor, AuthError>` | Create a server-side session. |
| `validateSession(sessionId)` | Opaque session identifier | `Result<ActorContext, AuthError>` | Resolve the current actor. |
| `invalidateSession(sessionId)` | Opaque session identifier | `Result<void, AuthError>` | End one session. |
| `invalidateUserSessions(userId)` | User identifier | `Result<number, AuthError>` | End all applicable sessions after a security change. |
| `authorize(actor, action, resource)` | Actor, action and resource context | `AuthorizationDecision` | Enforce role and object-level authorization. |

## C-05 — Workspace Administration

| Method | Input | Output | Purpose |
|---|---|---|---|
| `createInvitation(actor, input)` | Admin context, expiration and use limit | `Result<InvitationView, AdminError>` | Create a controlled reusable link. |
| `revokeInvitation(actor, invitationId)` | Admin context and invitation ID | `Result<void, AdminError>` | Revoke an active invitation. |
| `acceptInvitation(input)` | Invitation token and verified identity | `Result<MembershipView, InvitationError>` | Admit one user and consume one allowed use. |
| `createUser(actor, input)` | Admin context and user data | `Result<UserView, AdminError>` | Create a member account. |
| `changeUserStatus(actor, userId, status)` | Admin context, user and target status | `Result<UserView, AdminError>` | Activate or deactivate a user. |
| `changeUserRole(actor, userId, role)` | Admin context, user and role | `Result<UserView, AdminError>` | Change member/admin role. |
| `getActiveMembership(userId)` | User identifier | `Result<MembershipView, NotFound>` | Resolve active workspace membership. |

## C-06 — Project Management

| Method | Input | Output | Purpose |
|---|---|---|---|
| `createProject(actor, input)` | Actor and project fields | `Result<ProjectView, ProjectError>` | Create one active project and fixed workflow. |
| `updateProject(actor, projectId, version, patch)` | Actor, ID, base version and changes | `Result<ProjectView, ProjectError>` | Update project metadata with concurrency control. |
| `archiveProject(actor, projectId, version)` | Admin actor, ID and base version | `Result<ProjectView, ProjectError>` | Archive without orphaning tasks. |
| `getProject(projectId)` | Project ID | `Result<ProjectSnapshot, NotFound>` | Supply project state through a query source port. |
| `assertProjectActive(projectId)` | Project ID | `Result<void, ProjectPolicyError>` | Guard commands that require an active project. |

## C-07 — Task Workflow

| Method | Input | Output | Purpose |
|---|---|---|---|
| `createTask(actor, input)` | Actor and task fields | `Result<TaskView, TaskError>` | Create a task in an active project. |
| `updateTask(actor, taskId, version, patch)` | Actor, ID, base version and changes | `Result<TaskView, TaskError>` | Update fields with concurrency control. |
| `assignTask(actor, taskId, version, assigneeId)` | Actor, task, version and active user | `Result<TaskView, TaskError>` | Assign responsibility. |
| `setParentTask(actor, taskId, version, parentId)` | Actor, task, version and optional parent | `Result<TaskView, TaskError>` | Create, change or remove hierarchy without cycles. |
| `transitionTask(actor, taskId, version, status)` | Actor, task, base version and target status | `Result<TaskView, TaskError>` | Apply fixed workflow and optional-review policy. |
| `setTaskClassification(actor, taskId, version, labels, links)` | Actor, task, version and values | `Result<TaskView, TaskError>` | Set labels and validated external links. |
| `trashTask(actor, taskId, version)` | Admin actor, task and version | `Result<TaskView, TaskError>` | Move a task to reversible trash. |
| `restoreTask(actor, taskId, version)` | Admin actor, task and version | `Result<TaskView, TaskError>` | Restore a trashed task if integrity permits. |
| `getTask(taskId)` | Task ID | `Result<TaskSnapshot, NotFound>` | Supply canonical task state. |

## C-08 — Collaboration

| Method | Input | Output | Purpose |
|---|---|---|---|
| `addComment(actor, taskId, input)` | Actor, task and validated content | `Result<CommentView, CollaborationError>` | Add a comment to an accessible task. |
| `resolveMentions(actor, handles)` | Actor and mention handles | `Result<UserReference[], CollaborationError>` | Resolve only active workspace users. |
| `publishMentionFeedback(event)` | Mention domain event | `Result<void, CollaborationError>` | Notify active client sessions without durable notification center. |
| `getComments(taskId, page)` | Task ID and page request | `Result<Page<CommentView>, CollaborationError>` | Supply comments to query services. |

## C-09 — Query and Read Models

| Method | Input | Output | Purpose |
|---|---|---|---|
| `getKanban(actor, projectId, filters)` | Actor, project and common filters | `Result<KanbanView, QueryError>` | Build fixed columns with visible tasks. |
| `getTaskList(actor, query)` | Actor, filters, sort and page | `Result<Page<TaskListItem>, QueryError>` | Build the deterministic list projection. |
| `getCalendar(actor, query)` | Actor, date range and filters | `Result<CalendarView, QueryError>` | Build a date-based projection without inventing dates. |
| `searchTasks(actor, query)` | Actor, term, filters, sort and page | `Result<Page<TaskSearchItem>, QueryError>` | Search title/description with shared semantics. |

## C-10 — Sync Coordination

| Method | Input | Output | Purpose |
|---|---|---|---|
| `applyBatch(actor, operations)` | Actor and bounded operation batch | `SyncOperationResult[]` | Process every operation independently and in causal order. |
| `applyOperation(actor, operation)` | Actor and one idempotent operation | `SyncOperationResult` | Authorize, deduplicate, version-check and dispatch. |
| `getReceipt(actor, operationId)` | Actor and operation ID | `OperationReceipt | null` | Detect previously applied operations. |
| `recordReceipt(receipt)` | Operation outcome | `Result<void, SyncError>` | Persist an idempotency result. |
| `compareVersion(resourceId, baseVersion)` | Resource and base version | `VersionDecision` | Decide apply, conflict or missing resource. |

## C-11 — Privacy and Data Rights

| Method | Input | Output | Purpose |
|---|---|---|---|
| `createPrivacyRequest(actor, type)` | Verified actor and request type | `Result<PrivacyRequestView, PrivacyError>` | Register a data-right request. |
| `collectPersonalData(actor, subjectId)` | Admin actor and data subject | `Result<PersonalDataBundle, PrivacyError>` | Collect applicable data through provider ports. |
| `correctPersonalData(actor, subjectId, changes)` | Admin actor and verified corrections | `Result<PrivacyOutcome, PrivacyError>` | Coordinate permitted correction. |
| `erasePersonalData(actor, subjectId)` | Admin actor and subject | `Result<PrivacyOutcome, PrivacyError>` | Delete or anonymize permitted data and report retention holds. |
| `exportPersonalData(actor, subjectId)` | Admin actor and subject | `Result<PersonalDataExport, PrivacyError>` | Create a bounded export for the verified subject. |

## C-12 — Persistence Adapters

| Method | Input | Output | Purpose |
|---|---|---|---|
| `withTransaction(work)` | Unit-of-work callback | `Result<T, PersistenceError>` | Commit all changes or roll back atomically. |
| `findById(id, scope)` | Opaque ID and authorization scope | `Result<EntitySnapshot, PersistenceError>` | Load one scoped aggregate. |
| `save(aggregate, expectedVersion)` | Aggregate and base version | `Result<ResourceVersion, PersistenceError>` | Persist with optimistic concurrency. |
| `query(specification, page)` | Parameterized query specification | `Result<Page<Row>, PersistenceError>` | Execute bounded parameterized reads. |
| `appendAuditRecord(record)` | Immutable audit record | `Result<void, PersistenceError>` | Persist protected critical-change evidence. |

## C-13 — Audit and Observability

| Method | Input | Output | Purpose |
|---|---|---|---|
| `log(event)` | Structured diagnostic event | `void` | Emit redacted diagnostic output. |
| `audit(event, context)` | Critical event and audit context | `Result<void, AuditError>` | Record an immutable security/business event. |
| `metric(name, value, dimensions)` | Metric and bounded dimensions | `void` | Publish operational measurement. |
| `trace(operation, correlationId)` | Operation and correlation ID | `TraceScope` | Create trace context. |
| `raiseSecurityAlert(event)` | High-value security event | `Result<void, AlertError>` | Route an actionable alert. |

## C-14 — External Identity Adapters

| Method | Input | Output | Purpose |
|---|---|---|---|
| `startAuthorization(provider, returnContext)` | Provider and signed return context | `Result<AuthorizationRedirect, ProviderError>` | Start an approved external flow. |
| `completeAuthorization(provider, response)` | Provider callback response | `Result<ExternalIdentity, ProviderError>` | Validate and normalize an external identity. |
| `getProviderStatus(provider)` | Provider identifier | `ProviderStatus` | Report configured/available state without exposing secrets. |

## Contract Rules

1. Every mutating contract receives `ActorContext` directly or derives it from a validated server session.
2. Public IDs are opaque; methods never infer authorization from ID format.
3. Inputs have explicit size and format limits before reaching a use case.
4. Mutation outputs include the current `ResourceVersion` when relevant.
5. Failures use typed safe errors; internal exceptions are not part of public contracts.
6. Transaction and persistence interfaces are owned by inner layers and implemented by adapters.
7. Domain events are emitted only after successful state changes and delivered in process.
8. Sync operations call the same use cases as online commands; they do not bypass validation or authorization.
9. Detailed invariants and algorithms are deferred to Functional Design.

