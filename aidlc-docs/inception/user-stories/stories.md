# Histórias de Usuário do Sistema de Gerenciamento de Tarefas

## Status e abordagem

- **Fase**: INCEPTION
- **Etapa**: User Stories
- **Status**: Aprovado
- **Escopo**: MVP, com backlog futuro separado
- **Organização**: Híbrida — epics por jornada e histórias por capacidade
- **Granularidade**: Histórias pequenas, observáveis e testáveis
- **Critérios**: Cenários Given/When/Then
- **Personas**: P-01 Membro da Equipe e P-02 Administrador

## Mapa de epics

| Epic | Jornada | Histórias |
|---|---|---|
| EP-01 | Ingressar e acessar o workspace | US-001 a US-008 |
| EP-02 | Organizar o trabalho em projetos | US-009 a US-012 |
| EP-03 | Registrar e estruturar tarefas | US-013 a US-019 |
| EP-04 | Acompanhar e encontrar o trabalho | US-020 a US-025 |
| EP-05 | Colaborar com segurança | US-026 a US-028 |
| EP-06 | Trabalhar sem conexão e sincronizar | US-029 a US-033 |
| EP-07 | Proteger dados e operar o workspace | US-034 e US-035 |

## EP-01 — Ingressar e acessar o workspace

### US-001 — Administrar links de ingresso

**Persona**: P-02 Administrador

**História**: Como administrador, quero criar e controlar links de ingresso para permitir a entrada de membros sem perder o controle de acesso.

**Valor**: Onboarding simples com limites de segurança explícitos.

**Critérios de aceitação**

#### Cenário: criar um link válido

- **Given** que estou autenticado como administrador
- **When** defino uma expiração e um limite positivo de usos
- **Then** o sistema cria um link reutilizável, mostra seus limites e permite copiá-lo

#### Cenário: impedir parâmetros inválidos

- **Given** que estou criando um link
- **When** informo expiração passada ou limite menor que um
- **Then** o sistema rejeita a operação e explica quais valores devem ser corrigidos

#### Cenário: revogar um link

- **Given** que existe um link ativo
- **When** confirmo sua revogação
- **Then** o link deixa de aceitar novos ingressos e a ação crítica fica auditável

**Rastreabilidade**: FR-005, BR-003, DR-006, SECURITY-05, SECURITY-08, SECURITY-13.

### US-002 — Ingressar por link controlado

**Persona**: P-01 Membro da Equipe

**História**: Como novo membro, quero usar um link válido para ingressar no workspace correto.

**Valor**: Entrada guiada e segura na equipe.

**Critérios de aceitação**

#### Cenário: ingresso permitido

- **Given** um link ativo, não expirado e abaixo do limite de usos
- **When** concluo minha identificação e aceito o ingresso
- **Then** minha conta passa a pertencer ao único workspace lógico

#### Cenário: link indisponível

- **Given** um link expirado, revogado ou sem usos restantes
- **When** tento utilizá-lo
- **Then** o sistema nega o ingresso sem revelar detalhes internos e orienta a solicitar um novo convite

**Rastreabilidade**: FR-005, FR-006, BR-001, BR-002, AC-001, SECURITY-08, SECURITY-15.

### US-003 — Autenticar com email e senha

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário cadastrado, quero entrar com email e senha para acessar meu trabalho.

**Valor**: Acesso direto sem depender de um provedor social.

**Critérios de aceitação**

#### Cenário: credenciais válidas

- **Given** uma conta ativa e uma senha válida
- **When** envio minhas credenciais
- **Then** acesso o workspace com o papel associado à conta

#### Cenário: credenciais inválidas

- **Given** uma tentativa com email ou senha incorretos
- **When** solicito a autenticação
- **Then** o sistema responde com mensagem genérica e não revela qual campo está incorreto

#### Cenário: senha fora da política

- **Given** que estou definindo ou alterando uma senha
- **When** uso menos de oito caracteres ou uma senha conhecida como comprometida
- **Then** o sistema rejeita a senha e apresenta orientação segura

**Rastreabilidade**: FR-001, DR-001, AC-001, SECURITY-05, SECURITY-11, SECURITY-12, SECURITY-15.

### US-004 — Autenticar com Google ou Microsoft

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero entrar com Google ou Microsoft para usar uma identidade já conhecida.

**Valor**: Menos credenciais locais e entrada mais rápida.

**Critérios de aceitação**

#### Cenário: identidade vinculada

- **Given** uma conta ativa vinculada ao provedor escolhido
- **When** concluo a autenticação no provedor
- **Then** acesso o mesmo usuário e o mesmo papel no workspace

#### Cenário: provedor indisponível

- **Given** que o provedor não responde ou rejeita a solicitação
- **When** retorno à aplicação
- **Then** o sistema mantém o acesso negado, apresenta erro seguro e oferece o login por email e senha

#### Cenário: identidade não autorizada

- **Given** uma identidade social sem associação ou convite válido
- **When** tento entrar
- **Then** o sistema não cria acesso automaticamente e orienta o processo permitido

