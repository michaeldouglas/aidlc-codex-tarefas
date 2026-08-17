# Composição do Mob — Publicação obrigatória no GitHub

## Fontes e objetivo comum

O mob foi composto para entregar o resultado de [scope-document.md](../scope-definition/scope-document.md), na ordem econômica de [intent-backlog.md](../scope-definition/intent-backlog.md) e sob as condições de [feasibility-assessment.md](../feasibility/feasibility-assessment.md).

**Objetivo compartilhado:** impedir conclusões locais falsas e produzir uma publicação GitHub revisada, segura, comprovada e retomável.

## Composição

| Papel | Participante | Responsabilidade principal |
|---|---|---|
| Sponsor e aprovador | Usuário | Decisões materiais, gates, revisão pré-commit e autorização de publicação |
| Facilitador | Delivery Agent | Fluxo, capacidade, sequência, impedimentos e handoffs |
| Navigator de valor | Product Agent | Resultado, requisitos, histórias e critérios de aceite |
| Navigator técnico | Architect Agent | Guarda terminal, contratos, dependências e recuperação |
| Driver de implementação | Developer Agent | Alterações no framework e compatibilidade |
| Navigator de qualidade | Quality Agent | Cenários, regressão e evidência de convergência |
| Navigator de segurança | DevSecOps Agent | Segredos, privilégios e controles fail-closed |
| Especialista GitHub | Pipeline/Deploy Agent | Remote, branches, push, PR e verificação de SHA |
| Apoio sob demanda | Design, Compliance, Operations | Revisão UX, auditoria, diagnóstico e operação |

Os papéis de driver e navigator são funcionais e mudam conforme o estágio. O agente líder conduz; os demais entram quando a competência for necessária. O usuário não é tratado como executor técnico obrigatório.

## Fluxos de trabalho

| Fluxo | Proto-Units | Mob principal | Resultado de confiança |
|---|---|---|---|
| Segurança terminal | PU-01 | Architect, Developer, Quality | `Completed` não ocorre sem evidência válida |
| Preflight e revisão | PU-02, PU-03 | Pipeline/Deploy, DevSecOps, Design | Conteúdo, remote, branch e mensagem são conhecidos antes do commit |
| Publicação comprovada | PU-04, PU-05 | Developer, Pipeline/Deploy, Quality | Push, PR e SHA correspondem sem duplicação |
| Resiliência e adoção | PU-06, PU-07 | Quality, Operations, Delivery | Falhas são retomáveis, auditadas e documentadas |

Os fluxos permanecem dentro de um único mob. Especialização não cria silos nem transfere a responsabilidade final para integrações externas.

## RACI

Legenda: **R** Responsible, **A** Accountable, **C** Consulted, **I** Informed.

| Atividade | Usuário | Delivery | Produto | Arquitetura/Dev | Qualidade/DevSecOps | Pipeline/Deploy |
|---|---|---|---|---|---|---|
| Aprovar escopo e gates | A | R | C | I | I | I |
| Definir contratos da guarda | A | C | C | R | C | C |
| Definir revisão e segurança | A | C | C | C | R | C |
| Implementar e testar | A | I | I | R | R | C |
| Executar preflight GitHub | A | I | I | C | C | R |
| Aprovar revisão pré-commit | A/R | I | I | I | C | C |
| Commit, push e PR | A | I | I | C | C | R |
| Confirmar SHA e evidência | A | C | I | C | R | R |
| Resolver bloqueio de permissão | A/R | C | I | I | C | C |

## Normas de colaboração

- Comunicação assíncrona no fuso `America/Sao_Paulo`.
- Gate aberto significa pausa; silêncio nunca significa aprovação.
- Decisões e correções são registradas no artefato correspondente.
- Um bloqueio deve apresentar causa, impacto, estado preservado e próxima ação.
- Trabalho segue a ordem risco-primeiro, respeitando dependências.
- Revisões se concentram no resultado do estágio, não em preferência pessoal de estilo.
- Nenhum papel pode contornar scanner, aprovação humana ou verificação remota.

## Acordo de capacidade

- O usuário participa apenas nos checkpoints que exigem julgamento ou autoridade.
- Os agentes realizam o trabalho de análise e execução conforme a etapa ativa.
- Não existe timebox rígido nem redução automática do escopo.
- O intent pausa quando depender de resposta humana, credencial, permissão ou serviço externo.
- Após a resolução do bloqueio, o fluxo retoma do último checkpoint comprovado.

## Escalonamento

1. O agente líder tenta diagnóstico seguro dentro do estágio.
2. Delivery registra o impedimento e identifica a decisão necessária.
3. O usuário decide retry, correção de configuração ou mudança de escopo.
4. Proprietário/administrador do GitHub é envolvido somente quando a autoridade exigida não pertence ao usuário atual.
5. Nenhum escalonamento autoriza force push, publicação direta em `main`, auto-merge ou exposição de segredo.

## Team API

**O mob possui:** artefatos do intent, alterações necessárias no framework, testes e evidência de workflow.

**O mob fornece:** decisões rastreáveis, implementação validada, preview pré-commit e comprovação remota.

**Como interagir:** gates do AI-DLC para decisões; mensagens de bloqueio para escalonamento; artefatos Markdown para revisão.

**O mob precisa:** disponibilidade assíncrona do usuário, remote GitHub válido, MCP autenticado e permissões mínimas.

## Checklist de prontidão

- [x] Sponsor e aprovador definidos.
- [x] Competências Must Have cobertas.
- [x] Topologia e fluxos definidos.
- [x] RACI registrada.
- [x] Capacidade e fuso registrados.
- [x] Escalonamento externo limitado.
- [x] Normas de colaboração estabelecidas.
- [x] Sequência alinhada ao backlog risco-primeiro.
