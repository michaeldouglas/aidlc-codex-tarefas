# Application Design — Sistema de Gerenciamento de Tarefas

## Status

- **Fase**: Inception — Application Design
- **Profundidade**: Abrangente
- **Situação**: Design consolidado e aprovado em 2026-08-02
- **Implementação**: Não iniciada e não autorizada nesta etapa

## Visão geral

A solução será uma PWA React/TypeScript e uma API NestJS/TypeScript organizadas em monorepo. O backend será um monólito modular, com Clean Architecture e limites explícitos entre domínio, casos de uso, adaptadores e frameworks. PostgreSQL será a fonte canônica; IndexedDB, acessado somente por um adaptador versionado, será a única persistência no cliente.

A API interna usará REST versionado em `/v1`, DTOs explícitos e contrato OpenAPI. Chamadas funcionais entre módulos serão síncronas por interfaces públicas; eventos de domínio em processo atenderão apenas efeitos secundários. Não haverá broker de mensagens no MVP.

## Decisões arquiteturais aprovadas

| Tema | Decisão | Consequência de design |
|---|---|---|
| Estilo do backend | Monólito modular | Implantação simples, com fronteiras internas verificáveis |
| Organização | Monorepo | PWA, API e pacotes compartilhados com dependências direcionais |
| Contrato cliente-servidor | REST `/v1`, DTOs e OpenAPI | Contrato explícito, validável e evolutivo |
| Dependências internas | Clean Architecture | Domínio e casos de uso independem de NestJS, banco e provedores |
| Comunicação modular | Interfaces síncronas e eventos em processo | Operações primárias previsíveis; efeitos secundários desacoplados |
| Sessão | Sessão de servidor e cookie `Secure`, `HttpOnly` e `SameSite` | Tokens não ficam sob controle da aplicação cliente |
| Persistência cliente | Apenas IndexedDB | Dados, preferências e fila usam transações e schema versionado |
| Sincronização | Log de operações idempotentes e versionadas | Repetição segura, resultado por operação e conflito explícito |
| Consultas | Modelos de leitura compartilhados | Kanban, lista e calendário preservam as mesmas regras |
| Auditoria | Portas transversais estruturadas | Módulos não conhecem destinos de logs, métricas ou alertas |

## Componentes

O desenho define 14 componentes. Suas responsabilidades, interfaces e exclusões estão detalhadas em [components.md](components.md).

| ID | Componente | Responsabilidade central |
|---|---|---|
| C-01 | PWA Experience | Jornadas responsivas, bilíngues, acessíveis e estados de sincronização |
| C-02 | Offline Data and Sync Client | IndexedDB, fila local e coordenação de sincronização no cliente |
| C-03 | Internal REST API | Contrato HTTP, validação, controles de acesso e tradução de DTOs |
| C-04 | Identity and Access | Autenticação, sessão, MFA e autorização |
| C-05 | Workspace Administration | Convites, membros, contas e papéis |
| C-06 | Project Management | Ciclo de vida de projetos e estrutura do Kanban |
| C-07 | Task Workflow | Tarefas, subtarefas, transições, atribuição e lixeira |
| C-08 | Collaboration | Comentários, menções e eventos colaborativos |
| C-09 | Query and Read Models | Kanban, lista, calendário, busca, filtros e ordenação |
| C-10 | Sync Coordination | Aplicação idempotente, versões e conflitos no servidor |
| C-11 | Privacy and Data Rights | Solicitações verificadas relacionadas à LGPD |
| C-12 | Persistence Adapters | Repositórios, transações e persistência canônica |
| C-13 | Audit and Observability | Logs, métricas, rastreamento, auditoria e alertas |
| C-14 | External Identity Adapters | Integrações isoladas com Google e Microsoft |

## Serviços de aplicação

Os nove serviços abaixo orquestram os casos de uso sem transferir regras de domínio para controllers ou adaptadores. Contratos, transações, eventos e falhas estão detalhados em [services.md](services.md).

| ID | Serviço | Componentes principais |
|---|---|---|
| S-01 | Access Service | C-03, C-04, C-14 |
| S-02 | Workspace Administration Service | C-04, C-05, C-12, C-13 |
| S-03 | Project Service | C-04, C-06, C-12, C-13 |
| S-04 | Task Service | C-04, C-06, C-07, C-12, C-13 |
| S-05 | Collaboration Service | C-04, C-08, C-12, C-13 |
| S-06 | Unified Query Service | C-04, C-09, C-12 |
| S-07 | Synchronization Service | C-04, C-06 a C-10, C-12, C-13 |
| S-08 | Privacy Service | C-04, C-11, C-12, C-13 |
| S-09 | Security and Observability Service | C-03, C-04, C-13 |

