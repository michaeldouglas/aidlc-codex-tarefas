# Perguntas da Análise de Requisitos

## Contexto confirmado

Estas perguntas refinam a [declaração de intenção](../../ideation/intent-capture/intent-statement.md), que limita o POC à movimentação visual de cards existentes entre **A Fazer**, **Em Andamento** e **Concluído**, sem CRUD nem persistência.

## 1. Forma de movimentação

Como o usuário deve mover um card entre as colunas?

- A. Arrastar e soltar o card
- B. Selecionar o card e depois selecionar a coluna de destino
- C. Usar botões de avanço e retorno no próprio card
- D. Oferecer arrastar e soltar e também botões
- X. Other (please specify)

[Answer]: A. Arrastar e soltar o card — 2026-08-15T15:47:28Z — **Mode:** chat

## 2. Ambiente de execução

Em qual ambiente o POC deve funcionar?

- A. Navegador desktop moderno, como página estática em HTML, CSS e JavaScript
- B. Navegador desktop moderno, usando React e Vite
- C. Navegadores desktop e móvel, incluindo interação por toque
- D. O agente pode escolher a opção mais simples que atenda ao POC
- X. Other (please specify)

[Answer]: X. Aplicação em Next.js executada em navegador desktop moderno — “é extamenteo isso só a questão do javascript que é com nextjs” — 2026-08-15T15:47:28Z — **Mode:** chat

## 3. Movimento inválido

O que deve acontecer quando o usuário tentar soltar um card fora de uma coluna válida?

- A. O card permanece silenciosamente na coluna original
- B. O card retorna à coluna original e uma mensagem breve é exibida
- C. O movimento inválido não precisa ser tratado neste POC
- X. Other (please specify)

[Answer]: A. O card permanece silenciosamente na coluna original — 2026-08-15T15:47:28Z — **Mode:** chat

## 4. Confirmação do resumo consolidado

O resumo consolidado representa corretamente os requisitos decididos para o POC?

- A. Sim, gerar o artefato de requisitos
- B. Não, são necessários ajustes
- X. Other (please specify)

[Answer]: A. Sim, gerar o artefato de requisitos — “1” — 2026-08-15T15:48:27Z — **Mode:** chat

## 5. Tratamento da falha do revisor

O revisor Product Lead não pôde iniciar porque o modelo fixado para esse agente não está disponível nesta conta. Como devemos prosseguir?

- A. Executar a revisão inline nesta sessão
- B. Manter a revisão pendente e retomá-la depois
- X. Other (please specify)

[Answer]: X. Corrigir o modelo do Product Lead para `gpt-5.6-sol` e repetir a revisão independente — “continue” — 2026-08-15T15:57:26Z — **Mode:** chat

## 6. Aprendizados para reutilização

Quais observações desta etapa devem virar práticas reutilizáveis? (select all that apply)

- A. Registrar Next.js como restrição estável deste projeto
- B. Registrar a falha transitória do modelo antigo do revisor
- C. Registrar que estratégia de testes do workflow não é requisito do produto
- D. Não registrar novos aprendizados
- X. Other (please specify)

[Answer]: A. Registrar Next.js como restrição estável deste projeto

[Raw input]: 1

[Answered at]: 2026-08-15T16:01:48.987Z

[Mode]: chat