**Rastreabilidade**: FR-002, IR-005, DR-001, SECURITY-08, SECURITY-12, SECURITY-15.

### US-005 — Encerrar e expirar a sessão

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero encerrar minha sessão e ter sessões inativas expiradas para proteger minha conta.

**Valor**: Redução de acesso indevido em dispositivos compartilhados ou abandonados.

**Critérios de aceitação**

#### Cenário: logout

- **Given** uma sessão autenticada
- **When** seleciono sair
- **Then** a sessão é invalidada e não pode ser reutilizada para acessar recursos

#### Cenário: expiração

- **Given** uma sessão acima do tempo de expiração definido
- **When** tento executar uma ação protegida
- **Then** o sistema exige nova autenticação e preserva apenas o trabalho local permitido

**Rastreabilidade**: SECURITY-08, SECURITY-12, SECURITY-15.

### US-006 — Proteger conta administrativa com MFA

**Persona**: P-02 Administrador

**História**: Como administrador, quero configurar e usar MFA para reduzir o risco de comprometimento da minha conta privilegiada.

**Valor**: Proteção adicional para operações de maior impacto.

**Critérios de aceitação**

#### Cenário: configurar MFA

- **Given** uma conta administrativa autenticada
- **When** concluo a configuração e confirmo o segundo fator
- **Then** o sistema ativa MFA e disponibiliza um método seguro de recuperação

#### Cenário: exigir o segundo fator

- **Given** uma conta administrativa com MFA ativo
- **When** a senha ou o login social é validado
- **Then** o acesso privilegiado só é concedido após validar o segundo fator

#### Cenário: falhas repetidas

- **Given** repetidas tentativas inválidas de autenticação
- **When** o limite de proteção é atingido
- **Then** o sistema aplica atraso ou bloqueio controlado e gera um evento de segurança

**Rastreabilidade**: SECURITY-11, SECURITY-12, SECURITY-14.

### US-007 — Administrar usuários

**Persona**: P-02 Administrador

**História**: Como administrador, quero criar, ativar, desativar e definir o papel dos usuários para manter o acesso atualizado.

**Valor**: Governança simples para uma pequena equipe.

**Critérios de aceitação**

#### Cenário: atualizar um usuário

- **Given** um usuário existente
- **When** altero seu estado ou papel e confirmo a ação
- **Then** a mudança passa a valer nas próximas verificações de autorização e fica auditável

#### Cenário: usuário desativado

- **Given** um usuário desativado
- **When** ele tenta autenticar ou usar uma sessão existente
- **Then** o sistema nega o acesso e invalida sessões aplicáveis

#### Cenário: acesso sem privilégio

- **Given** um membro sem papel administrativo
- **When** tenta administrar usuários por interface ou chamada direta
- **Then** o sistema nega a operação no servidor

**Rastreabilidade**: FR-003, FR-004, BR-003, DR-001, SECURITY-06, SECURITY-08, SECURITY-13, SECURITY-14.

### US-008 — Selecionar o idioma da interface

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero alternar entre português e inglês para usar a interface no idioma que compreendo melhor.

**Valor**: Experiência consistente para uma equipe bilíngue.

**Critérios de aceitação**

#### Cenário: trocar idioma

- **Given** que a interface está em um idioma suportado
- **When** seleciono português ou inglês
- **Then** os textos da interface mudam sem alterar os dados do projeto

#### Cenário: nova sessão

- **Given** uma preferência de idioma salva
- **When** inicio uma nova sessão
- **Then** a interface usa minha preferência

**Rastreabilidade**: FR-037, FR-038, DR-001, NFR-018, AC-009.

## EP-02 — Organizar o trabalho em projetos

### US-009 — Criar um projeto

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero criar um projeto para agrupar tarefas relacionadas.

**Valor**: Organização do trabalho por objetivo compartilhado.

**Critérios de aceitação**

#### Cenário: criação válida

- **Given** que estou autenticado
- **When** informo nome válido e descrição opcional
- **Then** o sistema cria o projeto no workspace e disponibiliza seu quadro Kanban

#### Cenário: entrada inválida

- **Given** que estou criando um projeto
- **When** omito o nome ou excedo o limite aceito
- **Then** o sistema rejeita a operação sem criar registro parcial

**Rastreabilidade**: FR-007, FR-008, BR-001, BR-002, DR-002, AC-002, SECURITY-05, SECURITY-08.

### US-010 — Editar um projeto

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero atualizar nome e descrição de um projeto para manter seu propósito compreensível.

**Valor**: Informações do projeto permanecem atuais.

**Critérios de aceitação**

#### Cenário: edição válida

- **Given** um projeto ativo
- **When** salvo nome e descrição válidos
- **Then** a alteração aparece para os usuários autorizados

#### Cenário: edição concorrente

- **Given** que o projeto foi alterado depois de eu carregá-lo
- **When** tento salvar uma versão desatualizada
- **Then** o sistema detecta o conflito e não sobrescreve silenciosamente a versão mais recente

