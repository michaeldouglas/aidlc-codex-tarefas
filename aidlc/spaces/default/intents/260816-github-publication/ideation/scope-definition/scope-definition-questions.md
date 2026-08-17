# Scope Definition — Publicação obrigatória no GitHub

## Contexto de origem

As decisões desta etapa partem de [intent-statement.md](../intent-capture/intent-statement.md), [feasibility-assessment.md](../feasibility/feasibility-assessment.md) e [constraint-register.md](../feasibility/constraint-register.md).

## Q1 — Momento da publicação obrigatória

Em qual ponto o gate de publicação deve executar?

A. Imediatamente antes de qualquer transição final do workflow para `Completed` (Recommended)
B. Ao concluir Build and Test, antes das etapas de Operation
C. Ao concluir Code Generation
D. Em cada fase do lifecycle
E. Somente quando o usuário pedir para finalizar
X. Other (please specify)

[Answer]: A — Imediatamente antes de qualquer transição final do workflow para `Completed`. (2026-08-16T21:23:39Z; Mode: chat)

## Q2 — Cobertura dos escopos Codex

Quais workflows do Codex entram no mínimo viável?

A. Todos os escopos, desde que o workspace seja um repositório Git (Recommended)
B. Apenas `feature`, `mvp` e `enterprise`
C. Apenas workflows que executem Construction
D. Apenas novos intents criados depois da implementação
X. Other (please specify)

[Answer]: A — Todos os escopos Codex, desde que o workspace seja um repositório Git. (2026-08-16T21:23:39Z; Mode: chat)

## Q3 — Mínimo viável da feature

Quais capacidades formam o corte mínimo? (select all that apply)

A. Guarda fail-closed antes de `Completed`, revisão humana e branch `feature/<nome>` (Recommended)
B. Commit/push de todas as mudanças permitidas e duração na mensagem (Recommended)
C. Pull Request e confirmação do SHA pelo GitHub MCP (Recommended)
D. Scanner bloqueante de segredos e retry idempotente (Recommended)
E. Testes de sucesso, falhas e recuperação, com evidência auditável (Recommended)
X. Other (please specify)

[Answer]: A, B, C, D, E — Guarda fail-closed, revisão humana, branch padronizada, commit/push completo com duração, PR e SHA pelo MCP, scanner de segredos, retry idempotente, testes e auditoria. (2026-08-16T21:23:39Z; Mode: chat)

## Q4 — Baseline atual do repositório

O PR gerado por este intent deve incluir também o baseline atual de alterações, inclusive migração de arquivos e o Kanban POC?

A. Sim, incluir todas as alterações atuais após revisão e scanner, conforme a política já aprovada (Recommended)
B. Não, incluir somente os arquivos desta feature
C. Separar o baseline em outro Pull Request antes desta feature
D. Decidir somente no gate pré-commit final
X. Other (please specify)

[Answer]: A — Incluir todas as alterações atuais, inclusive migração de arquivos e Kanban POC, após revisão e scanner. (2026-08-16T21:23:39Z; Mode: chat)

## Q5 — Sequenciamento do backlog

Qual estratégia deve ordenar os proto-Units?

A. Risco primeiro: guarda terminal e testes, depois publicação, MCP e experiência de revisão (Recommended)
B. Valor visível primeiro: branch/PR antes da guarda terminal
C. Dependência técnica estrita, sem priorização de risco
D. Menor esforço primeiro
X. Other (please specify)

[Answer]: A — Risco primeiro: guarda terminal e testes, depois publicação, MCP e experiência de revisão. (2026-08-16T21:23:39Z; Mode: chat)

## Q6 — Limites fora do escopo

Quais capacidades permanecem explicitamente fora desta entrega? (select all that apply)

A. Auto-merge, force push e push direto em `main` (Recommended)
B. Deploy de aplicação ou infraestrutura (Recommended)
C. Criação automática de repositório GitHub (Recommended)
D. Suporte a outros harnesses ou provedores Git (Recommended)
E. GitHub Enterprise Server específico (Recommended)
X. Other (please specify)

[Answer]: A, B, C, D, E — Auto-merge/force push/main direto, deploy, criação automática de repositório, outros harnesses/provedores e GHES específico permanecem fora do escopo. (2026-08-16T21:23:39Z; Mode: chat)

## Q7 — Critério de priorização

Qual framework deve organizar o backlog inicial?

A. MoSCoW para limites e WSJF qualitativo para ordenar Must Haves (Recommended)
B. Somente MoSCoW
C. RICE com estimativas numéricas
D. Ordem manual sem framework
X. Other (please specify)

[Answer]: A — MoSCoW para limites e WSJF qualitativo para ordenar Must Haves. (2026-08-16T21:23:39Z; Mode: chat)

## Q8 — Confirmação consolidada

O escopo consolidado está correto: publicação apenas antes de `Completed`, cobertura de todos os escopos Codex em repositórios Git, todas as capacidades A–E no mínimo viável, inclusão do baseline atual no PR, sequência risco-primeiro, limites A–E fora do escopo e priorização MoSCoW/WSJF?

A. Sim, está correto (Recommended)
B. Não, quero corrigir uma ou mais decisões
X. Other (please specify)

[Answer]: A — Sim, está correto. (2026-08-16T21:25:00Z; Mode: guided)

## Q9 — Aprendizados persistentes

Quais aprendizados desta etapa devem ser preservados para futuras execuções? Informe também qualquer adição, ou “sem adições”.

A. Salvar c2 no escopo do time, sem adições (Recommended)
B. Salvar c1 a c4 no escopo do projeto, sem adições
C. Não salvar aprendizados desta etapa
X. Other (please specify)

[Answer]: A — Salvar c2 no escopo do time, sem adições. (2026-08-16T21:28:00Z; Mode: guided)