## Contratos de métodos

As assinaturas conceituais em TypeScript, entradas, saídas e propósitos dos 14 componentes estão em [component-methods.md](component-methods.md). Elas definem limites de design, não código de produção. Regras algorítmicas, modelos físicos e tratamento detalhado de cada caso serão refinados nas etapas de Construction aplicáveis.

Todos os comandos mutáveis carregam identidade e contexto de correlação; consultas recebem escopo de autorização; resultados esperados usam tipos explícitos. Exceções ficam reservadas a falhas inesperadas e são convertidas pelo tratador global em respostas genéricas.

## Dependências e fluxos

A direção permitida é `Frameworks/Drivers -> Interface Adapters -> Application Use Cases -> Domain`. Dependências inversas usam portas; módulos funcionais não acessam diretamente controllers, ORM, PostgreSQL, IndexedDB, provedores sociais ou destinos de observabilidade.

O fluxo offline preserva a seguinte autoridade:

1. C-01 solicita uma alteração a C-02.
2. C-02 grava projeção e operação na mesma transação IndexedDB.
3. Após reconexão, C-02 envia operações com ID idempotente e versão base a C-03.
4. C-03 autentica e encaminha o lote a C-10.
5. C-10 autoriza cada operação e usa os mesmos casos de uso empregados online.
6. C-12 confirma o estado canônico e o recibo idempotente em transação.
7. C-10 devolve resultado individual; conflitos preservam cópia local identificável.

A matriz completa, as dependências proibidas e os diagramas Mermaid com alternativas textuais estão em [component-dependency.md](component-dependency.md).

## Rastreabilidade consolidada

| Escopo | Componentes | Serviços | Histórias | Personas |
|---|---|---|---|---|
| Identidade, ingresso e administração | C-03 a C-05, C-14 | S-01, S-02 | US-001 a US-008 | P-01, P-02 |
| Projetos e Kanban | C-01, C-03, C-06, C-09 | S-03, S-06 | US-009 a US-012, US-020 | P-01, P-02 |
| Tarefas e organização | C-01, C-03, C-07, C-09 | S-04, S-06 | US-013 a US-025 | P-01, P-02 |
| Colaboração | C-01, C-03, C-08, C-13 | S-05, S-09 | US-026 a US-028 | P-01, P-02 |
| Offline e sincronização | C-01 a C-03, C-07, C-09, C-10, C-12 | S-04, S-06, S-07 | US-029 a US-033 | P-01, P-02 |
| Privacidade e operação segura | C-03, C-04, C-11 a C-13 | S-08, S-09 | US-034, US-035 | P-02; P-01 como titular |

| Requisitos | Cobertura arquitetural |
|---|---|
| FR-001 a FR-006 | C-03, C-04, C-05, C-14; S-01 e S-02 |
| FR-007 a FR-011 | C-01, C-03, C-06, C-09; S-03 e S-06 |
| FR-012 a FR-022 | C-01, C-03, C-07, C-09; S-04 e S-06 |
| FR-023 a FR-026 | C-01, C-03, C-08, C-13; S-05 e S-09 |
| FR-027 a FR-030 | C-01, C-03, C-09; S-06 |
| FR-031 a FR-036 | C-01, C-02, C-03, C-07, C-09, C-10, C-12; S-07 |
| FR-037 e FR-038 | C-01 e C-02 |
| DR-001 a DR-010 | C-02 e C-12, acessados por portas dos componentes proprietários |
| NFR-001 a NFR-019 | Separação PWA/API, limites modulares, consultas, sincronização, privacidade e observabilidade |

## Regras transversais

- A autorização é aplicada no servidor e nega acesso por padrão; ocultação na interface não é controle de segurança.
- Toda mutação online ou sincronizada usa o mesmo caso de uso e as mesmas regras de domínio.
- Transações pertencem ao serviço de aplicação que coordena a mudança; eventos secundários só são publicados após confirmação.
- O estado do PostgreSQL é canônico. IndexedDB mantém projeções e alterações provisórias, nunca autoridade de autorização.
- Erros públicos são estáveis e genéricos; detalhes ficam em telemetria protegida e correlacionada.
- Interfaces externas e persistências são adaptadores substituíveis, sem dependência no domínio.

