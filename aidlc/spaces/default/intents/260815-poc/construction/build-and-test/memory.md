# Build and Test Memory

## Interpretations

- 2026-08-15T17:16:00Z — Tratar a validação Chromium de FR-003 a FR-006 como requisito do estágio, apesar da estratégia Minimal; NFR-001 exige evidência no navegador real com produto e versão registrados.
- 2026-08-15T18:00:49Z — Aceitar a confirmação explícita do usuário como evidência funcional de navegador para FR-003 a FR-006; a validação foi realizada pelo usuário em `localhost:3000` e o comportamento foi declarado correto.
- 2026-08-15T18:11:29Z — Combinar a confirmação do usuário com evidência observável do Codex In-app Browser: o DOM mostrou cartões movidos e únicos, e o drop fora das colunas preservou distribuição e contadores sem erros no console.

## Deviations

- 2026-08-15T17:21:00Z — Não executar FR-003 a FR-006 no navegador nesta tentativa; o servidor local respondeu HTTP 200, mas nenhum navegador estava conectado e o runtime retornou `[]` após o diagnóstico prescrito. A política do skill impede substituição por automação externa.
- 2026-08-15T18:00:49Z — Encerrar a pendência sem registrar produto e versão exatos do navegador; o usuário dispensou uma segunda validação pelo agente e não informou esses metadados, que permanecem como limitação documental não bloqueante.

## Tradeoffs

- 2026-08-15T17:16:00Z — Manter somente instruções unitárias dedicadas; integração, performance e segurança não possuem fronteiras ou NFRs aplicáveis, enquanto a auditoria de dependências fornece uma checagem DevSecOps proporcional.
- 2026-08-15T18:11:29Z — Usar os eventos de mouse documentados do navegador embutido para a verificação do drop inválido depois que a interação de arraste de alto nível não acionou o HTML5 Drag and Drop; nenhuma automação externa foi introduzida.

## Open questions

- Nenhuma. A pendência de validação foi resolvida pela confirmação do usuário e por evidência observada pelo agente em 2026-08-15; a versão exata do Chromium permanece apenas como limitação conhecida da interface.
