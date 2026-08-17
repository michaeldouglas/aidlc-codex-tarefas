# Avaliação de Viabilidade — Publicação obrigatória no GitHub

## Entradas analisadas

Esta avaliação usa [intent-statement.md](../intent-capture/intent-statement.md), [competitive-analysis.md](../market-research/competitive-analysis.md), [market-trends.md](../market-research/market-trends.md) e [build-vs-buy.md](../market-research/build-vs-buy.md) como fontes aprovadas.

## Parecer executivo

**Viável com risco médio e decisão GO condicionada.** O Codex já possui os dois lados necessários: Git local para revisar, preparar, commit e push; e GitHub MCP autenticado para validar o repositório, criar ou localizar o Pull Request e confirmar o SHA remoto. O ponto terminal do AI-DLC também é identificável: o estado passa para `Completed` e emite `WORKFLOW_COMPLETED` no fluxo final de aprovação.

A viabilidade depende de uma regra fail-closed: qualquer ausência de remote GitHub válido, capacidade MCP, aprovação humana, push, Pull Request ou confirmação remota deve impedir o estado terminal.

## Evidência do ambiente atual

| Evidência | Resultado |
|---|---|
| Codex CLI | `0.146.0`, acima do mínimo `0.139.0` |
| Bun | `1.3.14` |
| Git | `2.52.0.windows.1` |
| Remote | `git@github.com:michaeldouglas/aidlc-codex-tarefas.git` |
| Identidade GitHub MCP | autenticada como `michaeldouglas` |
| Branch local | `feature/construction` |
| Branches remotas observadas | `main`, `feature/inception` |
| Mudanças locais | 70 entradas: 2 modificadas, 54 excluídas, 14 não rastreadas |
| `.gitignore` | atualmente excluído no working tree |
| Início do intent | `2026-08-16T19:08:48Z`, disponível no estado para medir duração |

A branch local atual não foi encontrada remotamente durante a pesquisa. Essa divergência comprova que o status local não pode ser usado como evidência de publicação.

## Viabilidade técnica

### Controle de conclusão

O estado terminal já passa por um caminho centralizado que verifica artefatos, atualiza o status e emite o evento final. Isso torna possível inserir uma condição obrigatória antes da mutação para `Completed`, preservando a propriedade atômica do estado. A condição deve ser aplicada a toda rota que possa encerrar o workflow, inclusive conclusão normal, conclusão antecipada e eventuais caminhos de recuperação.

### Fluxo de publicação viável

1. Detectar repositório Git aplicável e remote GitHub.
2. Derivar branch `feature/<nome-da-feature>` com normalização determinística.
3. Enumerar arquivos rastreados modificados e não rastreados, respeitando `.gitignore`.
4. Se necessário, propor atualização do `.gitignore` e incluí-la na mesma revisão.
5. Executar verificação de segredos; qualquer achado bloqueia a publicação.
6. Exibir remote, branch, arquivos e mensagem com duração calculada desde o início do intent.
7. Após aprovação, criar/reutilizar branch e commit, fazer push, criar/localizar PR pelo MCP e consultar o SHA no GitHub.
8. Somente então liberar `Completed`.

O retry é tecnicamente viável se cada passo registrar evidência e descobrir recursos existentes antes de criar novos. Branch, commit e PR não podem ser duplicados silenciosamente.

## Perspectiva de plataforma

Não há infraestrutura AWS, conta cloud ou ambiente de implantação necessário para esta feature. A dependência externa é o GitHub MCP já configurado no Codex e as permissões Git/GitHub do usuário autenticado.

O preflight deve confirmar, antes do commit, identidade, acesso ao repositório, leitura de commits e capacidade de criar ou localizar Pull Requests. Permissões podem variar por repositório e regras de branch; uma recusa é um bloqueio legítimo, não uma falha a contornar.

## Perspectiva de compliance e segurança

PCI-DSS, HIPAA, GDPR e SOC 2 não são impostos como frameworks formais por este intent. Permanecem aplicáveis controles gerais:

- mínimo privilégio para o GitHub MCP;
- nenhum token, credencial ou segredo em arquivos publicados ou logs;
- trilha de auditoria para aprovação, remote, branch, commit, PR, SHA e falhas;
- integridade da evidência: SHA local e remoto precisam coincidir;
- nenhuma publicação direta em `main`, force push ou merge automático;
- nenhuma atualização silenciosa do `.gitignore` ou exclusão silenciosa de arquivos.

## Complexidade e esforço

**Estimativa conservadora:** 6–10 dias-pessoa para desenho, implementação, testes de unidade/integração e regressão do estado terminal. Trata-se de uma hipótese de planejamento, não de prazo contratual. O risco é médio porque a mudança afeta o ponto terminal, produz efeitos externos parcialmente reversíveis e precisa manter compatibilidade com recuperação e auditoria.

## Critérios GO/NO-GO

**GO**, desde que:

- a guarda seja anterior a toda transição para `Completed`;
- o fluxo suporte retry idempotente;
- o MCP ofereça as capacidades confirmadas;
- a verificação de segredos seja bloqueante;
- testes cubram sucesso, ausência de remote, falha de push, falha de PR, SHA ausente e retomada parcial;
- os 70 itens atualmente modificados sejam revisados antes do commit final.

**NO-GO** se a solução depender apenas do código de saída do push, puder concluir sem consulta do SHA remoto, publicar na branch principal, ignorar segredos ou marcar `Completed` após uma falha parcial.
