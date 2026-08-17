# Team-Level Rules

> This team's affirmed practices and corrections. Overrides aidlc-org.md.
> Populated by practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

<!-- Affirmed during practices-discovery. Example: -->
<!-- We use GitHub Flow with feature branches. Branches live 3-5 days max. -->
<!-- Hotfixes branch from main and merge back via expedited review. -->

- Medir a duração como tempo corrido desde o início do intent e registrar no commit quanto tempo foi necessário para concluir a tarefa ou projeto (learned 2026-08-16) <!-- cid:intent-capture:c2 -->
- Publicar todas as alterações modificadas no repositório após revisão prévia, exibindo remote, branch, lista de arquivos e mensagem antes do commit (learned 2026-08-16) <!-- cid:intent-capture:c3 -->
- Padronizar branches de publicação como `feature/<nome-da-feature>`, derivadas da feature do intent e exibidas na revisão pré-commit (learned 2026-08-16) <!-- cid:feasibility:c2 -->
- Permitir atualização criteriosa do `.gitignore` somente quando a mudança for incluída na revisão pré-commit (learned 2026-08-16) <!-- cid:feasibility:c3 -->
## Walking Skeleton

<!-- Affirmed during practices-discovery. Example: -->
<!-- We don't run a walking skeleton — our deployment pipeline is mature -->
<!-- and the slice cost outweighs the value at our maturity stage. -->

## Testing Posture

<!-- Affirmed at requirements-analysis. Example: -->
<!-- We use BDD. Specifications drive scenarios; scenarios drive code. -->
<!-- Each Unit ships with feature files in /features/. -->

## Deployment

<!-- Affirmed during practices-discovery. -->

- Tratar publicação como condição universal de conclusão; todo workflow em repositório Git deve publicar em branch remota e abrir Pull Request antes de alcançar Completed (learned 2026-08-16) <!-- cid:intent-capture:c1 -->
- Aplicar o gate obrigatório de publicação somente no fechamento total do workflow, cobrindo todos os escopos Codex quando o workspace for um repositório Git (learned 2026-08-16) <!-- cid:scope-definition:c2 -->
## Code Style

<!-- Team-specific conventions beyond the linter. Example: -->
<!-- - Prefer named exports over default exports -->
<!-- - All async functions return Result<T, E>, never throw -->

## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
