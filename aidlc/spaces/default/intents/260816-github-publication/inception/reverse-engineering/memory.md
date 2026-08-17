# Reverse Engineering Memory

## Interpretations

- 2026-08-16T23:01:00Z — O intent possui conjunto de repositórios vazio, portanto o workspace raiz é tratado como repositório único `aidlc`; o caminho foi resolvido pelo utilitário como `aidlc/spaces/default/codekb/aidlc/`.
- 2026-08-16T23:25:11Z — A guarda de publicação deve cobrir o caminho canônico `handleReport` → `handleApprove` → `handleCompleteWorkflow` e também impedir os bypasses de `handleFinalize` e `handleSet`.

## Deviations

- 2026-08-16T23:01:00Z — Nenhum desvio planejado; o scan será executado novamente para garantir frescor do CodeKB brownfield.
- 2026-08-16T23:25:11Z — Os sensores importados não aceitaram os outputs porque seus manifests filtram apenas `aidlc-docs` e `intents`, embora o contrato do estágio grave em `codekb`; foi executada verificação manual equivalente, confirmando exatamente nove arquivos, 7–10 seções H2 por arquivo, cercas balanceadas e zero upstreams declarados.

## Tradeoffs

- 2026-08-16T23:01:00Z — O scan cobre o repositório completo, com foco adicional nos caminhos de conclusão, auditoria, Git, MCP e testes relevantes ao intent.
- 2026-08-16T23:25:11Z — Operações de rede para push, PR e confirmação do SHA não devem ocorrer dentro do lock de `handleCompleteWorkflow`; um protocolo idempotente separado deve produzir evidência antes da mutação terminal atômica.

## Open questions

- 2026-08-16T23:01:00Z — Resolvido em 2026-08-16T23:25:11Z: `handleCompleteWorkflow` concentra a conclusão canônica, com bypasses em `handleFinalize` e `handleSet`, e não existe suíte local do núcleo protegendo esses caminhos.
- 2026-08-16T23:25:11Z — Avaliar a ampliação do filtro dos sensores `required-sections` e `upstream-coverage` para incluir `codekb`, evitando que Reverse Engineering dependa de verificação manual.