**Rastreabilidade**: FR-007, BR-008, BR-009, DR-002, SECURITY-05, SECURITY-08.

### US-011 — Arquivar um projeto

**Persona**: P-02 Administrador

**História**: Como administrador, quero arquivar um projeto após confirmação para retirar trabalho encerrado das visualizações ativas.

**Valor**: Organização sem perda de integridade.

**Critérios de aceitação**

#### Cenário: arquivamento confirmado

- **Given** um projeto ativo
- **When** confirmo seu arquivamento
- **Then** o projeto e suas tarefas deixam as visualizações ativas, permanecendo íntegros e consultáveis conforme a política

#### Cenário: cancelamento

- **Given** a confirmação de arquivamento aberta
- **When** cancelo a ação
- **Then** nenhuma alteração é realizada

#### Cenário: membro tenta arquivar

- **Given** um usuário não administrador
- **When** tenta arquivar o projeto
- **Then** o sistema nega a ação no servidor

**Rastreabilidade**: FR-007, BR-007, DR-002, SECURITY-08, SECURITY-13.

### US-012 — Visualizar o quadro Kanban do projeto

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero abrir um quadro com status fixos para compreender o fluxo de trabalho do projeto.

**Valor**: Visão compartilhada do andamento.

**Critérios de aceitação**

#### Cenário: quadro com colunas

- **Given** um projeto acessível
- **When** abro o Kanban
- **Then** vejo Backlog, A Fazer, Em Andamento, Em Revisão e Concluída nessa ordem

#### Cenário: projeto inacessível

- **Given** um identificador inexistente ou sem autorização
- **When** tento abrir o quadro por URL ou chamada direta
- **Then** o sistema não revela tarefas nem detalhes do recurso

**Rastreabilidade**: FR-008, FR-009, FR-026, AC-002, AC-010, SECURITY-08.

## EP-03 — Registrar e estruturar tarefas

### US-013 — Criar uma tarefa

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero criar uma tarefa com os campos essenciais para registrar trabalho executável.

**Valor**: Trabalho novo entra no fluxo de forma estruturada.

**Critérios de aceitação**

#### Cenário: criação válida

- **Given** um projeto ativo
- **When** informo título, descrição, status, prioridade, responsável e datas válidas
- **Then** a tarefa é criada no projeto e aparece nas visualizações aplicáveis

#### Cenário: campo obrigatório inválido

- **Given** que estou criando uma tarefa
- **When** omito o título ou excedo um limite de entrada
- **Then** o sistema rejeita a operação e identifica o campo a corrigir

**Rastreabilidade**: FR-012, FR-013, FR-015, DR-003, AC-002, SECURITY-05.

### US-014 — Editar dados e prazos da tarefa

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero editar os dados de uma tarefa para refletir mudanças no trabalho.

**Valor**: Planejamento permanece confiável.

**Critérios de aceitação**

#### Cenário: edição válida

- **Given** uma tarefa ativa
- **When** altero seus campos com valores válidos
- **Then** as visualizações passam a mostrar os novos dados

#### Cenário: datas inconsistentes

- **Given** uma tarefa com data de início
- **When** defino vencimento anterior ao início
- **Then** o sistema rejeita a alteração e preserva os dados anteriores

**Rastreabilidade**: FR-012, FR-013, BR-006, DR-003, PBT-R03, SECURITY-05.

### US-015 — Atribuir uma tarefa

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero atribuir uma tarefa a um membro ativo para tornar clara a responsabilidade.

**Valor**: Responsabilidade explícita por cada trabalho.

**Critérios de aceitação**

#### Cenário: atribuição válida

- **Given** um usuário ativo no workspace
- **When** seleciono esse usuário como responsável
- **Then** a tarefa passa a exibir a atribuição

#### Cenário: usuário inativo ou externo

- **Given** um usuário desativado ou fora do workspace
- **When** tento atribuir a tarefa
- **Then** o sistema rejeita a atribuição

**Rastreabilidade**: FR-019, BR-004, DR-001, DR-003, SECURITY-05, SECURITY-08.

### US-016 — Criar e reorganizar subtarefas

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero dividir uma tarefa em subtarefas para acompanhar partes menores do trabalho.

**Valor**: Decomposição sem criar uma estrutura paralela.

**Critérios de aceitação**

#### Cenário: criar subtarefa

- **Given** uma tarefa ativa
- **When** crio uma subtarefa válida
- **Then** ela é persistida como tarefa relacionada à tarefa pai

#### Cenário: impedir ciclo

- **Given** uma hierarquia de tarefas
- **When** tento tornar uma tarefa descendente pai de sua ancestral
- **Then** o sistema rejeita a operação e mantém a hierarquia anterior

#### Cenário: remover relação

- **Given** uma subtarefa existente
- **When** removo sua relação com a tarefa pai
- **Then** ela permanece como tarefa independente no mesmo projeto

