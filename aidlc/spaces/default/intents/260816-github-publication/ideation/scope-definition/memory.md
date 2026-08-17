# Scope Definition Memory

## Interpretations

- 2026-08-16T21:21:48Z — Definir o valor mínimo como eliminação de qualquer transição falsa para `Completed`; publicação, PR e confirmação de SHA são partes inseparáveis do mesmo resultado.
- 2026-08-16T21:23:39Z — Aplicar o gate somente no fechamento total do workflow, cobrindo todos os escopos Codex quando o workspace for um repositório Git.

## Deviations

## Tradeoffs

- 2026-08-16T21:23:39Z — Incluir o baseline atual inteiro no PR final; a abrangência aumenta o risco de revisão, mitigado por scanner bloqueante e aprovação explícita.
- 2026-08-16T21:23:39Z — Ordenar o backlog por risco, estabilizando a guarda terminal e seus testes antes de integrar efeitos remotos.

## Open questions

- Nenhuma. O escopo consolidado foi confirmado em 2026-08-16.
