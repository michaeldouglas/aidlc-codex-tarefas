# Resultados de Build and Test — Kanban POC

## Fontes verificadas

Estes resultados verificam a implementação definida em [`code-generation-plan.md`](../kanban-poc/code-generation/code-generation-plan.md) e registrada em [`code-summary.md`](../kanban-poc/code-generation/code-summary.md).

## Ambiente

- Aplicação: `kanban-poc/`
- Node.js: `v24.11.1`
- npm: `11.11.0`
- Sistema operacional: Windows
- Navegador: validação funcional concluída pelo usuário e observada pelo agente no Codex In-app Browser, baseado em Chromium, em `localhost:3000`; a interface aprovada não expôs a versão exata do engine.

## Build e análise estática

- `npm ci`: **PASS** — 440 pacotes instalados a partir do lockfile.
- `npm run lint`: **PASS** — 0 violações.
- `npm run typecheck`: **PASS** — 0 erros.
- `npm run build`: **PASS** — a primeira tentativa encontrou `EBUSY` em um arquivo de log porque havia dois servidores locais concorrentes; após encerrar somente os quatro processos identificados do projeto, a execução final compilou Next.js 16.3.1 e pré-renderizou `/` como conteúdo estático.
- Revalidação em `2026-08-16T18:52Z`: **PASS** — lint, typecheck e build foram repetidos com sucesso; `/` permaneceu pré-renderizada como conteúdo estático.

## Testes unitários

- Comando: `npm test -- --run`.
- Resultado: **PASS** — 5 arquivos, 23 testes aprovados, 0 falhas, 0 skips.
- Duração informada pelo Vitest na revalidação de `2026-08-16`: 7,37 s.

## Validação em navegador

- Status: **PASS (validação humana e evidência observada pelo agente)**.
- O servidor de produção respondeu HTTP 200 em `http://127.0.0.1:3000/` e iniciou em 389 ms.
- O usuário confirmou em 2026-08-15 que validou a aplicação no navegador, que o comportamento está correto e que não é necessária uma segunda validação pelo agente.
- A confirmação humana cobre FR-003 a FR-006: mover cartões entre colunas, refletir imediatamente o novo estado, não duplicar cartões e preservar o estado em drop inválido.
- Na nova tentativa solicitada pelo usuário, o agente observou no DOM que `Mapear o fluxo principal` estava em **Em Andamento** e `Montar o protótipo` em **A Fazer**, cada cartão aparecendo uma única vez, com contadores `2 / 1 / 1`. Isso evidencia movimentos válidos sem perda ou duplicação.
- O agente soltou `Montar o protótipo` sobre o cabeçalho, fora das três colunas, usando eventos de mouse da interface documentada do navegador. A distribuição dos cartões e os contadores permaneceram exatamente iguais e não houve erro no console, evidenciando FR-006.
- Nenhum Playwright externo foi usado.
- Limitação de evidência: o Codex In-app Browser informa engine Chromium, mas sua interface aprovada não expõe a versão exata.

## Segurança de dependências

- `npm audit --omit=dev --audit-level=high`: **PASS** — 0 vulnerabilidades runtime.
- A instalação usou certificados do sistema com TLS habilitado.
- Na revalidação de `2026-08-16`, a primeira consulta falhou na cadeia de confiança corporativa; a repetição com `NODE_OPTIONS=--use-system-ca` passou com 0 vulnerabilidades, sem desabilitar TLS.

## Falhas e cobertura

- Falhas automatizadas: 0.
- Skips: 0.
- Cobertura unitária de requisitos: 9/9 com evidência mapeada.
- Cobertura de NFR-001 no navegador real: atendida pela validação humana e pela observação do agente no Codex In-app Browser; a versão exata do Chromium não foi exposta.
- Cobertura percentual: não coletada pela estratégia Minimal.