**Rastreabilidade**: FR-014, FR-016, FR-017, DR-003, PBT-R03, AC-002.

### US-017 — Organizar tarefa com etiquetas e links

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero adicionar etiquetas globais e links externos para contextualizar uma tarefa.

**Valor**: Classificação e referência sem armazenamento de arquivos.

**Critérios de aceitação**

#### Cenário: adicionar valores válidos

- **Given** uma tarefa editável
- **When** adiciono etiquetas e URLs válidas dentro dos limites
- **Then** os valores ficam associados à tarefa e podem ser usados em filtros

#### Cenário: link inseguro ou inválido

- **Given** um valor que não é uma URL permitida
- **When** tento salvá-lo como link
- **Then** o sistema rejeita ou neutraliza o conteúdo sem executá-lo

**Rastreabilidade**: FR-014, FR-018, DR-003, SECURITY-04, SECURITY-05.

### US-018 — Mover uma tarefa para a lixeira

**Persona**: P-02 Administrador

**História**: Como administrador, quero excluir uma tarefa de forma reversível para corrigir erros sem perda imediata.

**Valor**: Ação administrativa segura e recuperável.

**Critérios de aceitação**

#### Cenário: exclusão confirmada

- **Given** uma tarefa ativa
- **When** confirmo sua exclusão
- **Then** a tarefa vai para a lixeira, sai das visualizações ativas e mantém suas relações recuperáveis

#### Cenário: membro tenta excluir

- **Given** um usuário não administrador
- **When** tenta excluir uma tarefa por qualquer canal
- **Then** o sistema nega a ação

**Rastreabilidade**: FR-012, DR-003, DR-009, SECURITY-08, SECURITY-13.

### US-019 — Restaurar uma tarefa da lixeira

**Persona**: P-02 Administrador

**História**: Como administrador, quero restaurar uma tarefa excluída para recuperar trabalho removido por engano.

**Valor**: Recuperação rápida sem intervenção técnica.

**Critérios de aceitação**

#### Cenário: restauração válida

- **Given** uma tarefa na lixeira cujo projeto ainda existe
- **When** confirmo sua restauração
- **Then** a tarefa retorna ao projeto com seus dados e relações preservados

#### Cenário: contexto indisponível

- **Given** uma tarefa cujo contexto não pode ser restaurado de forma íntegra
- **When** solicito a restauração
- **Then** o sistema impede a operação e explica a dependência a resolver

**Rastreabilidade**: DR-003, DR-009, NFR-011, SECURITY-13, SECURITY-15.

## EP-04 — Acompanhar e encontrar o trabalho

### US-020 — Mover uma tarefa pelo Kanban

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero mover uma tarefa entre colunas para registrar seu progresso.

**Valor**: Atualização visual e compartilhada do fluxo.

**Critérios de aceitação**

#### Cenário: transição permitida

- **Given** uma tarefa sem restrição pendente
- **When** movo a tarefa para outro status válido
- **Then** o status é atualizado e todas as visualizações refletem a mudança

#### Cenário: falha ao salvar

- **Given** uma tentativa de movimentação online
- **When** a persistência falha
- **Then** a interface informa o erro e não apresenta a mudança como confirmada

**Rastreabilidade**: FR-009, FR-010, DR-003, AC-002, PBT-R03, SECURITY-15.

### US-021 — Exigir revisão em uma tarefa

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero marcar uma tarefa para revisão para impedir sua conclusão direta.

**Valor**: Controle de qualidade aplicado somente quando necessário.

**Critérios de aceitação**

#### Cenário: tarefa exige revisão

- **Given** uma tarefa marcada para revisão em Em Andamento
- **When** tento movê-la diretamente para Concluída
- **Then** o sistema bloqueia a transição e orienta a usar Em Revisão

#### Cenário: conclusão após revisão

- **Given** uma tarefa marcada para revisão no status Em Revisão
- **When** movo a tarefa para Concluída
- **Then** a transição é aceita

#### Cenário: tarefa sem revisão

- **Given** uma tarefa sem exigência de revisão
- **When** movo de Em Andamento para Concluída
- **Then** a transição é aceita

**Rastreabilidade**: FR-020, FR-021, FR-022, BR-005, AC-003, PBT-R03.

### US-022 — Visualizar tarefas em lista

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero visualizar tarefas em lista para comparar seus campos rapidamente.

**Valor**: Leitura densa e eficiente do trabalho.

**Critérios de aceitação**

#### Cenário: lista consistente

- **Given** tarefas acessíveis no projeto
- **When** abro a visualização em lista
- **Then** vejo os mesmos dados ativos exibidos no Kanban

#### Cenário: nenhum resultado

- **Given** filtros que não correspondem a nenhuma tarefa
- **When** visualizo a lista
- **Then** o sistema mostra estado vazio e permite limpar os filtros

**Rastreabilidade**: FR-011, AC-005, NFR-008.

### US-023 — Visualizar tarefas no calendário

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero visualizar tarefas no calendário para acompanhar datas de início e vencimento.

