# Avaliação da Equipe — Publicação obrigatória no GitHub

## Entradas aprovadas

Esta avaliação deriva de [scope-document.md](../scope-definition/scope-document.md), [intent-backlog.md](../scope-definition/intent-backlog.md) e [feasibility-assessment.md](../feasibility/feasibility-assessment.md). As respostas consolidadas estão em [team-formation-questions.md](team-formation-questions.md).

## Parecer executivo

A entrega pode ser conduzida por um **mob virtual alinhado ao fluxo**, no qual o usuário permanece responsável pelas decisões e os agentes AI-DLC cobrem as competências especializadas. Não há necessidade imediata de ampliar a equipe humana ou contratar apoio externo.

A capacidade é adequada com uma condição: o usuário precisa estar disponível de forma assíncrona para gates, revisão pré-commit, desbloqueios de permissão e aprovação da publicação. O trabalho não possui prazo fixo; a sequência risco-primeiro reduz a chance de investir em automação remota antes de provar a guarda de conclusão.

## Modelo operacional

| Dimensão | Decisão |
|---|---|
| Responsável final | Usuário |
| Execução | Agentes AI-DLC especializados por estágio |
| Topologia | Um mob virtual alinhado ao fluxo |
| Comunicação | Assíncrona, com checkpoints formais |
| Fuso de referência | `America/Sao_Paulo` |
| Priorização | Risco primeiro, conforme o intent backlog |
| Prazo | Sem deadline fixo |
| Apoio externo | Somente por exceção de permissão ou MCP |

## Disponibilidade e capacidade

| Participante | Capacidade considerada | Compromisso |
|---|---|---|
| Usuário | Assíncrona, sem alocação horária fixa | Responder gates, revisar mudanças, autorizar publicação e resolver decisões materiais |
| Mob AI-DLC | Ativado conforme o estágio do workflow | Produzir análises, artefatos, implementação, testes e evidências |
| GitHub MCP | Dependência externa controlada | Consultar o remoto, criar/localizar PR e confirmar o SHA |
| Administrador/proprietário do GitHub | Sem reserva de capacidade | Atuar apenas quando permissões, autenticação ou políticas do repositório bloquearem o fluxo |

Não foi identificada iniciativa concorrente com precedência sobre este intent. A capacidade permanece protegida até uma aprovação pendente ou um bloqueio externo explícito.

## Topologia recomendada

O mob é **stream-aligned** ao resultado “workflow somente concluído após publicação comprovada”. As especialidades colaboram dentro do mesmo fluxo, evitando criar um time de plataforma permanente para uma única integração.

Especialidades ativadas no núcleo:

- Delivery: coordenação, capacidade, sequência e handoffs.
- Produto: critérios de valor, requisitos e aceite.
- Arquitetura: guarda terminal, fronteiras e recuperação.
- Desenvolvimento: implementação e compatibilidade.
- Qualidade: estratégia de testes e evidência de regressão.
- DevSecOps: segredos, privilégios e controles de publicação.
- Pipeline/Deploy: Git, GitHub MCP, branch, PR e confirmação remota.

Design, compliance e operações participam quando seus estágios exigirem revisão de experiência, auditoria ou diagnóstico. Não há demanda atual para uma especialidade AWS dedicada, pois a avaliação de viabilidade confirmou ausência de infraestrutura AWS no escopo.

## Direitos de decisão

- O usuário é **Accountable** por escopo, exceções, gates e publicação.
- O agente líder do estágio é **Responsible** por produzir e validar os artefatos daquele estágio.
- Agentes de suporte são **Consulted** quando segurança, arquitetura, qualidade ou operação forem afetadas.
- O GitHub MCP não toma decisões; é uma integração controlada usada para executar e comprovar operações remotas.
- Nenhum agente pode interpretar silêncio como aprovação.

## Riscos de capacidade

| Risco | Probabilidade | Impacto | Tratamento |
|---|---|---|---|
| Usuário indisponível em um gate | Média | Médio | Manter o workflow pausado e retomável, sem inferir aprovação |
| Permissão insuficiente no GitHub | Média | Alto | Escalar ao proprietário/administrador com evidência do bloqueio |
| Conhecimento concentrado no fluxo terminal | Baixa | Alto | Manter artefatos, testes e auditoria como memória compartilhada |
| Sobrecarga por muitas especialidades | Baixa | Médio | Ativar papéis por estágio dentro de um único mob |
| Dependência do MCP indisponível | Média | Alto | Tratar como bloqueio externo e preservar o estado incompleto |

## Acordo de alocação

1. O intent mantém prioridade até conclusão, gate pendente ou bloqueio explícito.
2. O usuário não precisa manter uma janela síncrona; responde quando puder.
3. Os agentes executam somente trabalho autorizado pelo estágio e submetem decisões materiais aos gates.
4. Falhas externas não consomem autorização para contornar controles; elas geram diagnóstico e escalonamento.
5. Nenhuma redução de escopo será feita apenas para cumprir prazo, pois não há deadline fixo.

## Prontidão

**Equipe pronta para prosseguir.** As competências essenciais têm cobertura, a autoridade final está clara e os gaps restantes são contingenciais, não bloqueantes. A prontidão deve ser reavaliada se surgir equipe humana adicional, mudança de prazo ou política de GitHub incompatível com o fluxo aprovado.
