# Requisitos do Sistema de Gerenciamento de Tarefas

## Status do documento

- **Fase**: INCEPTION
- **Etapa**: Requirements Analysis
- **Profundidade**: Comprehensive
- **Status**: Aprovado
- **Tipo de projeto**: Greenfield
- **Código de aplicação**: Não iniciado

## Análise de intenção

### Solicitação

Criar um sistema de gerenciamento de tarefas para uma pequena equipe, com foco em colaboração, organização visual por Kanban e acompanhamento da execução. A primeira entrega deve ser um MVP funcional para uso real, executado como aplicação web responsiva/PWA em ambiente local ou intranet.

### Classificação

- **Tipo de solicitação**: Novo projeto
- **Escopo estimado**: Sistema completo com frontend, backend, persistência e autenticação
- **Complexidade estimada**: Alta, devido a colaboração, operação offline, sincronização, autenticação federada, LGPD e regras obrigatórias de segurança
- **Usuários principais**: Membros de uma pequena equipe e administradores
- **Volume inicial**: Até 10 usuários e poucas centenas de tarefas

## Objetivos do produto

1. Permitir que uma pequena equipe planeje projetos e acompanhe tarefas em um quadro Kanban compartilhado.
2. Permitir que usuários criem, organizem, atribuam, revisem e concluam tarefas com baixo atrito.
3. Disponibilizar uma experiência web responsiva instalável como PWA, com criação e edição offline e sincronização posterior.
4. Operar em ambiente local ou intranet, sem API pública nem webhooks de entrada na primeira versão.
5. Atender controles intermediários de segurança e às obrigações aplicáveis da LGPD.

## Escopo da primeira versão

### Incluído

- Aplicação web responsiva e instalável como PWA
- Um workspace lógico compartilhado por implantação
- Usuários comuns e administradores
- Autenticação por email e senha
- Login social com Google e Microsoft
- Projetos representados visualmente por quadros Kanban
- Status fixos: Backlog, A Fazer, Em Andamento, Em Revisão e Concluída
- Tarefas e subtarefas
- Prioridades Baixa, Média e Alta
- Datas de início e vencimento
- Responsáveis, etiquetas globais simples e links externos
- Comentários com menções a usuários
- Revisão opcional habilitada por tarefa
- Visualizações em lista, Kanban e calendário
- Busca, filtros e ordenação
- Convite ou ingresso por link compartilhável controlado
- Operação offline para criação e edição, com sincronização posterior
- Interface em português e inglês

### Adiado

- Aplicativos mobile nativos em React Native
- Tarefas recorrentes
- Upload e armazenamento de arquivos
- Histórico persistente detalhado de alterações
- Central persistente de notificações
- Dashboards customizáveis e relatórios avançados
- Importação e exportação em CSV, Excel ou JSON
- Integrações com GitHub, Jira, Trello e ferramentas similares
- API pública
- Webhooks de entrada
- SSO corporativo via OIDC ou SAML
- Configuração dinâmica de status, papéis, permissões e múltiplos workspaces
- Certificação de acessibilidade WCAG 2.2 AA

## Requisitos funcionais

### Identidade e acesso

- **FR-001**: O sistema deve permitir autenticação por email e senha.
- **FR-002**: O sistema deve permitir login social com Google e Microsoft.
- **FR-003**: O sistema deve distinguir os papéis Usuário e Administrador.
- **FR-004**: O administrador deve poder criar, ativar, desativar e administrar usuários.
- **FR-005**: O sistema deve permitir ingresso controlado no workspace por link compartilhável, com validade e uso controlados.
- **FR-006**: Todo usuário autenticado deve pertencer ao único workspace lógico da implantação.

### Projetos e Kanban

- **FR-007**: Usuários autorizados devem poder criar, visualizar, editar e arquivar projetos.
- **FR-008**: Cada projeto deve possuir um quadro Kanban.
- **FR-009**: O quadro deve usar os status Backlog, A Fazer, Em Andamento, Em Revisão e Concluída.
- **FR-010**: O usuário deve poder mover tarefas entre os status por interação direta no quadro.
- **FR-011**: O sistema deve oferecer visualizações em lista, Kanban e calendário sobre o mesmo conjunto de tarefas.

