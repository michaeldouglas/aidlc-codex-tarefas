# RAID Log — Publicação obrigatória no GitHub

## Fontes

O RAID log deriva de [intent-statement.md](../intent-capture/intent-statement.md), [competitive-analysis.md](../market-research/competitive-analysis.md), [market-trends.md](../market-research/market-trends.md) e [build-vs-buy.md](../market-research/build-vs-buy.md).

## Risks

| ID | Risco | Prob. | Impacto | Mitigação |
|---|---|---:|---:|---|
| R-01 | Uma rota alternativa marca `Completed` sem executar a guarda | Média | Crítico | Inventariar e testar todas as rotas terminais |
| R-02 | Arquivo não rastreado contém segredo e é publicado por “incluir tudo” | Média | Crítico | Scanner bloqueante e revisão humana completa |
| R-03 | MCP possui leitura, mas não permissão para criar PR | Média | Alto | Preflight antes do commit e erro acionável |
| R-04 | Push funciona, mas PR ou consulta do SHA falha | Média | Alto | Checkpoint idempotente e workflow não terminal |
| R-05 | Branch `feature/<nome>` já existe com histórico divergente | Média | Alto | Comparar referência e pedir resolução, sem force push |
| R-06 | Alterações não relacionadas entram no commit | Alta | Alto | Lista completa pré-commit, aprovação explícita e scanner |
| R-07 | Mudança do `.gitignore` oculta arquivo que deveria ser publicado | Baixa | Alto | Exibir diff e conjunto preparado após a mudança |
| R-08 | Eventos externos e estado local divergem após interrupção | Média | Alto | Descobrir branch/commit/PR existentes na retomada |

## Assumptions

| ID | Premissa | Validação |
|---|---|---|
| A-01 | `main` é a base de Pull Request deste repositório | Confirmar no preflight remoto |
| A-02 | O GitHub MCP continuará disponível no processo Codex | Validar identidade e ferramentas a cada publicação |
| A-03 | `Start Date` é a origem oficial da duração do commit | Cobrir cálculo com testes determinísticos |
| A-04 | Arquivos ignorados não integram “todas as alterações” | Confirmado pelo usuário; testar com `.gitignore` |
| A-05 | Um workflow fora de repositório Git não entra na política | Derivado do Intent Statement; registrar como não aplicável |
| A-06 | GitHub Enterprise Server não é alvo inicial | Confirmado no Market Research Codex-only |

## Issues

| ID | Problema atual | Estado | Ação necessária |
|---|---|---|---|
| I-01 | `feature/construction` local não apareceu nas branches remotas consultadas | Aberto | A nova guarda deve detectar exatamente essa condição |
| I-02 | `.gitignore` está excluído no working tree | Aberto | Decidir seu conteúdo correto antes da publicação final |
| I-03 | Working tree possui 70 entradas de mudança | Aberto | Revisar lista completa e executar scanner de segredos |
| I-04 | Não foram encontrados testes dedicados ao estado terminal sob `.codex` | Aberto | Criar suíte de regressão para conclusão/publicação |

## Dependencies

| ID | Dependência | Criticidade | Falha esperada |
|---|---|---:|---|
| D-01 | Git local e acesso de push ao remote | Crítica | Bloquear e oferecer retry/configuração |
| D-02 | GitHub MCP autenticado | Crítica | Bloquear antes do commit |
| D-03 | Capacidades MCP de repositório, PR e commit | Crítica | Preflight falha de forma explícita |
| D-04 | Aprovação humana pré-commit | Crítica | Nenhuma mutação externa |
| D-05 | Lock e trilha de auditoria AI-DLC | Alta | Não atualizar estado terminal |
| D-06 | Regras e permissões do repositório GitHub | Alta | Preservar estado incompleto e explicar rejeição |

## Decisão de viabilidade

O RAID não apresenta bloqueador estrutural. A iniciativa pode avançar, mas I-02, I-03 e I-04 precisam ser resolvidos durante Inception/Construction, e R-01/R-02 devem receber testes e controles antes de qualquer publicação real.
