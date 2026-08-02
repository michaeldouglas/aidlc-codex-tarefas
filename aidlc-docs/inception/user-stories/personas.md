# Personas do Sistema de Gerenciamento de Tarefas

**Status**: Aprovado.

## Contexto

Estas personas representam padrões de necessidades e comportamento do MVP. Elas não descrevem pessoas reais nem pressupõem idade, gênero, localização ou capacidade técnica específica. O sistema atende a uma pequena equipe em um único workspace lógico, por meio de uma PWA responsiva com operação offline.

## Persona P-01 — Membro da Equipe

### Papel

Pessoa que planeja e executa trabalho no workspace compartilhado. Pode criar e editar projetos e tarefas, colaborar com comentários e acompanhar prazos, mas não administra usuários, não arquiva projetos e não exclui tarefas.

### Objetivos

- Entender rapidamente o que precisa ser feito e em qual ordem.
- Criar e atualizar tarefas com poucos passos.
- Acompanhar projetos pelas visualizações Kanban, lista e calendário.
- Atribuir trabalho e colaborar por comentários e menções.
- Continuar trabalhando durante falhas ou ausência de conexão.
- Saber quando uma alteração foi sincronizada ou entrou em conflito.

### Necessidades

- Interface responsiva em português e inglês.
- Status, prioridade, responsável e prazos claramente visíveis.
- Busca, filtros e ordenação consistentes entre visualizações.
- Feedback imediato para ações online e offline.
- Mensagens de erro compreensíveis, sem detalhes técnicos sensíveis.
- Proteção contra acesso indevido aos projetos e tarefas do workspace.

### Frustrações

- Perder uma edição por causa de conexão instável.
- Não saber se uma tarefa foi realmente salva ou sincronizada.
- Encontrar informações diferentes na lista, no quadro e no calendário.
- Ser impedido de concluir uma tarefa sem compreender a regra de revisão.
- Receber mensagens de erro genéricas demais para orientar a recuperação.

### Contexto de uso

- Alterna entre computador e navegador mobile.
- Pode trabalhar em rede local instável ou ficar temporariamente offline.
- Lida com poucas centenas de tarefas distribuídas entre projetos.
- Usa o sistema ao longo do dia para registrar progresso e colaborar.

### Comportamentos principais

- Acessa o workspace por convite controlado.
- Autentica-se por email e senha, Google ou Microsoft.
- Cria e edita projetos e tarefas.
- Move tarefas pelo fluxo Kanban.
- Cria subtarefas, adiciona etiquetas, links e comentários.
- Pesquisa e filtra tarefas.
- Resolve o trabalho pendente de sincronização após reconectar.

### Critérios de sucesso

- Consegue localizar e atualizar uma tarefa sem ajuda externa.
- Compreende visualmente o status de sincronização.
- Não perde dados ao alternar entre online e offline.
- Recebe explicação acionável quando uma regra impede uma operação.

### Histórias relacionadas

US-002 a US-005, US-008 a US-010, US-012 a US-017, US-020 a US-034.

## Persona P-02 — Administrador

### Papel

Pessoa responsável pelo acesso ao workspace, pelo ciclo de vida dos usuários e por operações privilegiadas. Também pode executar as atividades de um Membro da Equipe.

### Objetivos

- Controlar quem pode ingressar e permanecer no workspace.
- Criar links de ingresso com validade, limite de usos e revogação.
- Ativar ou desativar usuários com segurança.
- Arquivar projetos sem deixar tarefas órfãs.
- Excluir tarefas de forma reversível e restaurá-las quando necessário.
- Detectar falhas de autenticação, violações de autorização e mudanças de privilégio.
- Atender solicitações de privacidade e LGPD.

### Necessidades

- Operações administrativas claramente separadas das operações comuns.
- MFA para proteger a conta privilegiada.
- Confirmação explícita para ações de maior impacto.
- Registro confiável de alterações críticas, sem exposição de dados sensíveis.
- Visibilidade sobre alertas de segurança e estado operacional.
- Ferramentas para localizar, corrigir, exportar e eliminar dados pessoais quando aplicável.

### Frustrações

- Links de ingresso sem expiração ou controle de uso.
- Não conseguir descobrir quem executou uma ação crítica.
- Exclusões irreversíveis por engano.
- Contas inativas que continuam acessando o sistema.
- Alertas ruidosos ou sem informação suficiente para agir.

### Contexto de uso

- Atua em uma implantação local ou intranet.
- Administra uma equipe de até 10 usuários.
- Usa funções administrativas com menor frequência, mas com maior impacto.
- Precisa conciliar operação simples com requisitos de segurança e privacidade.

### Comportamentos principais

- Gera, limita, revoga e acompanha links de ingresso.
- Cria, ativa, desativa e altera papéis de usuários.
- Configura e utiliza MFA.
- Arquiva projetos após confirmação.
- Move tarefas para a lixeira e restaura tarefas excluídas.
- Consulta alertas e registros de eventos críticos.
- Executa solicitações relativas aos dados pessoais.

### Critérios de sucesso

- Nenhuma operação privilegiada ocorre sem autorização no servidor.
- Links expirados, revogados ou acima do limite não permitem ingresso.
- Tarefas excluídas podem ser restauradas sem perda de integridade.
- Eventos críticos são rastreáveis por ator e instante.
- Solicitações LGPD são atendidas sem eliminar dados sujeitos a retenção legal.

### Histórias relacionadas

US-001, US-003 a US-011, US-018, US-019, US-031 e US-034 a US-035, além de todas as histórias aplicáveis ao Membro da Equipe.

## Relação entre as personas

| Capacidade | Membro da Equipe | Administrador |
|---|---|---|
| Autenticar e encerrar sessão | Sim | Sim, com MFA obrigatório |
| Criar e editar projetos | Sim | Sim |
| Arquivar projetos | Não | Sim |
| Criar e editar tarefas | Sim | Sim |
| Excluir e restaurar tarefas | Não | Sim |
| Comentar e mencionar | Sim | Sim |
| Trabalhar offline | Sim | Sim |
| Administrar usuários e convites | Não | Sim |
| Atender solicitações LGPD | Não | Sim |
| Consultar alertas de segurança | Não | Sim |

## Acessibilidade e inclusão

As duas personas podem usar teclado, tecnologias assistivas ou telas pequenas. Embora WCAG 2.2 AA não seja uma meta formal do MVP, as jornadas principais devem manter rótulos compreensíveis, foco visível, navegação por teclado e contraste legível.

## Conformidade das extensões

| Extensão | Status | Justificativa |
|---|---|---|
| Security Baseline | Compliant | Necessidades e comportamentos incluem autenticação, MFA, autorização, ações privilegiadas, alertas, auditoria e privacidade. |
| Property-Based Testing | N/A | A matriz PBT não aplica regras bloqueantes à etapa User Stories. |
| Resiliency Baseline | Disabled | Extensão desabilitada em Requirements Analysis. |
