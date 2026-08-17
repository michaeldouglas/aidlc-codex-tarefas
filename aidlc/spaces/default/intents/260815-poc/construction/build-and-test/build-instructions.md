# Instruções de Build — Kanban POC

## Fontes e pré-requisitos

Estas instruções validam a aplicação produzida a partir de [`code-generation-plan.md`](../kanban-poc/code-generation/code-generation-plan.md) e resumida em [`code-summary.md`](../kanban-poc/code-generation/code-summary.md).

- Node.js `>=20.19.0`, conforme `kanban-poc/package.json`.
- npm compatível com o lockfile v3.
- Nenhuma variável de ambiente, banco de dados, API, autenticação ou serviço local adicional.
- Diretório de trabalho: `kanban-poc/`.

## Instalação reproduzível

```powershell
Set-Location kanban-poc
npm ci
```

Se a rede corporativa causar `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, mantenha TLS habilitado e repita usando os certificados do sistema:

```powershell
$env:NODE_OPTIONS='--use-system-ca'
npm ci
```

Nunca use `strict-ssl=false` ou equivalente.

## Build e verificações

Execute nesta ordem:

```powershell
npm run lint
npm run typecheck
npm test -- --run
npm run build
```

Critérios de sucesso:

- todos os comandos retornam código `0`;
- os 23 testes existentes passam sem skips;
- a rota `/` é pré-renderizada pelo Next.js;
- nenhum import, tipo ou artefato de build fica quebrado.

## Execução local e verificação

```powershell
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Abra `http://127.0.0.1:3000/` em Chromium desktop. Confirme três colunas simultâneas, cards iniciais e os fluxos FR-003 a FR-006. Registre o produto e a versão exatos do navegador em `build-test-results.md`.

## Solução de problemas

- `EBADENGINE`: confirme Node.js `>=20.19.0`.
- conflito de lockfile: não use `npm install`; restaure a coerência e execute `npm ci`.
- porta 3000 ocupada: encerre apenas o processo local responsável ou escolha outra porta e registre a alteração.
- falha de build: execute primeiro `npm run typecheck` e `npm run lint` para obter diagnóstico mais direto.
