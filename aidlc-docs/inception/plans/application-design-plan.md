# Application Design Plan

## Status

- **Stage**: INCEPTION — Application Design
- **Depth**: Comprehensive
- **Status**: Artefatos gerados e validados; aguardando aprovação explícita
- **Implementation Gate**: Nenhum código será criado nesta etapa.
- **Artifact Gate**: Os artefatos finais de design serão gerados somente após todas as respostas serem validadas.

## Contexto aprovado

- PWA React/TypeScript e API interna NestJS/TypeScript
- PostgreSQL como persistência principal
- Um workspace lógico para até 10 usuários
- Autenticação por email e senha, Google e Microsoft
- Papéis Membro e Administrador, com MFA administrativo
- Projetos, Kanban, tarefas, comentários e colaboração
- Operação offline com fila, sincronização idempotente e preservação de conflitos
- Implantação local ou em intranet
- Security Baseline e Property-Based Testing habilitados

## Design Scope

O Application Design definirá componentes de alto nível, interfaces, serviços de aplicação, métodos e dependências. Regras algorítmicas, modelos físicos, protocolos detalhados e decisões de infraestrutura serão aprofundados em Units Generation e nos estágios de Construction.

## Design Questions

### Question 1

Qual estilo arquitetural deve orientar o backend do MVP?

A) Monólito modular com limites explícitos entre domínios e dependências internas controladas

B) Microsserviços independentes desde a primeira versão

C) Aplicação em camadas tradicional, sem módulos de domínio explícitos

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 2

Como os projetos da PWA, API e bibliotecas compartilhadas devem ser organizados?

A) Monorepo com aplicações separadas e pacotes compartilhados com dependências direcionais

B) Repositórios independentes para frontend e backend

C) Um único projeto sem separação entre aplicações e pacotes

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 3

Qual estilo de contrato deve ser usado entre a PWA e a API interna?

A) REST com recursos versionados, DTOs explícitos e contrato OpenAPI

B) GraphQL com schema tipado

C) RPC tipado específico da stack

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 4

Qual padrão deve organizar as dependências dentro do backend?

A) Arquitetura hexagonal: domínio e casos de uso no centro, com adapters para HTTP, banco, identidade e observabilidade

B) Clean Architecture com camadas rígidas de entidades, casos de uso, adapters e frameworks

C) Controllers chamando repositórios diretamente, com serviços apenas quando necessário

X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 5

Como os módulos internos devem se comunicar no monólito?

A) Chamadas síncronas por interfaces públicas e eventos de domínio em processo para efeitos secundários

B) Somente chamadas síncronas diretas entre serviços

C) Mensageria assíncrona com broker desde o MVP

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 6

Como autenticação e sessão devem ser expostas à PWA?

A) Sessão de servidor com cookie Secure, HttpOnly e SameSite; provedores sociais convergem para a mesma sessão

B) Tokens de acesso e renovação mantidos pelo cliente

C) Apenas tokens emitidos pelos provedores Google e Microsoft, sem sessão local

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 7

Qual armazenamento local deve sustentar dados offline e a fila de operações da PWA?

A) IndexedDB por meio de um adapter dedicado, com schema versionado

B) LocalStorage para dados e fila

C) Cache do Service Worker sem banco local estruturado

X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 8

Qual contrato de sincronização deve orientar os componentes de offline e backend?

A) Log de operações com ID idempotente, versão base do recurso e resposta individual por operação

B) Envio periódico de snapshots completos de todos os dados locais

C) Sincronização por recurso, sem fila comum nem identificador idempotente

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 9

Como consultas para Kanban, lista e calendário devem ser organizadas?

A) Um componente de consulta compartilhado produz modelos de leitura consistentes para as três visualizações

B) Cada visualização possui consultas e regras independentes

C) A PWA baixa todas as tarefas e constrói sempre as visualizações localmente

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 10

Como auditoria de segurança e observabilidade devem se relacionar com os módulos funcionais?

A) Interfaces transversais dedicadas; módulos emitem eventos estruturados sem conhecer o destino de logs ou alertas

B) Cada módulo grava diretamente em arquivos ou serviços de log

C) Somente o gateway registra eventos; módulos funcionais não emitem auditoria

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 11

A resposta 7 escolheu LocalStorage para dados offline e fila de operações. Essa escolha não oferece armazenamento estruturado, transações ou versionamento de schema adequados aos requisitos FR-031 a FR-036 e dificulta o atendimento de DR-010 e SECURITY-01. Qual alternativa deve prevalecer?

A) Usar IndexedDB por meio de adapter dedicado e schema versionado para dados offline e fila; limitar LocalStorage a preferências não sensíveis

B) Usar IndexedDB para todos os dados locais, inclusive preferências, sem usar LocalStorage

C) Remover criação e edição offline do MVP e manter somente cache temporário de leitura, reconhecendo que isso exige alterar os requisitos aprovados

X) Other (please describe a structured, transactional and SECURITY-01-compliant storage approach after [Answer]: tag below)

[Answer]: B

## Execution Checklist

- [x] Validar todas as respostas e resolver ambiguidades ou contradições.
- [x] Confirmar limites arquiteturais e comunicação entre componentes.
- [x] Gerar `aidlc-docs/inception/application-design/components.md` com componentes, responsabilidades e interfaces.
- [x] Gerar `aidlc-docs/inception/application-design/component-methods.md` com assinaturas, entradas, saídas e propósito de alto nível.
- [x] Gerar `aidlc-docs/inception/application-design/services.md` com serviços e padrões de orquestração.
- [x] Gerar `aidlc-docs/inception/application-design/component-dependency.md` com matriz de dependências, comunicação e fluxos de dados.
- [x] Gerar `aidlc-docs/inception/application-design/application-design.md` consolidando os artefatos.
- [x] Mapear componentes a requisitos, histórias e personas.
- [x] Validar diagramas Mermaid e fornecer alternativas textuais.
- [x] Validar completude, consistência e Markdown.
- [x] Avaliar SECURITY-01 a SECURITY-15 e resolver achados bloqueantes.
- [x] Registrar PBT como N/A nesta etapa e preservar o roteamento futuro.
- [x] Atualizar imediatamente os checkboxes concluídos.
- [x] Atualizar `aidlc-docs/aidlc-state.md` e `aidlc-docs/audit.md`.

## Mandatory Artifacts

- [x] Generate `components.md` with component definitions and high-level responsibilities.
- [x] Generate `component-methods.md` with method signatures.
- [x] Generate `services.md` with service definitions and orchestration patterns.
- [x] Generate `component-dependency.md` with dependency relationships and communication patterns.
- [x] Generate consolidated `application-design.md`.
- [x] Validate design completeness and consistency.

## Extension Compliance — Planning

| Extension              | Status    | Rationale                                                                                                                                                                  |
| ---------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Security Baseline      | Compliant | As perguntas e o checklist cobrem módulos dedicados de segurança, sessão, autorização, validação, auditoria, observabilidade, rede e tratamento de falhas.                 |
| Property-Based Testing | N/A       | A matriz PBT não aplica regras bloqueantes ao Application Design; o roteamento para Functional Design, NFR Requirements, Code Generation e Build and Test será preservado. |
| Resiliency Baseline    | Disabled  | Extensão desabilitada em Requirements Analysis.                                                                                                                            |
