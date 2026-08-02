# Inception de um sistema de gerenciamento de tarefas com Codex

Este repositório registra um experimento de desenvolvimento orientado por IA: a fase de **Inception** de um projeto greenfield para gerenciamento de tarefas, conduzida com o Codex e o workflow AI-DLC.

O trabalho transforma uma ideia inicial em requisitos rastreáveis, personas, User Stories e decisões de arquitetura. Nenhum código de aplicação foi criado.

## Uma abertura mais precisa para o artigo

O texto original está claro e funciona como introdução. Uma versão ligeiramente mais fluida e precisa seria:

> Neste artigo, vamos acompanhar a fase de Inception de um projeto greenfield — um sistema de gerenciamento de tarefas — usando o Codex. O objetivo é transformar uma ideia inicial em requisitos, personas e User Stories planejadas e validadas, sem iniciar a implementação.

Há uma distinção importante: o recorte acima termina nas User Stories, enquanto o repositório avançou também pelo Workflow Planning, Application Design e Units Generation. Para manter o artigo fiel ao objetivo declarado, esses artefatos posteriores podem ser apresentados como um epílogo ou como material complementar.

## O que foi proposto

O produto planejado é uma aplicação web responsiva e instalável como PWA para uma pequena equipe. O MVP inclui:

- autenticação local e social;
- projetos e quadro Kanban;
- tarefas, subtarefas, responsáveis, prioridades e datas;
- comentários e menções;
- visualizações em lista, Kanban e calendário;
- busca, filtros e ordenação;
- trabalho offline com sincronização e tratamento de conflitos;
- interface em português e inglês;
- controles de segurança e privacidade compatíveis com o contexto da LGPD.

A stack definida para etapas futuras usa React e TypeScript na PWA, NestJS e Node.js no backend, PostgreSQL como persistência principal e IndexedDB para os dados locais do cliente. Essas escolhas são decisões de planejamento; as dependências ainda não foram instaladas.

## Como a Inception foi conduzida

### 1. Detecção do workspace

O Codex verificou que não existia código de aplicação nem um sistema anterior a ser analisado. O projeto foi classificado como **greenfield**, portanto a etapa de engenharia reversa foi corretamente dispensada.

### 2. Análise de requisitos

A ideia inicial foi detalhada por meio de perguntas e esclarecimentos. O resultado separa escopo do MVP, backlog futuro, requisitos funcionais, regras de negócio, requisitos de dados, requisitos não funcionais e critérios de aceitação.

Esse estágio foi especialmente útil para revelar que o produto não é apenas um CRUD simples. Operação offline, sincronização, autenticação federada, LGPD e controles obrigatórios de segurança elevam significativamente a complexidade e o risco do MVP.

Documento principal: [requisitos](aidlc-docs/inception/requirements/requirements.md).

### 3. Personas e User Stories

Foram definidas duas personas:

- **P-01 — Membro da Equipe**, que organiza e acompanha o trabalho;
- **P-02 — Administrador**, que também gerencia acesso, usuários e controles operacionais.

Os requisitos foram convertidos em **35 User Stories**, organizadas em **7 épicos**. Cada história contém critérios de aceitação e cenários relevantes, incluindo caminhos de erro, autorização, sincronização e segurança. Também foi feita uma validação INVEST e uma matriz de rastreabilidade entre histórias e requisitos.

Este é o ponto de corte mais coerente para o artigo descrito na introdução.

Documentos principais:

- [plano de geração das histórias](aidlc-docs/inception/plans/story-generation-plan.md);
- [personas](aidlc-docs/inception/user-stories/personas.md);
- [User Stories](aidlc-docs/inception/user-stories/stories.md).

### 4. Planejamento posterior ao recorte do artigo

O experimento continuou sem entrar em implementação. O workflow definiu uma arquitetura de monólito modular em monorepo, baseada em Clean Architecture, com:

- 14 componentes;
- 9 serviços de aplicação;
- uma única unidade implantável, `UOW-01 — Task Management Platform`;
- 9 módulos de capacidade: Access, Workspace, Projects, Tasks, Collaboration, Queries, Synchronization, Privacy e Observability;
- mapeamento das 35 histórias para um único módulo primário por história;
- regras explícitas de dependência, propriedade de dados, segurança e testes baseados em propriedades.

Documentos principais:

- [plano de execução](aidlc-docs/inception/plans/execution-plan.md);
- [visão geral do Application Design](aidlc-docs/inception/application-design/application-design.md);
- [definição da unidade de trabalho](aidlc-docs/inception/application-design/unit-of-work.md);
- [dependências entre módulos](aidlc-docs/inception/application-design/unit-of-work-dependency.md);
- [mapeamento das histórias](aidlc-docs/inception/application-design/unit-of-work-story-map.md).

## Avaliação do trabalho

### O que funcionou bem

- **Rastreabilidade:** requisitos, personas, histórias, componentes e módulos possuem vínculos explícitos.
- **Decisões registradas:** o processo preserva respostas, aprovações e limites de autorização, reduzindo decisões implícitas.
- **Separação entre escopo atual e futuro:** recursos adiados foram mantidos fora do MVP, em vez de desaparecerem da discussão.
- **Tratamento de riscos desde o início:** segurança, privacidade, sincronização e testes baseados em propriedades aparecem antes da implementação.
- **Gates de aprovação:** o Codex não recebeu autorização para gerar código e respeitou esse limite.

### Pontos de atenção

- **O MVP continua ambicioso:** PWA offline, resolução de conflitos, login social, MFA, LGPD e observabilidade representam um volume considerável para uma pequena equipe.
- **A documentação é extensa:** a rastreabilidade ajuda em um projeto de maior risco, mas parte do material pode ser condensada para leitores interessados apenas no recorte do artigo.
- **Algumas decisões ainda precisam de validação prática:** arquitetura e contratos foram planejados, mas ainda não passaram por protótipos, testes de integração ou operação real.
- **Planejamento não equivale a produto pronto:** os artefatos reduzem incerteza, mas não comprovam usabilidade, desempenho, segurança ou viabilidade operacional.

## Estado atual

O repositório contém somente documentação. Não existem arquivos de aplicação, dependências instaladas, banco de dados, infraestrutura ou testes executáveis.

A etapa Units Generation produziu seus artefatos e aguarda aprovação explícita. A fase de Construction não foi iniciada. Portanto, o experimento mantém a promessa central: explorar e avaliar o planejamento com o Codex sem começar a implementação.

O histórico completo das decisões pode ser consultado em [audit.md](aidlc-docs/audit.md), e o estado do workflow está em [aidlc-state.md](aidlc-docs/aidlc-state.md).

## Conclusão

O resultado mostra que o Codex pode atuar como facilitador de Inception, ajudando a transformar uma solicitação curta em um conjunto estruturado e rastreável de decisões. O maior valor não está em produzir muitos documentos, mas em tornar visíveis as perguntas, contradições, escolhas e limites antes de escrever código.

Para o artigo, o fechamento nas User Stories forma uma narrativa completa. Os artefatos de arquitetura e unidades de trabalho podem servir como continuação, mostrando como o mesmo contexto seria preparado para a fase de Construction sem que a implementação fosse iniciada.
