# Unit of Work Story Map

## Mapping Rules

- All approved MVP stories belong to UOW-01.
- Each story has exactly one primary capability module responsible for its acceptance criteria.
- Collaborating modules provide public interfaces, read ports, adapters or cross-cutting behavior without sharing primary ownership.
- The PWA and REST API are delivery areas, not additional story-owning modules.
- Backlog items FB-001 to FB-013 remain outside UOW-01's MVP story count.

## Complete Primary Ownership Map

| Story | Summary | Persona | Primary module | Collaborating modules or areas | Principal traceability |
|---|---|---|---|---|---|
| US-001 | Administrar links de ingresso | P-02 | M-02 Workspace | M-01 Access, M-09 Observability, REST/PWA | FR-005, BR-003, DR-006, SECURITY-05, SECURITY-08, SECURITY-13 |
| US-002 | Ingressar por link controlado | P-01 | M-02 Workspace | M-01 Access, REST/PWA | FR-005, FR-006, BR-001, BR-002, SECURITY-08, SECURITY-15 |
| US-003 | Autenticar com email e senha | P-01, P-02 | M-01 Access | M-09 Observability, REST/PWA | FR-001, DR-001, SECURITY-05, SECURITY-11, SECURITY-12, SECURITY-15 |
| US-004 | Autenticar com Google ou Microsoft | P-01, P-02 | M-01 Access | External identity adapters, M-09 Observability, REST/PWA | FR-002, IR-005, DR-001, SECURITY-08, SECURITY-12, SECURITY-15 |
| US-005 | Encerrar e expirar a sessão | P-01, P-02 | M-01 Access | M-07 Synchronization, REST/PWA | SECURITY-08, SECURITY-12, SECURITY-15 |
| US-006 | Proteger conta administrativa com MFA | P-02 | M-01 Access | M-09 Observability, REST/PWA | SECURITY-11, SECURITY-12, SECURITY-14 |
| US-007 | Administrar usuários | P-02 | M-02 Workspace | M-01 Access, M-09 Observability, REST/PWA | FR-003, FR-004, DR-001, SECURITY-06, SECURITY-08, SECURITY-13, SECURITY-14 |
| US-008 | Selecionar o idioma da interface | P-01, P-02 | M-02 Workspace | M-07 Synchronization client, PWA | FR-037, FR-038, NFR-017, NFR-018 |
| US-009 | Criar um projeto | P-01, P-02 | M-03 Projects | M-01 Access, M-09 Observability, REST/PWA | FR-007, FR-008, DR-002, SECURITY-05, SECURITY-08 |
| US-010 | Editar um projeto | P-01, P-02 | M-03 Projects | M-01 Access, M-09 Observability, REST/PWA | FR-008, DR-002, SECURITY-05, SECURITY-08 |
| US-011 | Arquivar um projeto | P-01, P-02 | M-03 Projects | M-01 Access, M-04 Tasks, M-09 Observability, REST/PWA | FR-009, BR-004, SECURITY-08, SECURITY-13 |
| US-012 | Visualizar o quadro Kanban do projeto | P-01, P-02 | M-03 Projects | M-06 Queries, M-04 Tasks, PWA | FR-010, FR-011, NFR-006, SECURITY-08 |
| US-013 | Criar uma tarefa | P-01, P-02 | M-04 Tasks | M-01 Access, M-02 Workspace, M-03 Projects, M-09 Observability, REST/PWA | FR-012 to FR-015, DR-003, SECURITY-05, SECURITY-08 |
| US-014 | Editar dados e prazos da tarefa | P-01, P-02 | M-04 Tasks | M-01 Access, M-09 Observability, REST/PWA | FR-013, FR-014, BR-006, PBT-R01, PBT-R03, SECURITY-05 |
| US-015 | Atribuir uma tarefa | P-01, P-02 | M-04 Tasks | M-01 Access, M-02 Workspace, REST/PWA | FR-015, DR-001, DR-003, SECURITY-08 |
| US-016 | Criar e reorganizar subtarefas | P-01, P-02 | M-04 Tasks | M-01 Access, REST/PWA | FR-016, BR-005, PBT-R01, PBT-R03, SECURITY-05 |
| US-017 | Organizar tarefa com etiquetas e links | P-01, P-02 | M-04 Tasks | M-01 Access, REST/PWA | FR-017, FR-018, DR-005, DR-007, SECURITY-04, SECURITY-05 |
| US-018 | Mover uma tarefa para a lixeira | P-01, P-02 | M-04 Tasks | M-01 Access, M-09 Observability, REST/PWA | FR-019, BR-007, SECURITY-08, SECURITY-13 |
| US-019 | Restaurar uma tarefa da lixeira | P-01, P-02 | M-04 Tasks | M-01 Access, M-03 Projects, M-09 Observability, REST/PWA | FR-019, BR-007, NFR-010, SECURITY-08, SECURITY-13 |
| US-020 | Mover uma tarefa pelo Kanban | P-01, P-02 | M-04 Tasks | M-03 Projects, M-06 Queries, M-07 Synchronization client, PWA | FR-020, PBT-R01, PBT-R03 |
| US-021 | Exigir revisão em uma tarefa | P-01, P-02 | M-04 Tasks | M-01 Access, M-09 Observability, REST/PWA | FR-021, FR-022, BR-005, PBT-R01, PBT-R03 |
| US-022 | Visualizar tarefas em lista | P-01, P-02 | M-06 Queries | M-01 Access, M-03 Projects, M-04 Tasks, PWA | FR-011, FR-027, NFR-006, NFR-008 |
| US-023 | Visualizar tarefas no calendário | P-01, P-02 | M-06 Queries | M-01 Access, M-03 Projects, M-04 Tasks, PWA | FR-011, FR-030, BR-006 |
| US-024 | Buscar e filtrar tarefas | P-01, P-02 | M-06 Queries | M-01 Access, M-03 Projects, M-04 Tasks, REST/PWA | FR-027, FR-028, NFR-006, NFR-008, SECURITY-05 |
| US-025 | Ordenar tarefas | P-01, P-02 | M-06 Queries | M-04 Tasks, PWA | FR-029, NFR-008, PBT-R01, PBT-R03 |
| US-026 | Comentar em uma tarefa | P-01, P-02 | M-05 Collaboration | M-01 Access, M-04 Tasks, M-09 Observability, REST/PWA | FR-023, DR-004, SECURITY-04, SECURITY-05, SECURITY-08 |
| US-027 | Mencionar um usuário | P-01, P-02 | M-05 Collaboration | M-01 Access, M-02 Workspace, M-04 Tasks, PWA | FR-024, FR-025, DR-001, DR-004, SECURITY-08 |
| US-028 | Impedir acesso indevido a recursos | P-01, P-02 | M-01 Access | M-02 to M-08, REST/PWA | FR-026, BR-002, DR-008, SECURITY-06, SECURITY-08 |
| US-029 | Consultar dados offline | P-01, P-02 | M-07 Synchronization | M-03 to M-06, PWA | FR-031, DR-010, NFR-009, SECURITY-01 |
| US-030 | Criar e editar trabalho offline | P-01, P-02 | M-07 Synchronization | M-03 Projects, M-04 Tasks, M-05 Collaboration, PWA | FR-032, FR-033, DR-010, NFR-011, PBT-R01 to PBT-R03, SECURITY-01, SECURITY-05 |
| US-031 | Sincronizar após reconexão | P-01, P-02 | M-07 Synchronization | M-01 Access, M-03 to M-05, M-09 Observability, REST/PWA | FR-033, FR-034, BR-008, NFR-009, NFR-011, PBT-R01, PBT-R02, PBT-R04, PBT-R05, SECURITY-15 |
| US-032 | Acompanhar e repetir uma sincronização | P-01, P-02 | M-07 Synchronization | M-09 Observability, PWA | FR-036, NFR-007, NFR-011, PBT-R01, PBT-R04, SECURITY-15 |
| US-033 | Preservar versões em conflito | P-01, P-02 | M-07 Synchronization | M-03 to M-05, M-09 Observability, PWA | FR-035, BR-008, BR-009, PBT-R01, PBT-R05, SECURITY-13, SECURITY-15 |
| US-034 | Atender direitos sobre dados pessoais | P-01, P-02 | M-08 Privacy | M-01 Access, M-02 to M-05 data providers, M-09 Observability, REST/PWA | DR-009, NFR-013 to NFR-016, SECURITY-08, SECURITY-13 |
| US-035 | Acompanhar eventos críticos de segurança | P-02 | M-09 Observability | M-01 Access, M-02 Workspace, delivery/deployment areas | NFR-015, SECURITY-02, SECURITY-03, SECURITY-13 to SECURITY-15 |