## Conformidade das extensões

### Security Baseline

| Regra | Status no design | Evidência e encaminhamento |
|---|---|---|
| SECURITY-01 | Compliant | C-02 prevê armazenamento local protegido e C-12 abstrai criptografia de persistências; TLS e chaves serão especificados no NFR/Infrastructure Design. |
| SECURITY-02 | Compliant | C-13 oferece porta de log de acesso; proxy e retenção serão definidos no Infrastructure Design. |
| SECURITY-03 | Compliant | C-13 centraliza logs estruturados, correlação e redação de segredos e dados desnecessários. |
| SECURITY-04 | Compliant | C-03 é o ponto de aplicação dos cabeçalhos; política exata será detalhada no NFR Design. |
| SECURITY-05 | Compliant | C-03 valida entrada e payload; C-12 exige consultas parametrizadas. |
| SECURITY-06 | Compliant | C-04 centraliza políticas de menor privilégio; identidades técnicas serão mapeadas no Infrastructure Design. |
| SECURITY-07 | Compliant | As fronteiras separam PWA, API e banco; regras deny-by-default e portas serão detalhadas no Infrastructure Design. |
| SECURITY-08 | Compliant | C-03 e C-04 autenticam e autorizam rota e recurso no servidor, com CORS explícito. |
| SECURITY-09 | Compliant | C-03 retorna erros seguros; endurecimento de imagens, versões e serviços será detalhado no Infrastructure Design. |
| SECURITY-10 | Compliant | A organização em monorepo admite lockfile, análise e SBOM; controles entram em Code Generation e Build and Test. |
| SECURITY-11 | Compliant | C-04 é o módulo dedicado e C-03 aplica rate limiting e controles contra abuso. |
| SECURITY-12 | Compliant | C-04 concentra senha adaptativa, verificação de comprometimento, sessão segura, MFA, força bruta e segredos externos. |
| SECURITY-13 | Compliant | C-03 valida desserialização; C-13 registra alterações críticas; integridade da cadeia será verificada em Build and Test. |
| SECURITY-14 | Compliant | C-04 emite eventos relevantes e C-13 oferece auditoria resistente a alteração, alertas, métricas e retenção. |
| SECURITY-15 | Compliant | C-14 trata falhas externas e C-03 possui limite de exceção global, negação segura e respostas genéricas. |

Não há achados bloqueantes de segurança nesta etapa. Itens de configuração ou implementação continuam obrigatórios nas etapas indicadas; “Compliant” aqui significa que o design fornece fronteira, responsabilidade e encaminhamento verificáveis.

### Property-Based Testing

**N/A nesta etapa**: Application Design não contém regra PBT bloqueante. O desenho preserva os pontos de teste para invariantes de hierarquia e transição em C-07, idempotência e conflitos em C-10, persistência em C-02/C-12 e autorização em C-04. PBT-R01 a PBT-R08 serão refinados em Functional Design, NFR Requirements, Code Generation e Build and Test.

### Resiliency Baseline

**Disabled**: extensão desabilitada por decisão aprovada na Requirements Analysis; nenhuma regra dessa extensão foi aplicada.

## Validação de completude e consistência

- Os cinco artefatos obrigatórios estão definidos e se referenciam sem responsabilidades conflitantes.
- Todos os grupos FR-001 a FR-038, DR-001 a DR-010 e NFR-001 a NFR-019 possuem cobertura arquitetural.
- As 35 histórias, os sete epics e as duas personas têm componentes e serviços correspondentes.
- A escolha inicial de LocalStorage foi substituída explicitamente por IndexedDB como armazenamento local único, eliminando a contradição com offline, transações e segurança.
- Os diagramas Mermaid têm alternativas textuais e foram validados quanto a cercas, direção e sintaxe estrutural.
- Não há decisão aberta que impeça Units Generation; detalhes de modelo, algoritmos, NFR e infraestrutura permanecem corretamente encaminhados para etapas posteriores.

## Artefatos obrigatórios

- [components.md](components.md)
- [component-methods.md](component-methods.md)
- [services.md](services.md)
- [component-dependency.md](component-dependency.md)
- `application-design.md` — este documento consolidado

## Gate de aprovação

O Application Design foi aprovado explicitamente e o fluxo avançou para Units Generation. Essa aprovação não autoriza criação de código, dependências ou infraestrutura.
