# Intent Backlog — Publicação obrigatória no GitHub

## Rastreabilidade

O backlog deriva de [intent-statement.md](../intent-capture/intent-statement.md), [feasibility-assessment.md](../feasibility/feasibility-assessment.md) e [constraint-register.md](../feasibility/constraint-register.md). Os itens são proto-Units; histórias detalhadas e contratos serão elaborados em Inception.

## Estratégia de priorização

MoSCoW define o limite da entrega e WSJF qualitativo orienta a ordem. A sequência final é ajustada por dependência e risco: a guarda terminal e seus testes vêm antes de qualquer efeito externo.

## Backlog priorizado

| Ordem | ID | Proto-Unit | MoSCoW | Valor/urgência | Tamanho relativo | Dependências |
|---:|---|---|---|---|---:|---|
| 1 | PU-01 | Guarda de conclusão e modelo de evidência | Must | Crítico | 5 | Nenhuma |
| 2 | PU-02 | Preflight Git/GitHub e inventário de mudanças | Must | Crítico | 5 | PU-01 |
| 3 | PU-03 | Segurança de conteúdo e revisão pré-commit | Must | Crítico | 5 | PU-02 |
| 4 | PU-04 | Publicação Git local idempotente | Must | Crítico | 5 | PU-02, PU-03 |
| 5 | PU-05 | Pull Request e confirmação de SHA pelo GitHub MCP | Must | Crítico | 5 | PU-04 |
| 6 | PU-06 | Recuperação, auditoria e regressão end-to-end | Must | Crítico | 8 | PU-01–PU-05 |
| 7 | PU-07 | Documentação e diagnóstico operacional | Should | Alto | 3 | PU-01–PU-06 |
| 8 | PU-08 | Extensões para outros harnesses/provedores | Won't | Futuro | 13 | Fora desta entrega |

## PU-01 — Guarda de conclusão e modelo de evidência

**Resultado:** nenhuma rota aplicável altera o workflow para `Completed` sem uma evidência de publicação completa e válida.

**Inclui:** aplicabilidade Git, estado fail-closed, prova estruturada de remote/branch/commit/PR/SHA, duração do intent e proteção das rotas normal, antecipada e de recuperação.

**Aceite:** testes negativos demonstram que evidência ausente ou inconsistente mantém o workflow incompleto.

## PU-02 — Preflight Git/GitHub e inventário de mudanças

**Resultado:** o usuário sabe exatamente qual repositório, branch e conjunto de arquivos será publicado antes de qualquer commit.

**Inclui:** remote GitHub, identidade/capacidades MCP, branch `feature/<nome>`, rastreados + não rastreados, respeito ao `.gitignore` e suporte a sua atualização auditável.

**Aceite:** o conjunto apresentado coincide com o conjunto preparado; alterações ignoradas não entram silenciosamente.

## PU-03 — Segurança de conteúdo e revisão pré-commit

**Resultado:** nenhum commit é criado antes da aprovação humana e nenhum segredo conhecido é publicado.

**Inclui:** scanner bloqueante, remote, branch, arquivos, mensagem descritiva e duração calculada a partir de `Start Date`.

**Aceite:** segredos bloqueiam; aprovação ausente causa zero mutações; mensagem aprovada é a mensagem commitada.

## PU-04 — Publicação Git local idempotente

**Resultado:** todas as alterações aprovadas são commitadas e enviadas à branch correta sem force push ou duplicação em retry.

**Inclui:** criação/reuso seguro de branch, staging completo, commit, push, descoberta de tentativa parcial e conflito explícito.

**Aceite:** repetir após push parcial não cria novo commit desnecessário nem substitui histórico divergente.

## PU-05 — Pull Request e confirmação de SHA pelo GitHub MCP

**Resultado:** existe um Pull Request entre a branch de feature e `main`, e o GitHub resolve exatamente o SHA local.

**Inclui:** descoberta de template, criação/localização de PR, leitura do commit remoto, comparação de SHA e registro de URL/número.

**Aceite:** PR ou SHA ausente bloqueia `Completed`; PR existente é reutilizado sem duplicação.

## PU-06 — Recuperação, auditoria e regressão end-to-end

**Resultado:** falhas parciais são observáveis, retomáveis e cobertas por testes.

**Inclui:** checkpoints, eventos válidos, mensagens acionáveis, testes de ausência de remote/MCP, segredo, push rejeitado, PR falho, SHA ausente, retry e sucesso integral.

**Aceite:** cada falha preserva o estado não terminal e a retomada continua do último passo comprovado.

## PU-07 — Documentação e diagnóstico operacional

**Resultado:** usuários Codex entendem pré-requisitos, evidências, bloqueios e recuperação.

**Inclui:** configuração do MCP, permissões mínimas, convenção de branch, exemplo de commit com duração, resolução de conflitos e checklist pré-publicação.

**Aceite:** documentação acompanha o comportamento testado e não promete auto-merge ou deploy.

## Limite do MVP

O MVP contém PU-01 a PU-06. PU-07 é Should Have e deve acompanhar a entrega se não ameaçar os controles Must Have. PU-08 permanece explicitamente fora desta versão.

## Plano de valor incremental

| Incremento | Entrada | Saída demonstrável |
|---|---|---|
| I1 — Segurança terminal | Estado atual | `Completed` bloqueado sem evidência simulada |
| I2 — Revisão local | I1 | Preview completo, scanner e aprovação sem mutação prematura |
| I3 — Publicação remota | I2 | Branch, commit, push, PR e SHA confirmados |
| I4 — Resiliência | I3 | Retrys idempotentes e falhas auditadas |
| I5 — Entrega real | I4 | Baseline atual publicado em PR com evidência final |
