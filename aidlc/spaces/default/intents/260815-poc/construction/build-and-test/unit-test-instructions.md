# Instruções de Testes Unitários — Kanban POC

## Contrato e estratégia

A suíte deriva dos requisitos aprovados e do mapeamento em [`code-generation-plan.md`](../kanban-poc/code-generation/code-generation-plan.md), com resultados de geração registrados em [`code-summary.md`](../kanban-poc/code-generation/code-summary.md). A estratégia ativa é **Minimal**: cobertura dirigida por requisito e happy path por componente.

O conjunto existente contém 23 testes em 5 arquivos. Ele excede a faixa orientativa de 5–15 porque cobre as seis transições dirigidas entre colunas, casos de borda do modelo e o fluxo dos componentes sem introduzir integração ou E2E.

## Framework e ambiente

- Vitest com ambiente `jsdom`.
- React Testing Library e matchers de `@testing-library/jest-dom`.
- Setup em `src/test/setup.ts`, com limpeza automática.
- Dados locais determinísticos definidos pelo modelo Kanban; sem rede, storage ou serviços externos.

## Comandos

Suíte completa e não interativa:

```powershell
Set-Location kanban-poc
npm test -- --run
```

Modo de observação durante desenvolvimento:

```powershell
npm run test:watch
```

Filtro de arquivo:

```powershell
npm test -- --run src/features/kanban/KanbanBoard.test.tsx
```

## Cobertura por requisito

| Requisito | Evidência unitária principal |
|---|---|
| FR-001 | `KanbanBoard.test.tsx` valida A Fazer, Em Andamento e Concluído |
| FR-002 | `KanbanBoard.test.tsx` valida cards iniciais |
| FR-003 | `KanbanCard.test.tsx` valida início e payload do drag |
| FR-004 | `KanbanBoard.test.tsx` valida transferência única e remoção da origem |
| FR-005 | `kanban-model.test.ts` valida as seis transições dirigidas |
| FR-006 | `KanbanBoard.test.tsx` e modelo preservam estado em drop inválido |
| NFR-001 | `page.test.tsx` valida a página; Chromium real é verificado separadamente |
| NFR-002 | `KanbanBoard.test.tsx` valida atualização síncrona sem navegação |
| NFR-003 | modelo e remontagem validam reset e ausência de persistência |

## Critérios de aprovação

- 23 testes aprovados, 0 falhas e 0 skips.
- Evidência primária para FR-001 a FR-006 e NFR-001 a NFR-003.
- Happy path de `KanbanCard`, `KanbanColumn`, `KanbanBoard` e página.
- Casos de borda para card inexistente, mesma coluna e destino inválido.
- Não há meta percentual de cobertura nesta estratégia; a métrica é cobertura de requisitos 9/9.