### Tarefas

- **FR-012**: Usuários autorizados devem poder criar, visualizar, editar e excluir tarefas.
- **FR-013**: Uma tarefa deve conter título, descrição, status, prioridade, responsável, projeto, etiquetas, data de início e data de vencimento.
- **FR-014**: Uma tarefa pode conter links externos, comentários e subtarefas.
- **FR-015**: As prioridades permitidas devem ser Baixa, Média e Alta.
- **FR-016**: Uma subtarefa deve ser persistida como tarefa relacionada a uma tarefa pai.
- **FR-017**: O sistema deve impedir ciclos na hierarquia de tarefas e subtarefas.
- **FR-018**: O sistema deve permitir etiquetas globais simples, armazenadas como valores associados às tarefas.
- **FR-019**: O usuário deve poder atribuir uma tarefa a um usuário ativo do workspace.
- **FR-020**: O sistema deve permitir marcar individualmente uma tarefa como sujeita a revisão.
- **FR-021**: Uma tarefa sujeita a revisão não pode ir diretamente de Em Andamento para Concluída; deve passar por Em Revisão.
- **FR-022**: Uma tarefa sem exigência de revisão pode ser concluída diretamente.

### Comentários e colaboração

- **FR-023**: Usuários autorizados devem poder adicionar comentários em tarefas.
- **FR-024**: Comentários devem permitir menções a usuários ativos.
- **FR-025**: O sistema deve informar na interface quando um usuário for mencionado durante uma sessão ativa; uma central persistente de notificações fica fora do MVP.
- **FR-026**: Apenas usuários pertencentes ao workspace podem visualizar projetos, tarefas e comentários.

### Busca e organização

- **FR-027**: O sistema deve permitir busca textual por título e descrição de tarefa.
- **FR-028**: O sistema deve permitir filtros por status, prioridade, responsável, etiqueta, intervalo de datas e projeto.
- **FR-029**: O sistema deve permitir ordenação por título, prioridade, data de início, data de vencimento e atualização.
- **FR-030**: A visualização de calendário deve posicionar tarefas conforme suas datas de início e vencimento.

### Operação offline e sincronização

- **FR-031**: A PWA deve permitir consultar dados previamente sincronizados enquanto estiver offline.
- **FR-032**: A PWA deve permitir criar e editar projetos, tarefas e comentários enquanto estiver offline.
- **FR-033**: Operações offline devem ser mantidas localmente em uma fila até a reconexão.
- **FR-034**: Após a reconexão, o sistema deve sincronizar automaticamente as operações pendentes.
- **FR-035**: Conflitos de edição devem ser detectados e apresentados ao usuário, sem perda silenciosa de dados.
- **FR-036**: O usuário deve poder identificar o estado de sincronização e tentar novamente uma operação que falhou.

### Idiomas

- **FR-037**: A interface deve estar disponível em português e inglês.
- **FR-038**: O usuário deve poder selecionar o idioma da interface.

## Regras de negócio

- **BR-001**: A implantação atende a um único workspace lógico.
- **BR-002**: Todo recurso de negócio pertence implicitamente ao workspace da implantação.
- **BR-003**: Somente administradores podem administrar usuários e links de ingresso.
- **BR-004**: Tarefas só podem ser atribuídas a usuários ativos.
- **BR-005**: As transições de status devem respeitar a exigência opcional de revisão da tarefa.
- **BR-006**: A data de vencimento não pode ser anterior à data de início.
- **BR-007**: A exclusão de projeto deve exigir confirmação e não pode deixar tarefas órfãs.
- **BR-008**: Dados sincronizados devem preservar a autoria e a ordem causal das alterações sempre que possível.
- **BR-009**: Em conflitos não resolvidos automaticamente, nenhuma versão deve ser descartada silenciosamente.

## Requisitos de dados

### Agregados persistidos no MVP