**Valor**: Percepção temporal dos compromissos.

**Critérios de aceitação**

#### Cenário: tarefa com datas

- **Given** uma tarefa com início e vencimento
- **When** abro o calendário no período correspondente
- **Then** a tarefa aparece posicionada conforme as duas datas

#### Cenário: tarefa sem datas completas

- **Given** uma tarefa sem data suficiente para posicionamento
- **When** abro o calendário
- **Then** ela não recebe uma data inventada e permanece acessível nas outras visualizações

**Rastreabilidade**: FR-011, FR-030, BR-006, AC-005.

### US-024 — Buscar e filtrar tarefas

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero combinar busca e filtros para localizar rapidamente um subconjunto de tarefas.

**Valor**: Menos tempo procurando trabalho relevante.

**Critérios de aceitação**

#### Cenário: combinação de critérios

- **Given** tarefas com títulos, descrições, status, prioridades, responsáveis, etiquetas, datas e projetos variados
- **When** aplico busca textual e múltiplos filtros
- **Then** vejo somente tarefas que atendem à combinação ativa

#### Cenário: entradas de limite

- **Given** um termo vazio ou acima do limite permitido
- **When** executo a busca
- **Then** o sistema trata o vazio como ausência de termo e rejeita entradas excessivas sem travar a interface

**Rastreabilidade**: FR-027, FR-028, NFR-006, NFR-008, AC-006, SECURITY-05.

### US-025 — Ordenar tarefas

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero ordenar tarefas por critérios conhecidos para analisar o trabalho na sequência desejada.

**Valor**: Comparação previsível entre tarefas.

**Critérios de aceitação**

#### Cenário: ordenação suportada

- **Given** uma lista de tarefas
- **When** escolho título, prioridade, início, vencimento ou atualização e uma direção
- **Then** os itens são exibidos na ordem escolhida sem alterar os dados

#### Cenário: valores ausentes ou iguais

- **Given** tarefas com valores iguais ou ausentes no campo escolhido
- **When** aplico a ordenação
- **Then** o resultado é determinístico e nenhuma tarefa é omitida

**Rastreabilidade**: FR-029, NFR-008, AC-006, PBT-R03.

## EP-05 — Colaborar com segurança

### US-026 — Comentar em uma tarefa

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero comentar em uma tarefa para registrar contexto e decisões.

**Valor**: Colaboração vinculada ao trabalho correspondente.

**Critérios de aceitação**

#### Cenário: comentário válido

- **Given** uma tarefa acessível
- **When** envio um comentário dentro dos limites permitidos
- **Then** o comentário aparece com autor e timestamp

#### Cenário: conteúdo inseguro

- **Given** conteúdo com marcação ou script não permitido
- **When** tento publicar
- **Then** o sistema rejeita ou neutraliza o conteúdo e não executa código no navegador

**Rastreabilidade**: FR-023, DR-004, AC-004, SECURITY-04, SECURITY-05, SECURITY-08.

### US-027 — Mencionar um usuário

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero mencionar um membro ativo em um comentário para chamar sua atenção durante a sessão.

**Valor**: Comunicação contextual sem uma central persistente de notificações.

**Critérios de aceitação**

#### Cenário: menção válida

- **Given** um usuário ativo no workspace
- **When** publico um comentário que o menciona
- **Then** a menção fica vinculada ao comentário e o usuário é informado na interface durante uma sessão ativa

#### Cenário: usuário inválido

- **Given** um usuário inativo ou fora do workspace
- **When** tento mencioná-lo
- **Then** o sistema não cria a menção

**Rastreabilidade**: FR-024, FR-025, DR-001, DR-004, AC-004, SECURITY-08.

### US-028 — Impedir acesso indevido a recursos

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário legítimo, quero que recursos protegidos só sejam acessíveis a pessoas autorizadas para preservar a confidencialidade do trabalho.

**Valor**: Confiança no isolamento e nas permissões do workspace.

**Critérios de aceitação**

#### Cenário: acesso autorizado

- **Given** uma sessão válida e permissão para o recurso
- **When** solicito o projeto, tarefa ou comentário
- **Then** o sistema retorna somente os dados permitidos

#### Cenário: alteração de identificador

- **Given** uma sessão sem permissão para um recurso
- **When** altero URL, identificador ou chamada da API interna
- **Then** o sistema nega a solicitação sem revelar os dados

#### Cenário: rota não pública

- **Given** ausência de sessão válida
- **When** solicito uma rota protegida
- **Then** o acesso é negado por padrão

**Rastreabilidade**: FR-026, BR-002, DR-008, AC-010, SECURITY-06, SECURITY-08.

## EP-06 — Trabalhar sem conexão e sincronizar

### US-029 — Consultar dados offline

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero consultar dados previamente sincronizados sem conexão para continuar entendendo meu trabalho.

**Valor**: Continuidade de leitura em rede instável.

**Critérios de aceitação**

#### Cenário: dados disponíveis localmente

