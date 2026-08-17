# Documento de Escopo — Publicação obrigatória no GitHub

## Entradas aprovadas

Este escopo consolida [intent-statement.md](../intent-capture/intent-statement.md), [feasibility-assessment.md](../feasibility/feasibility-assessment.md) e [constraint-register.md](../feasibility/constraint-register.md).

## Objetivo da entrega

Eliminar a possibilidade de um workflow AI-DLC no Codex alcançar `Completed` enquanto o trabalho permanece apenas local. Para qualquer workspace que seja um repositório Git, a conclusão passa a exigir revisão humana, branch remota, commit completo, Pull Request e confirmação do SHA pelo GitHub MCP.

## Resultado mínimo viável

O mínimo viável é uma transação de conclusão fail-closed. Todas as capacidades abaixo são Must Have e formam um único resultado indivisível:

1. Detectar se a política é aplicável ao workspace Git.
2. Validar remote GitHub e capacidades do GitHub MCP.
3. Derivar branch `feature/<nome-da-feature>` e impedir publicação direta em `main`.
4. Enumerar alterações rastreadas e não rastreadas, respeitando `.gitignore`.
5. Permitir atualização justificada do `.gitignore`, sempre visível na revisão.
6. Bloquear segredos ou credenciais antes do commit.
7. Exibir remote, branch, arquivos e mensagem de commit para aprovação humana.
8. Incluir na mensagem o trabalho realizado e a duração desde o início do intent.
9. Criar ou reutilizar branch/commit e executar push sem duplicação.
10. Criar ou localizar Pull Request pelo GitHub MCP.
11. Confirmar que o SHA local é consultável no GitHub.
12. Registrar evidências e somente então permitir `Completed`.
13. Manter o workflow incompleto e retomável quando qualquer passo falhar.

## Dentro do escopo

- Harness Codex.
- Todos os escopos AI-DLC executados em workspaces Git.
- Todas as rotas capazes de concluir normalmente ou antecipadamente um workflow.
- Publicação somente no fechamento total, imediatamente antes de `Completed`.
- Preflight Git/GitHub MCP antes do commit.
- Revisão e publicação do baseline atual do repositório, incluindo migração de arquivos e Kanban POC.
- Scanner bloqueante de segredos.
- Retry idempotente após efeitos parciais.
- Trilha auditável contendo aprovação, remote, branch, commit, PR, SHA, duração e falhas.
- Testes de sucesso, bloqueios, falhas externas e recuperação.
- Documentação de uso, mensagens de erro e procedimentos de retry.

## Fora do escopo

- Auto-merge do Pull Request.
- Force push.
- Push direto na branch `main`.
- Deploy de aplicação ou infraestrutura.
- Criação automática ou silenciosa de repositório GitHub.
- Suporte inicial a outros harnesses AI-DLC.
- Suporte a GitLab, Bitbucket ou outros provedores Git.
- Integração específica com GitHub Enterprise Server.
- Nova ferramenta paga ou segunda integração GitHub.
- Exclusão silenciosa de arquivos solicitados pelo usuário.

## Regras de aplicabilidade

| Situação | Resultado esperado |
|---|---|
| Workspace é repositório Git com remote GitHub válido | Publicação obrigatória antes de `Completed` |
| Workspace não é repositório Git | Registrar “não aplicável”; não executar publicação |
| Repositório Git sem remote GitHub válido | Bloquear conclusão |
| GitHub MCP ausente, sem autenticação ou capacidade necessária | Bloquear antes do commit |
| Segredo detectado | Bloquear commit e publicação |
| Push, PR ou consulta do SHA falha | Manter workflow incompleto e retomável |
| Branch/commit/PR já existe de tentativa anterior | Reutilizar após validar identidade e conteúdo |

## Critérios de sucesso

- 100% das conclusões aplicáveis possuem branch remota e Pull Request.
- 100% registram remote, branch, SHA local, SHA remoto confirmado e URL/número do PR.
- 100% apresentam lista completa de arquivos e mensagem antes do commit.
- 100% dos commits finais registram duração desde `Start Date`.
- 0 workflows chegam a `Completed` sem evidência remota válida.
- 0 segredos conhecidos são publicados pelo novo fluxo.
- 0 retries criam duplicação silenciosa de commit ou PR.

## Value Stream Map

Representação textual validável:

```text
Último estágio aprovado
  → verificar aplicabilidade Git
  → validar remote e GitHub MCP
  → derivar branch e conjunto de arquivos
  → verificar .gitignore e segredos
  → apresentar revisão pré-commit
  → aprovação humana
  → commit + push idempotentes
  → criar/localizar Pull Request
  → confirmar SHA no GitHub
  → gravar evidência auditável
  → liberar Completed
```

Qualquer falha depois da aprovação retorna para um checkpoint de retry e não para `Completed`.

## Dependências e sequência

1. Modelo de evidência e guarda terminal.
2. Descoberta do repositório, remote e conjunto de arquivos.
3. Proteção de segredos e revisão humana.
4. Publicação Git local.
5. Operações e confirmação pelo GitHub MCP.
6. Recuperação idempotente, auditoria e cobertura de regressão.

## Condições de aceite do escopo

O escopo estará entregue quando o cenário positivo publicar o baseline aprovado em `feature/github-publication`, abrir um Pull Request e comprovar o SHA; e quando todos os cenários negativos preservarem o workflow em estado não terminal com mensagem acionável e retry seguro.