- **DR-001 — Usuário**: identidade, nome, email, papel, estado, idioma, credenciais locais quando aplicável e vínculos com provedores sociais.
- **DR-002 — Projeto**: identificação, nome, descrição, estado de arquivamento e metadados do quadro Kanban.
- **DR-003 — Tarefa**: campos funcionais, relação opcional com tarefa pai, etiquetas e links externos como valores internos do agregado.
- **DR-004 — Comentário**: conteúdo, autor, tarefa, menções e timestamps.

### Restrições de dados

- **DR-005**: O workspace é uma configuração lógica única da implantação, não um agregado persistido independente no MVP.
- **DR-006**: Informações técnicas necessárias a autenticação, convite controlado, sincronização, integridade e segurança podem ser persistidas como metadados dos quatro agregados ou em armazenamento técnico, sem ampliar o escopo funcional.
- **DR-007**: O banco de dados deve usar PostgreSQL.
- **DR-008**: Identificadores devem ser opacos e não sequenciais quando expostos ao cliente.
- **DR-009**: Exclusões devem respeitar integridade referencial e as obrigações de retenção e eliminação da LGPD.
- **DR-010**: Backups e dados locais da PWA devem ser tratados como dados protegidos.

## Requisitos de integração e implantação

- **IR-001**: A solução deve ser implantável em servidor próprio, ambiente local ou intranet.
- **IR-002**: A aplicação deve possuir uma API interna para comunicação com a PWA.
- **IR-003**: A API interna não deve ser apresentada ou documentada como API pública na primeira versão.
- **IR-004**: O ambiente não deve aceitar webhooks de entrada na primeira versão.
- **IR-005**: O ambiente deve permitir conexões de saída controladas para autenticação Google e Microsoft.
- **IR-006**: Integrações com ferramentas externas de trabalho ficam adiadas.

## Requisitos não funcionais

### Stack técnica

- **NFR-001**: O frontend da PWA deve usar TypeScript e React.
- **NFR-002**: O backend deve usar TypeScript, Node.js e NestJS.
- **NFR-003**: A persistência principal deve usar PostgreSQL.
- **NFR-004**: React Native fica reservado para aplicativos nativos futuros e não integra o MVP.
- **NFR-005**: O projeto deve usar `fast-check` como framework de property-based testing para TypeScript.

### Capacidade e desempenho

- **NFR-006**: A solução deve suportar inicialmente até 10 usuários e poucas centenas de tarefas.
- **NFR-007**: Operações interativas usuais devem fornecer retorno visual imediato e não devem bloquear a interface durante chamadas de rede.
- **NFR-008**: Busca, filtros e navegação no quadro devem permanecer utilizáveis no volume inicial definido.
- **NFR-009**: A sincronização deve tolerar interrupções de conectividade e retomar operações pendentes após reconexão.

### Disponibilidade e recuperação

- **NFR-010**: Não há SLA formal de alta disponibilidade para o MVP; interrupções ocasionais são aceitáveis.
- **NFR-011**: Falhas não podem resultar em perda silenciosa de operações offline confirmadas ao usuário.
- **NFR-012**: Devem existir procedimentos documentados de backup e restauração do PostgreSQL antes do uso real.

### Privacidade e LGPD

- **NFR-013**: O tratamento de dados pessoais deve observar finalidade, necessidade, transparência e segurança previstas na LGPD.
- **NFR-014**: O sistema deve permitir localizar, exportar, corrigir e eliminar dados pessoais quando legalmente aplicável.
- **NFR-015**: A retenção de dados pessoais e logs deve ser documentada e configurável conforme finalidade e obrigação legal.
- **NFR-016**: Dados pessoais não devem ser utilizados para finalidade não informada ao titular.

### Usabilidade, idiomas e acessibilidade

- **NFR-017**: A interface deve ser responsiva em navegadores desktop e mobile suportados.
- **NFR-018**: Textos de interface não devem ser codificados diretamente nos componentes; devem usar recursos de internacionalização em português e inglês.
- **NFR-019**: WCAG 2.2 AA não é meta formal do MVP, mas a solução não deve impedir navegação por teclado, rotulagem de controles e contraste legível nas funções principais.

## Requisitos obrigatórios de segurança