- **Given** dados sincronizados e ausência de conexão
- **When** abro um projeto disponível offline
- **Then** o sistema mostra a última versão local e indica que posso estar vendo dados desatualizados

#### Cenário: dados nunca sincronizados

- **Given** ausência de conexão e nenhum dado local para o recurso
- **When** tento abri-lo
- **Then** o sistema informa a indisponibilidade sem fabricar conteúdo

**Rastreabilidade**: FR-031, DR-010, NFR-009, SECURITY-01.

### US-030 — Criar e editar trabalho offline

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero criar e editar projetos, tarefas e comentários offline para não interromper meu trabalho.

**Valor**: Produtividade mesmo sem rede.

**Critérios de aceitação**

#### Cenário: operação offline válida

- **Given** ausência de conexão
- **When** crio ou edito um item permitido
- **Then** a alteração é validada, armazenada localmente e marcada como pendente de sincronização

#### Cenário: regra inválida offline

- **Given** ausência de conexão
- **When** tento salvar dados que violam uma regra conhecida localmente
- **Then** a operação é rejeitada antes de entrar na fila

**Rastreabilidade**: FR-032, FR-033, DR-010, NFR-011, PBT-R02, PBT-R03, SECURITY-01, SECURITY-05.

### US-031 — Sincronizar após reconexão

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero que operações pendentes sejam sincronizadas após a reconexão para consolidar meu trabalho no workspace.

**Valor**: Continuidade entre estados offline e online.

**Critérios de aceitação**

#### Cenário: sincronização concluída

- **Given** uma fila de operações válidas e a conexão restabelecida
- **When** a sincronização automática é executada
- **Then** cada operação confirmada sai da fila e o estado visual é atualizado

#### Cenário: repetição da mesma operação

- **Given** uma operação já confirmada cujo retorno foi perdido
- **When** a sincronização a envia novamente
- **Then** o estado final não é duplicado nem corrompido

#### Cenário: ordem causal

- **Given** operações dependentes realizadas offline
- **When** são sincronizadas
- **Then** o sistema preserva a ordem necessária ou interrompe a sequência com indicação clara

**Rastreabilidade**: FR-033, FR-034, BR-008, NFR-009, NFR-011, PBT-R04, PBT-R05, SECURITY-15.

### US-032 — Acompanhar e repetir uma sincronização

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero visualizar o estado da sincronização e repetir falhas para saber se meu trabalho foi consolidado.

**Valor**: Controle e transparência diante de falhas recuperáveis.

**Critérios de aceitação**

#### Cenário: estados visíveis

- **Given** operações locais
- **When** observo o indicador de sincronização
- **Then** distingo pelo menos os estados pendente, sincronizando, concluído, conflito e falha

#### Cenário: tentar novamente

- **Given** uma falha recuperável e conexão disponível
- **When** solicito nova tentativa
- **Then** o sistema reprocessa a operação sem duplicar uma alteração já confirmada

#### Cenário: falha persistente

- **Given** uma operação que continua falhando
- **When** a tentativa termina
- **Then** o sistema preserva a operação local e apresenta orientação segura

**Rastreabilidade**: FR-036, NFR-007, NFR-011, PBT-R04, SECURITY-15.

### US-033 — Preservar versões em conflito

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero que duas versões conflitantes sejam preservadas para resolver a divergência sem perda silenciosa.

**Valor**: Proteção do trabalho concorrente.

**Critérios de aceitação**

#### Cenário: conflito detectado

- **Given** uma versão local e uma versão do servidor alteradas a partir da mesma base
- **When** tento sincronizar
- **Then** o sistema mantém a versão do servidor e cria uma cópia identificável da versão local para resolução posterior

#### Cenário: ausência de conflito

- **Given** uma alteração local baseada na versão atual do servidor
- **When** sincronizo
- **Then** o sistema atualiza o item sem criar cópia desnecessária

#### Cenário: falha ao preservar a cópia

- **Given** um conflito detectado
- **When** a cópia não pode ser criada com integridade
- **Then** nenhuma versão é descartada e a operação permanece pendente

**Rastreabilidade**: FR-035, BR-008, BR-009, AC-007, AC-008, PBT-R05, SECURITY-13, SECURITY-15.

## EP-07 — Proteger dados e operar o workspace

### US-034 — Atender direitos sobre dados pessoais

**Persona**: P-01 Membro da Equipe; P-02 Administrador

**História**: Como usuário, quero solicitar acesso, correção, exportação ou eliminação dos meus dados pessoais para exercer direitos aplicáveis da LGPD.

**Valor**: Transparência e controle sobre dados pessoais.

**Critérios de aceitação**

#### Cenário: solicitar dados

- **Given** uma identidade verificada
- **When** solicito acesso ou exportação dos meus dados pessoais
- **Then** o administrador consegue localizar e fornecer somente os dados aplicáveis ao titular

#### Cenário: corrigir ou eliminar

