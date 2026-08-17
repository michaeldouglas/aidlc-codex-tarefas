# Feasibility & Constraints — Publicação obrigatória no GitHub

## Contexto de origem

As perguntas foram derivadas de [intent-statement.md](../intent-capture/intent-statement.md), [competitive-analysis.md](../market-research/competitive-analysis.md), [market-trends.md](../market-research/market-trends.md) e [build-vs-buy.md](../market-research/build-vs-buy.md).

## Q1 — Criação da branch de publicação

Quando o workflow estiver na branch principal ou em uma branch inadequada, como escolher a branch de publicação?

A. Criar automaticamente uma branch curta e determinística baseada no intent, como `aidlc/<intent-slug>` (Recommended)
B. Pedir sempre ao usuário o nome da branch
C. Reutilizar qualquer branch local atual que não seja a principal
D. Bloquear e exigir que o usuário crie a branch manualmente
X. Other (please specify)

[Answer]: X — Criar uma branch no padrão `feature/<nome-da-feature>`, usando o nome da feature do intent. (2026-08-16T20:06:50Z; Mode: chat)

## Q2 — Arquivos incluídos

Como interpretar “todas as alterações modificadas”?

A. Incluir arquivos rastreados modificados e arquivos não rastreados, respeitando `.gitignore` (Recommended)
B. Incluir somente arquivos já rastreados pelo Git
C. Incluir também arquivos ignorados pelo `.gitignore`
D. Perguntar individualmente para cada arquivo não rastreado
X. Other (please specify)

[Answer]: A — Incluir arquivos rastreados modificados e não rastreados, respeitando `.gitignore`; o AI-DLC pode propor e atualizar o `.gitignore` quando julgar tecnicamente correto, incluindo essa mudança na revisão pré-commit. (2026-08-16T20:06:50Z; Mode: chat)

## Q3 — Segredos e dados sensíveis

O que fazer se a revisão detectar credenciais, tokens ou segredos entre os arquivos?

A. Bloquear commit e publicação até o conteúdo sensível ser removido ou protegido (Recommended)
B. Apenas avisar e permitir publicação após confirmação
C. Excluir automaticamente o arquivo sensível do commit
D. Publicar normalmente porque todos os arquivos foram solicitados
X. Other (please specify)

[Answer]: A — Bloquear commit e publicação até o conteúdo sensível ser removido ou protegido. (2026-08-16T20:06:50Z; Mode: chat)

## Q4 — Preflight obrigatório do GitHub MCP

Quais capacidades devem ser comprovadas antes do commit?

A. Identidade autenticada, acesso ao repositório, leitura de commits e capacidade de criar ou localizar Pull Request (Recommended)
B. Apenas identidade autenticada
C. Apenas leitura do repositório; testar escrita somente depois do commit
D. Não executar preflight; tratar falhas quando ocorrerem
X. Other (please specify)

[Answer]: A — Comprovar identidade autenticada, acesso ao repositório, leitura de commits e capacidade de criar ou localizar Pull Request. (2026-08-16T20:06:50Z; Mode: chat)

## Q5 — Retry idempotente

Como o fluxo deve reagir quando uma tentativa parcial já criou branch, commit ou Pull Request?

A. Reutilizar evidências existentes e continuar do último passo confirmado, sem duplicar commit ou PR (Recommended)
B. Criar uma nova branch e novo PR a cada tentativa
C. Apagar os recursos remotos parciais e reiniciar
D. Pedir decisão humana em toda repetição
X. Other (please specify)

[Answer]: A — Reutilizar evidências existentes e continuar do último passo confirmado, sem duplicar commit ou PR. (2026-08-16T20:06:50Z; Mode: chat)

## Q6 — Compliance aplicável

Qual postura regulatória deve entrar nesta feature?

A. Sem framework regulatório específico; aplicar mínimo privilégio, proteção de segredos e trilha de auditoria (Recommended)
B. Exigir controles SOC 2 formais
C. Exigir controles GDPR para todo repositório
D. Exigir PCI-DSS e HIPAA preventivamente
E. Deixar compliance totalmente fora do escopo
X. Other (please specify)

[Answer]: A — Sem framework regulatório específico; aplicar mínimo privilégio, proteção de segredos e trilha de auditoria. (2026-08-16T20:06:50Z; Mode: chat)

## Q7 — Prazo e restrição operacional

Qual restrição de entrega deve orientar a viabilidade?

A. Sem prazo externo fixo; implementar em profundidade Standard usando a infraestrutura local e MCP existentes (Recommended)
B. Priorizar a menor mudança possível, mesmo reduzindo evidências
C. Entregar somente uma prova de conceito
D. Há um prazo específico a informar
X. Other (please specify)

[Answer]: A — Sem prazo externo fixo; implementar em profundidade Standard usando a infraestrutura local e MCP existentes. (2026-08-16T20:06:50Z; Mode: chat)

## Q8 — Confirmação consolidada

O entendimento está correto: branch `feature/<nome-da-feature>`, todos os arquivos rastreados e não rastreados respeitando `.gitignore`, possibilidade de atualizar o `.gitignore` com revisão humana, bloqueio de segredos, preflight completo do GitHub MCP, retry idempotente, mínimo privilégio/auditoria e implementação Standard sem prazo externo fixo?

A. Sim, está correto (Recommended)
B. Não, quero corrigir uma ou mais decisões
X. Other (please specify)

[Answer]: A — Sim, está correto. (2026-08-16T20:08:00Z; Mode: guided)

## Q9 — Aprendizados persistentes

Quais aprendizados desta etapa devem ser preservados para futuras execuções? Informe também qualquer adição, ou “sem adições”.

A. Salvar c2 e c3 no escopo do time, sem adições (Recommended)
B. Salvar c1 a c6 no escopo do projeto, sem adições
C. Não salvar aprendizados desta etapa
X. Other (please specify)

[Answer]: A — Salvar c2 e c3 no escopo do time, sem adições. (2026-08-16T20:15:00Z; Mode: guided)