- **SECURITY-01**: Banco, armazenamento local, backups e demais persistências devem usar criptografia em repouso; todo tráfego deve usar TLS 1.2 ou superior.
- **SECURITY-02**: Todo proxy reverso, gateway ou intermediário de rede deve manter logs de acesso persistentes.
- **SECURITY-03**: Componentes implantados devem emitir logs estruturados e centralizados com timestamp, ID de correlação, nível e mensagem, sem senhas, tokens ou dados pessoais desnecessários.
- **SECURITY-04**: Respostas HTML devem configurar CSP restritiva, HSTS, `X-Content-Type-Options`, `X-Frame-Options` e `Referrer-Policy`.
- **SECURITY-05**: Toda entrada da API deve ter validação de tipo, tamanho, formato e conteúdo, além de consultas parametrizadas e limite de payload.
- **SECURITY-06**: Papéis, contas de serviço e políticas de acesso devem seguir privilégio mínimo, sem curingas injustificados.
- **SECURITY-07**: A rede deve negar acesso por padrão, expor somente portas necessárias e restringir banco e backend a origens autorizadas.
- **SECURITY-08**: Toda rota deve negar acesso por padrão, validar autenticação, papel e autorização do recurso no servidor; CORS deve usar origens explícitas.
- **SECURITY-09**: A implantação deve remover credenciais padrão, recursos de exemplo, listagem de diretórios e detalhes internos de erros, usando versões suportadas.
- **SECURITY-10**: Dependências devem ser fixadas por lockfile, verificadas por scanner de vulnerabilidades e originadas de registros confiáveis; produção deve gerar SBOM e evitar imagens `latest`.
- **SECURITY-11**: Autenticação e autorização devem ficar em módulos dedicados; APIs devem aplicar rate limiting e considerar cenários de abuso.
- **SECURITY-12**: Senhas devem ter no mínimo oito caracteres, ser verificadas contra listas de senhas comprometidas e armazenadas com algoritmo adaptativo; sessões devem expirar, ser invalidadas no logout e usar cookies seguros; contas administrativas devem suportar MFA; tentativas de login devem ter proteção contra força bruta; segredos não podem estar no código.
- **SECURITY-13**: Dados não confiáveis devem ser desserializados com validação; artefatos e dependências devem ter integridade verificável; alterações críticas devem registrar autor, instante e valores relevantes.
- **SECURITY-14**: Falhas repetidas de autenticação, violações de autorização e mudanças de privilégio devem gerar alertas; logs devem ser protegidos contra alteração, retidos por no mínimo 90 dias e acompanhados em painel operacional.
- **SECURITY-15**: Chamadas externas devem tratar falhas explicitamente, negar acesso em caso de erro, liberar recursos e retornar mensagens genéricas; deve existir tratador global de exceções.

## Requisitos de testes baseados em propriedades

- **PBT-R01**: Funções com lógica de negócio, transformação de dados, sincronização ou estado devem ser avaliadas no Functional Design para propriedades testáveis.
- **PBT-R02**: Serialização e desserialização de dados offline devem possuir testes de round-trip.
- **PBT-R03**: Datas, prioridades, estados, hierarquias de subtarefas e transições com revisão devem possuir invariantes documentados e testados.
- **PBT-R04**: Operações declaradas idempotentes, especialmente repetição de sincronização, devem demonstrar idempotência.
- **PBT-R05**: A sincronização offline deve ser avaliada para testes stateful com sequências geradas de criação, edição, reconexão e conflito.
- **PBT-R06**: Geradores devem produzir usuários, projetos, tarefas, comentários, datas e sequências de sincronização válidos para o domínio.
- **PBT-R07**: `fast-check` deve manter shrinking habilitado, registrar seed reproduzível e executar no CI.
- **PBT-R08**: Testes baseados em propriedades devem complementar testes por exemplo e não substituí-los em fluxos críticos.

## Critérios de aceitação de alto nível

