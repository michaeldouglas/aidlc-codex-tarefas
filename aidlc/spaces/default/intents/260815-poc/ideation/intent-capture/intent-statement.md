# Declaração de Intenção — Kanban simples

## Problema

É necessário demonstrar, de forma simples e visual, a movimentação de cards existentes entre os estados de um quadro Kanban. A iniciativa não pretende resolver a gestão completa de tarefas; ela deve apenas tornar a interação de movimentação observável e verificável.

## Público-alvo

O público principal é o próprio desenvolvedor, usando o POC para estudo e demonstração pessoal. Não há, neste momento, uma audiência externa nem uma equipe que dependa da solução.

## Métricas de sucesso

- Todos os cards de exemplo podem ser movimentados entre **A Fazer**, **Em Andamento** e **Concluído** sem erro.
- Após uma movimentação, cada card aparece somente no estado de destino escolhido.
- A demonstração deixa visualmente claro o estado atual de cada card.

## Motivação

O POC é necessário agora para visualizar e experimentar rapidamente a interação de movimentação de cards antes de considerar qualquer funcionalidade adicional.

## Sinal inicial de escopo

O escopo indicado é **POC mínimo**.

Incluído:

- quadro com três estados;
- cards de exemplo previamente disponíveis;
- movimentação de cards entre os estados;
- atualização visual imediata do quadro.

Fora do escopo:

- criar, editar ou excluir cards;
- autenticação ou múltiplos usuários;
- colaboração;
- relatórios;
- persistência após encerrar ou recarregar a demonstração.

## Premissas

- O valor do POC está na interação visual, não na gestão durável de tarefas.
- Novas funcionalidades só entram no escopo mediante decisão explícita em etapa posterior.