## Module Coverage Summary

| Primary module | Stories | Count |
|---|---|---:|
| M-01 Access | US-003 to US-006, US-028 | 5 |
| M-02 Workspace | US-001, US-002, US-007, US-008 | 4 |
| M-03 Projects | US-009 to US-012 | 4 |
| M-04 Tasks | US-013 to US-021 | 9 |
| M-05 Collaboration | US-026, US-027 | 2 |
| M-06 Queries | US-022 to US-025 | 4 |
| M-07 Synchronization | US-029 to US-033 | 5 |
| M-08 Privacy | US-034 | 1 |
| M-09 Observability | US-035 | 1 |
| **Total** | **US-001 to US-035** | **35** |

## Epic-to-Module Traceability

| Epic | Primary modules | Cross-cutting collaborators |
|---|---|---|
| EP-01 — Ingressar e acessar o workspace | M-01, M-02 | M-07, M-09, PWA and REST delivery |
| EP-02 — Organizar o trabalho em projetos | M-03 | M-01, M-04, M-06, M-09 and PWA |
| EP-03 — Registrar e estruturar tarefas | M-04 | M-01 to M-03, M-09 and PWA |
| EP-04 — Acompanhar e encontrar o trabalho | M-04, M-06 | M-01, M-03, M-07 and PWA |
| EP-05 — Colaborar com segurança | M-01, M-05 | M-02, M-04, M-09 and delivery |
| EP-06 — Trabalhar sem conexão e sincronizar | M-07 | M-01, M-03 to M-06, M-09 and PWA |
| EP-07 — Proteger dados e operar o workspace | M-08, M-09 | M-01 to M-05 and delivery/deployment |

