# Matriz de Competências — Publicação obrigatória no GitHub

## Entradas e critério

A matriz cobre as capacidades definidas em [scope-document.md](../scope-definition/scope-document.md), os proto-Units de [intent-backlog.md](../scope-definition/intent-backlog.md) e os riscos de [feasibility-assessment.md](../feasibility/feasibility-assessment.md). A cobertura significa que existe um papel responsável no workflow; não representa uma pessoa contratada em tempo integral.

## Matriz de cobertura

| Competência | Demanda | Responsável primário | Apoio | Cobertura | Gap/ação |
|---|---|---|---|---|---|
| Governança de conclusão | PU-01 | Architect Agent | Delivery, Product | Coberta | Validar todas as rotas terminais em Inception |
| Gestão de estado e recuperação | PU-01, PU-06 | Developer Agent | Architect, Quality | Coberta | Provar retomada idempotente por testes |
| Git e inventário de mudanças | PU-02, PU-04 | Pipeline/Deploy Agent | Developer | Coberta | Confirmar comportamento no repositório real |
| GitHub MCP, PR e SHA | PU-02, PU-05 | Pipeline/Deploy Agent | Developer, DevSecOps | Coberta com dependência externa | Escalar se a permissão real for insuficiente |
| Segurança e segredos | PU-03 | DevSecOps Agent | Quality, Compliance | Coberta | Definir política de detecção e falsos positivos |
| Experiência de revisão | PU-03 | Design Agent | Product, Delivery | Coberta | Manter preview compreensível antes de efeitos externos |
| Mensagem e duração do commit | PU-03, PU-04 | Developer Agent | Delivery | Coberta | Vincular texto ao intent e ao tempo corrido auditável |
| Testes e regressão | PU-06 | Quality Agent | Developer, DevSecOps | Coberta | Cobrir sucesso, falhas parciais e retry |
| Auditoria e rastreabilidade | PU-01, PU-06 | Compliance Agent | Delivery, Operations | Coberta | Validar integridade de remote, branch, PR e SHA |
| Diagnóstico operacional | PU-06, PU-07 | Operations Agent | Pipeline/Deploy | Coberta | Documentar mensagens acionáveis e checkpoints |
| Priorização e aceite | Todos | Product Agent | Delivery, usuário | Coberta | Usuário mantém decisão final nos gates |
| Coordenação e handoff | Todos | Delivery Agent | Todos os líderes | Coberta | Manter sequência risco-primeiro |

## Análise de gaps

Não existe gap interno que impeça a continuidade. Há três gaps contingenciais:

1. **Autoridade no GitHub:** somente o proprietário ou administrador do repositório pode corrigir algumas restrições de permissão ou política.
2. **Disponibilidade remota:** o GitHub MCP e o remote podem falhar fora do controle do mob; o fluxo precisa permanecer incompleto e retomável.
3. **Política de detecção de segredos:** os critérios concretos ainda precisam ser especificados e testados para evitar tanto vazamento quanto bloqueios indevidos.

## Plano de remediação

| Gap | Prevenção | Evidência de resolução | Escalonamento |
|---|---|---|---|
| Permissão GitHub | Preflight antes do commit | Identidade e capacidades confirmadas | Proprietário/administrador do repositório |
| Indisponibilidade MCP/remote | Checkpoint e retry idempotente | Operação retomada sem duplicação | Usuário decide quando repetir |
| Scanner de segredos | Definir casos positivos e negativos | Suite de testes bloqueante aprovada | DevSecOps + usuário para exceções explícitas |

## Onboarding do mob

- Ler o objetivo, limites e critérios de sucesso do documento de escopo.
- Ler a sequência PU-01 a PU-07 do intent backlog.
- Conhecer o parecer GO condicionado e os riscos da viabilidade.
- Confirmar que o usuário é o único aprovador final.
- Respeitar branch `feature/<nome-da-feature>` e proibição de publicação direta em `main`.
- Tratar GitHub MCP como integração controlada, nunca como autoridade de decisão.
- Preservar o workflow incompleto diante de falhas.
- Registrar decisões e evidências nos artefatos e eventos oficiais.

## Critério de suficiência

A equipe é considerada habilitada quando cada Must Have possui responsável, apoio e mecanismo de validação. Essa condição está atendida para PU-01 a PU-06; PU-07 também possui cobertura sem exigir expansão de equipe.