- **Given** uma solicitação válida de correção ou eliminação
- **When** o administrador a executa
- **Then** o sistema aplica a ação aos dados permitidos e informa itens sujeitos a retenção legal

#### Cenário: identidade não verificada

- **Given** que a identidade do solicitante não foi confirmada
- **When** uma operação de privacidade é solicitada
- **Then** o sistema não divulga nem altera dados pessoais

**Rastreabilidade**: DR-009, NFR-013, NFR-014, NFR-015, NFR-016, SECURITY-08, SECURITY-13.

### US-035 — Acompanhar eventos críticos de segurança

**Persona**: P-02 Administrador

**História**: Como administrador, quero receber alertas e consultar eventos críticos para reagir a tentativas de abuso ou mudanças privilegiadas.

**Valor**: Capacidade operacional de detectar e investigar riscos.

**Critérios de aceitação**

#### Cenário: evento de alto valor

- **Given** falhas repetidas de autenticação, violação de autorização ou mudança de privilégio
- **When** o evento é detectado
- **Then** o sistema gera alerta com instante, tipo e correlação suficientes para investigação, sem incluir segredos

#### Cenário: integridade e retenção

- **Given** um evento registrado
- **When** a aplicação tenta alterar ou remover o próprio registro
- **Then** a operação não é permitida e o registro permanece disponível pela retenção mínima aplicável

#### Cenário: falha operacional

- **Given** uma falha ao registrar ou entregar um alerta
- **When** o erro ocorre
- **Then** a aplicação falha de forma segura e produz sinal operacional alternativo

**Rastreabilidade**: NFR-015, SECURITY-02, SECURITY-03, SECURITY-13, SECURITY-14, SECURITY-15.

## Critérios transversais do MVP

Estes critérios complementam todas as histórias às quais se aplicam e não substituem os cenários específicos.

| ID | Critério | Aplicação |
|---|---|---|
| CX-01 | Persistências protegidas em repouso e tráfego com TLS 1.2 ou superior | Todas as jornadas com dados |
| CX-02 | Logs de acesso em intermediários e logs estruturados centralizados, sem segredos ou PII desnecessária | Todas as jornadas implantadas |
| CX-03 | Cabeçalhos HTTP de segurança e política CSP restritiva | Todas as páginas da PWA |
| CX-04 | Validação de tipo, tamanho, formato e conteúdo em toda entrada | Todas as histórias de criação, edição, busca e autenticação |
| CX-05 | Privilégio mínimo e autorização no servidor, negando por padrão | Todas as histórias protegidas |
| CX-06 | Rede restritiva e exposição somente dos serviços necessários na intranet | Operação e implantação |
| CX-07 | Erros sem stack trace, caminhos internos, versões ou detalhes de banco | Todas as histórias com falha |
| CX-08 | Dependências fixadas, verificadas e provenientes de fontes confiáveis; SBOM em produção | Ciclo de entrega futuro |
| CX-09 | Rate limiting em endpoints expostos e cenários de abuso considerados | Autenticação, convite, busca e mutações |
| CX-10 | Sessões e credenciais protegidas; nenhum segredo no código ou no cliente | EP-01 e integrações de identidade |
| CX-11 | Dados não confiáveis desserializados somente após validação; alterações críticas auditáveis | Offline, sincronização e administração |
| CX-12 | Alertas, integridade e retenção mínima de 90 dias para logs de segurança | US-006, US-007, US-035 |
| CX-13 | Exceções falham fechadas, liberam recursos e preservam operações recuperáveis | Todas as histórias com I/O ou autorização |
| CX-14 | Interface responsiva, navegável por teclado, com foco visível, rótulos e contraste legível | Todas as jornadas de interface |
| CX-15 | Dados de lista, Kanban, calendário e modo offline permanecem semanticamente consistentes | EP-04 e EP-06 |

## Rastreabilidade consolidada

| Fonte | Histórias |
|---|---|
| FR-001 a FR-006 | US-001 a US-007 |
| FR-007 a FR-011 | US-009 a US-012, US-020, US-022, US-023 |
| FR-012 a FR-022 | US-013 a US-021 |
| FR-023 a FR-026 | US-026 a US-028 |
| FR-027 a FR-030 | US-022 a US-025 |
| FR-031 a FR-036 | US-029 a US-033 |
| FR-037 e FR-038 | US-008 |
| BR-001 a BR-009 | US-001, US-002, US-009 a US-011, US-014 a US-016, US-021, US-031, US-033 |
| DR-001 a DR-010 | US-001 a US-004, US-007 a US-019, US-026, US-027, US-029, US-030, US-034 |
| IR-001 a IR-006 | US-004 e critérios transversais de implantação; capacidades externas adiadas |
| NFR-001 a NFR-005 | Restrições futuras de design e geração; PBT mapeado abaixo |
| NFR-006 a NFR-012 | US-019, US-022, US-024, US-029 a US-033 e critérios transversais |
| NFR-013 a NFR-016 | US-034, US-035 |
| NFR-017 a NFR-019 | US-008 e CX-14 |
| SECURITY-01 a SECURITY-15 | US-001 a US-007, US-009 a US-019, US-024, US-026 a US-035 e CX-01 a CX-13 |
| PBT-R01 | US-014, US-016, US-020, US-021, US-025, US-030 a US-033 |
| PBT-R02 | US-030 e US-031 |
| PBT-R03 | US-014, US-016, US-020, US-021, US-025 e US-030 |
| PBT-R04 | US-031 e US-032 |
| PBT-R05 | US-031 a US-033 |
| PBT-R06 a PBT-R08 | Obrigações transversais para as histórias com PBT aplicável |