- **AC-001**: Uma equipe com usuários comuns e administrador consegue ingressar, autenticar-se e trabalhar no mesmo workspace lógico.
- **AC-002**: Um usuário consegue criar um projeto, criar tarefas e subtarefas, atribuí-las e movê-las pelas colunas do Kanban.
- **AC-003**: Uma tarefa marcada para revisão não pode ser concluída sem passar por Em Revisão.
- **AC-004**: Usuários conseguem comentar e mencionar outros usuários do workspace.
- **AC-005**: Lista, Kanban e calendário apresentam dados consistentes para as mesmas tarefas.
- **AC-006**: Busca, filtros e ordenação retornam resultados coerentes no volume inicial.
- **AC-007**: Um usuário consegue criar e editar dados offline, reconectar e sincronizar sem perda silenciosa.
- **AC-008**: Um conflito de sincronização é detectado e apresentado ao usuário.
- **AC-009**: A interface pode ser alternada entre português e inglês.
- **AC-010**: Usuários não autorizados não conseguem acessar recursos por alteração de URL, ID ou chamada direta à API.
- **AC-011**: A implantação opera internamente e não expõe API pública nem endpoint de webhook.

## Rastreabilidade

| Área | Fontes | Requisitos principais |
|---|---|---|
| Público e colaboração | Q1, Q2, Q18-Q22, CQ1 | FR-003 a FR-011, FR-019, FR-023 a FR-026 |
| Tarefas e organização | Q5-Q16, Q23-Q25, CQ3, CQ6, CQ8 | FR-007 a FR-030, BR-004 a BR-007 |
| Plataforma e offline | Q3, Q36, CQ2 | FR-031 a FR-036, NFR-001, NFR-004, NFR-009 |
| Autenticação | Q17, Q32, Q41, CQ7 | FR-001 a FR-006, SECURITY-08, SECURITY-12 |
| Dados | Q26, Q33, CQ3 | DR-001 a DR-010, NFR-013 a NFR-016 |
| Integrações e implantação | Q28, Q29, Q38, CQ5, CQ6 | IR-001 a IR-006 |
| Stack e testes | Q37, Q43, CQ4 | NFR-001 a NFR-005, PBT-R01 a PBT-R08 |
| Escala e confiabilidade | Q30, Q31, Q39 | NFR-006 a NFR-012 |
| Idiomas e acessibilidade | Q34, Q35 | FR-037, FR-038, NFR-017 a NFR-019 |

## Validação de completude e consistência

- Todas as 43 perguntas originais e as oito perguntas de esclarecimento possuem respostas válidas.
- As respostas de esclarecimento prevalecem quando restringem ou substituem decisões originais conflitantes.
- O modelo colaborativo substitui as respostas originais de uso estritamente pessoal.
- A PWA substitui a exigência original de web e mobile nativos na primeira versão.
- A implantação interna substitui a necessidade original de API pública e webhooks.
- O escopo priorizado substitui a inclusão imediata de integrações, importação/exportação avançada, dashboards customizáveis e recorrência.
- A persistência do MVP está limitada a Usuário, Projeto, Tarefa e Comentário como agregados de domínio; metadados técnicos não criam novas capacidades funcionais.
- Não restam contradições bloqueantes conhecidas para a geração dos requisitos.

## Conformidade das extensões na etapa

### Segurança

| Regra | Status | Justificativa |
|---|---|---|
| SECURITY-01 a SECURITY-15 | Compliant | Todas as restrições habilitadas foram incorporadas como requisitos obrigatórios; a verificação de implementação ocorrerá nas etapas aplicáveis posteriores. |

### Property-Based Testing

| Regra | Status | Justificativa |
|---|---|---|
| PBT-01 a PBT-10 | N/A | A matriz da extensão não aplica regras bloqueantes à Requirements Analysis; as obrigações futuras foram registradas para Functional Design, NFR Requirements, Code Generation e Build and Test. |

### Resiliência

| Extensão | Status | Justificativa |
|---|---|---|
| Resiliency Baseline | Disabled | Extensão desabilitada pela resposta à Questão 42; regras completas não foram carregadas nem aplicadas. |

## Decisões pendentes para etapas posteriores

- Definição detalhada da arquitetura de sincronização offline e resolução de conflitos
- Modelo físico dos agregados e metadados técnicos
- Estratégia de implantação na intranet
- Provedores e configuração exata de Google e Microsoft OAuth/OIDC
- Metas quantitativas de desempenho a serem refinadas em NFR Requirements
- Decomposição de capacidades e histórias de usuário
