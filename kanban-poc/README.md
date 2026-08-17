# Kanban POC — Quadro de oficina

POC em Next.js para demonstrar a movimentação visual de cards existentes entre **A Fazer**, **Em Andamento** e **Concluído**.

## Pré-requisitos

- Node.js 20.19.0 ou superior
- npm 10 ou superior
- navegador Chromium desktop moderno para a verificação manual

## Executar localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:3000` e arraste qualquer ficha entre as três colunas.

## Verificações automatizadas

```bash
npm test -- --run
npm run lint
npm run typecheck
npm run build
```

Os testes são unitários e seguem a estratégia Minimal do POC. O estado vive somente no componente React: não há API, banco de dados, autenticação, armazenamento no navegador nem serviço externo.

## Limites deliberados

- Recarregar a página restaura os quatro cards e sua distribuição inicial.
- Não existem operações para criar, editar ou excluir cards.
- A interação-alvo usa ponteiro e a API HTML5 Drag and Drop em navegador desktop; toque e dispositivos móveis não são requisitos deste POC.

## Verificação manual residual — Build and Test

No próximo estágio, abrir a aplicação em Chromium desktop e registrar o **nome e a versão exatos do navegador**. Confirmar manualmente:

1. qualquer card inicia e conclui o arraste;
2. um drop em outra coluna move o card uma única vez e sem recarregar;
3. todas as seis direções entre as três colunas são permitidas;
4. um drop fora das colunas mantém o card na origem e não mostra mensagem.