## Validação INVEST

Cada história foi avaliada como uma unidade funcional negociável, valiosa, estimável, pequena e testável. Dependências de jornada não impedem implementação e validação isoladas do comportamento descrito.

| Epic | Histórias | Independent | Negotiable | Valuable | Estimable | Small | Testable |
|---|---|---|---|---|---|---|---|
| EP-01 | US-001 a US-008 | Sim | Sim | Sim | Sim | Sim | Sim |
| EP-02 | US-009 a US-012 | Sim | Sim | Sim | Sim | Sim | Sim |
| EP-03 | US-013 a US-019 | Sim | Sim | Sim | Sim | Sim | Sim |
| EP-04 | US-020 a US-025 | Sim | Sim | Sim | Sim | Sim | Sim |
| EP-05 | US-026 a US-028 | Sim | Sim | Sim | Sim | Sim | Sim |
| EP-06 | US-029 a US-033 | Sim | Sim | Sim | Sim | Sim | Sim |
| EP-07 | US-034 e US-035 | Sim | Sim | Sim | Sim | Sim | Sim |

## Backlog futuro — fora do MVP

Estas capacidades não devem ser confundidas com as 35 histórias aprováveis do MVP. Elas exigirão nova análise e decomposição antes de implementação.

| ID | Capacidade adiada | Fonte |
|---|---|---|
| FB-001 | Aplicativos mobile nativos em React Native | NFR-004 |
| FB-002 | Tarefas recorrentes | Escopo adiado |
| FB-003 | Upload e armazenamento de arquivos | Escopo adiado |
| FB-004 | Histórico detalhado de alterações visível ao usuário | Escopo adiado |
| FB-005 | Central persistente de notificações | Escopo adiado |
| FB-006 | Dashboards customizáveis e relatórios avançados | Escopo adiado |
| FB-007 | Importação e exportação em CSV, Excel ou JSON | Escopo adiado |
| FB-008 | Integrações com GitHub, Jira, Trello e similares | IR-006 |
| FB-009 | API pública e webhooks de entrada | IR-003, IR-004 |
| FB-010 | SSO corporativo via OIDC ou SAML | Escopo adiado |
| FB-011 | Status, papéis e permissões configuráveis | Escopo adiado |
| FB-012 | Múltiplos workspaces | Escopo adiado |
| FB-013 | Certificação WCAG 2.2 AA | NFR-019 |

## Conformidade das extensões

### Security Baseline

| Regra | Status | Evidência nas histórias |
|---|---|---|
| SECURITY-01 | Compliant | US-029, US-030 e CX-01 |
| SECURITY-02 | Compliant | US-035 e CX-02 |
| SECURITY-03 | Compliant | US-035 e CX-02 |
| SECURITY-04 | Compliant | US-017, US-026 e CX-03 |
| SECURITY-05 | Compliant | Critérios negativos de entrada e CX-04 |
| SECURITY-06 | Compliant | US-007, US-028 e CX-05 |
| SECURITY-07 | Compliant | CX-06 |
| SECURITY-08 | Compliant | US-001, US-002, US-007, US-011, US-012, US-018 e US-028 |
| SECURITY-09 | Compliant | CX-07 e restrições de implantação |
| SECURITY-10 | Compliant | CX-08 |
| SECURITY-11 | Compliant | US-003, US-006 e CX-09 |
| SECURITY-12 | Compliant | US-003, US-005 e US-006 |
| SECURITY-13 | Compliant | US-001, US-007, US-011, US-018, US-019, US-033 a US-035 e CX-11 |
| SECURITY-14 | Compliant | US-006, US-007, US-035 e CX-12 |
| SECURITY-15 | Compliant | Cenários de falha e CX-13 |

Não há achados bloqueantes de segurança na etapa User Stories. A conformidade indica que as obrigações foram refletidas nos artefatos; implementação e design ainda precisarão ser verificados nas etapas futuras.

### Property-Based Testing

| Regras | Status | Justificativa |
|---|---|---|
| PBT-01 a PBT-10 | N/A | A matriz da extensão não aplica regras bloqueantes à etapa User Stories. A rastreabilidade PBT foi preservada para Functional Design, NFR Requirements, Code Generation e Build and Test. |

### Resiliency Baseline

| Extensão | Status | Justificativa |
|---|---|---|
| Resiliency Baseline | Disabled | Extensão desabilitada em Requirements Analysis. |