## Persona Coverage

| Persona | Primary story participation | Module coverage |
|---|---|---|
| P-01 — Membro da Equipe | US-002 to US-005, US-008 to US-034 where member workflows apply | M-01 to M-08, with M-09 protecting operations indirectly |
| P-02 — Administrador | US-001, US-003 to US-035 where administration or ordinary use applies | M-01 to M-09 |

Both personas remain represented across their approved journeys. P-01 is the data subject in M-08; P-02 performs authorized administration and operational review.

## Requirement Coverage Check

| Requirement group | Primary story/module coverage |
|---|---|
| FR-001 to FR-006 | US-001 to US-007 in M-01 and M-02 |
| FR-007 to FR-011 | US-009 to US-012, US-020, US-022 and US-023 in M-03, M-04 and M-06 |
| FR-012 to FR-022 | US-013 to US-021 in M-04 |
| FR-023 to FR-026 | US-026 to US-028 in M-05 and M-01 |
| FR-027 to FR-030 | US-022 to US-025 in M-06 |
| FR-031 to FR-036 | US-029 to US-033 in M-07 |
| FR-037 and FR-038 | US-008 in M-02 with PWA/M-07 support |
| DR-001 to DR-010 | M-01 to M-08 through their mapped stories and owned data |
| NFR-001 to NFR-019 | UOW-01 constraints plus M-06 to M-09 specialist responsibility |
| SECURITY-01 to SECURITY-15 | All modules through mapped stories, transverse criteria and the security routing matrix |
| PBT-R01 to PBT-R08 | M-01, M-03 to M-07 and M-09, with UOW-01 test-support obligations |

## PBT Story Routing

| PBT requirement | Stories | Primary modules |
|---|---|---|
| PBT-R01 | US-014, US-016, US-020, US-021, US-025, US-030 to US-033 | M-04, M-06, M-07 |
| PBT-R02 | US-030, US-031 | M-07 |
| PBT-R03 | US-014, US-016, US-020, US-021, US-025, US-030 | M-04, M-06, M-07 |
| PBT-R04 | US-031, US-032 | M-07 |
| PBT-R05 | US-031 to US-033 | M-07 with models of M-03 to M-05 |
| PBT-R06 | All domain-generator consumers | M-01 to M-07 test support |
| PBT-R07 | All PBT suites | UOW-01 shared test support and CI planning |
| PBT-R08 | Every critical PBT-routed story | Owning module plus example-based regression suites |

## Mapping Validation Result

- Exactly 35 unique story rows are present, covering contiguous IDs US-001 through US-035.
- Every story has one and only one primary module.
- Primary module counts sum to 35.
- Every epic and both personas are represented.
- All approved requirement groups and extension obligations have an owning or collaborating boundary.
- No future-backlog item is incorrectly included in the MVP unit.
