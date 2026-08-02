# Requirements Clarification Questions

Foram identificadas ambiguidades e contradições nas respostas originais. Responda a todas as perguntas preenchendo a letra escolhida após a tag `[Answer]:`. Caso nenhuma alternativa represente sua decisão, escolha `X` e descreva a resposta.

## Question 1

Qual modelo de uso deve prevalecer, considerando que as respostas 1 e 2 indicam uso pessoal, enquanto as respostas 19, 22 e 40 indicam workspace e colaboração em equipe?

A) Uso estritamente pessoal; remover workspaces compartilhados, convites, menções e fluxos de equipe

B) Uso por uma pequena equipe em um workspace compartilhado, com usuários comuns e administrador

C) Uso pessoal e colaborativo; cada usuário possui espaço individual e pode participar de workspaces compartilhados

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 2

Qual combinação de plataformas e modo offline deve fazer parte da primeira versão, considerando o objetivo de um MVP rápido?

A) Aplicação web responsiva/PWA com criação e edição offline; aplicativos nativos ficam para uma versão futura

B) Aplicação web e aplicativos mobile nativos, todos com criação e edição offline desde a primeira versão

C) Aplicação web responsiva online; aplicativos mobile e modo offline ficam para versões futuras

D) Aplicação web e aplicativos mobile desde a primeira versão; modo offline fica para uma versão futura

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3

Quais dados devem ser persistidos, considerando que as funcionalidades escolhidas incluem workspaces, subtarefas, links anexados, notificações e histórico, mas a resposta 26 não inclui essas entidades?

A) Persistir todas as entidades necessárias às funcionalidades selecionadas: usuários, workspaces, projetos, quadros, tarefas, subtarefas, comentários, links anexados, notificações, histórico e configurações de integração

B) Persistir apenas usuários, projetos, tarefas e comentários; adiar as funcionalidades que dependem das demais entidades

C) Persistir o conjunto principal e descrever após `[Answer]:` quais entidades ou funcionalidades serão adiadas

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 4

Qual é a stack técnica específica mencionada na resposta 37?

A) TypeScript, React, React Native, Node.js/NestJS e PostgreSQL

B) Java, Spring Boot, React, React Native e PostgreSQL

C) C#/.NET, React, React Native e PostgreSQL

D) Python, FastAPI, React, React Native e PostgreSQL

X) Other (please describe the complete stack after [Answer]: tag below)

[Answer]: A

## Question 5

Como a implantação local ou em intranet deve permitir API pública, webhooks e integrações externas?

A) O ambiente terá acesso controlado pela internet para receber chamadas de API e webhooks externos

B) O ambiente será estritamente interno; integrações usarão somente conexões de saída e não haverá API pública nem webhooks de entrada

C) A aplicação ficará na rede interna, com um gateway exposto e protegido para API e webhooks

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 6

Como o escopo amplo selecionado deve ser conciliado com a restrição de MVP rápido e escopo reduzido?

A) Todas as funcionalidades selecionadas são obrigatórias na primeira versão, mesmo que o prazo do MVP aumente

B) Priorizar colaboração, Kanban e gestão de tarefas; adiar integrações externas, importação/exportação avançada, dashboards customizáveis, recorrência e demais itens não essenciais

C) Manter um lançamento em fases e descrever após `[Answer]:` o conteúdo obrigatório da primeira fase

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 7

Qual método complementar ao login por email e senha deve ser usado na primeira versão?

A) Login social com Google e Microsoft

B) SSO corporativo via OIDC ou SAML

C) Login social e SSO corporativo

D) Somente email e senha na primeira versão

X) Other (please describe providers or protocols after [Answer]: tag below)

[Answer]: A

## Question 8

Como deve funcionar a exigência de revisão antes da conclusão de uma tarefa?

A) Todas as tarefas devem passar por revisão

B) A revisão é habilitada individualmente em cada tarefa

C) A revisão é uma política configurável por projeto ou quadro

X) Other (please describe after [Answer]: tag below)

[Answer]: B
