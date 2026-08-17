# Registro de Restrições — Publicação obrigatória no GitHub

## Rastreabilidade de entrada

As restrições consolidam [intent-statement.md](../intent-capture/intent-statement.md), [competitive-analysis.md](../market-research/competitive-analysis.md), [market-trends.md](../market-research/market-trends.md) e [build-vs-buy.md](../market-research/build-vs-buy.md).

## Restrições obrigatórias

| ID | Categoria | Restrição | Severidade | Evidência de satisfação |
|---|---|---|---|---|
| CON-01 | Produto | A primeira versão vale somente para o harness Codex | Alta | Comportamento e testes limitados ao adaptador Codex |
| CON-02 | Integração | Reutilizar o GitHub MCP existente; não criar integração GitHub paralela | Alta | Preflight MCP registrado |
| CON-03 | Git | Publicar em `feature/<nome-da-feature>`, nunca diretamente em `main` | Crítica | Branch local e remota exibidas |
| CON-04 | Conteúdo | Incluir modificados rastreados e não rastreados, respeitando `.gitignore` | Alta | Lista pré-commit igual ao conjunto preparado |
| CON-05 | Higiene | Mudança no `.gitignore` pode ser proposta, mas deve aparecer na revisão | Alta | Diff/lista pré-commit inclui `.gitignore` |
| CON-06 | Segurança | Segredo detectado bloqueia commit e publicação | Crítica | Scanner sem achados bloqueantes |
| CON-07 | Aprovação | Remote, branch, arquivos e mensagem exigem aprovação humana antes do commit | Crítica | Gate auditado |
| CON-08 | Mensagem | Commit descreve o trabalho e informa duração desde `Start Date` | Alta | Mensagem e cálculo registrados |
| CON-09 | Prova remota | SHA deve ser consultável no GitHub e coincidir com o commit local | Crítica | Consulta MCP bem-sucedida |
| CON-10 | Colaboração | Pull Request aberto ou existente para head/base corretos | Crítica | URL/número do PR registrado |
| CON-11 | Falhas | Push, PR ou confirmação falhos mantêm workflow incompleto | Crítica | Estado permanece não terminal |
| CON-12 | Retry | Retomar do último passo comprovado sem duplicar branch, commit ou PR | Alta | Teste de repetição idempotente |
| CON-13 | Governança | Sem force push, auto-merge, criação silenciosa de repositório ou deploy | Crítica | Operações ausentes e testes negativos |
| CON-14 | Auditoria | Toda evidência e falha deve usar taxonomia de eventos válida | Alta | Validação de schema/audit verde |
| CON-15 | Baseline | O working tree atual contém 70 entradas e `.gitignore` excluído | Alta | Revisão explícita antes do commit final |

## Restrições organizacionais

- A prática de trunk-based development exige branch curta e PR para `main`.
- A publicação não equivale a merge nem implantação.
- Não há orçamento para uma nova ferramenta paga neste intent.
- Não há prazo externo fixo; a profundidade permanece Standard.
- Não há dependência AWS aplicável.

## Restrições regulatórias

Nenhum framework regulatório específico foi declarado. Ainda assim, mínimo privilégio, prevenção de vazamento de segredos, integridade do SHA e trilha auditável são controles obrigatórios de segurança e governança.

## Regras de bloqueio

Qualquer violação de CON-03, CON-06, CON-07, CON-09, CON-10, CON-11 ou CON-13 bloqueia `Completed`. As demais restrições também precisam ser satisfeitas antes da entrega, mas podem produzir correção/retry dentro do workflow em vez de encerramento definitivo.
