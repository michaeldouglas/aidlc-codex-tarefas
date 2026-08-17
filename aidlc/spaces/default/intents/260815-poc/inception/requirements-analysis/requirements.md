# Requisitos — Kanban simples em Next.js

## Análise da intenção

O POC deve demonstrar, em um navegador desktop moderno, a movimentação visual de cards existentes entre três estados de um quadro Kanban. O valor está na interação observável de arrastar e soltar, não na gestão completa ou durável de tarefas.

Fonte principal: [`intent-statement.md`](../../ideation/intent-capture/intent-statement.md). As decisões de interação e tecnologia foram confirmadas em [`requirements-analysis-questions.md`](requirements-analysis-questions.md).

## Requisitos funcionais

### FR-001 — Exibir o quadro Kanban

- **Prioridade:** Must
- **Requisito:** O sistema deve exibir simultaneamente três colunas identificadas como **A Fazer**, **Em Andamento** e **Concluído**.
- **Critério de aceitação:** Dado que a página foi carregada, quando o quadro for exibido, então as três colunas devem estar visíveis com esses rótulos distintos.
- **Fonte:** Declaração de intenção — Métricas de sucesso e Sinal inicial de escopo.

### FR-002 — Exibir cards de exemplo

- **Prioridade:** Must
- **Requisito:** O sistema deve iniciar com cards de exemplo já distribuídos no quadro, sem exigir criação pelo usuário.
- **Critério de aceitação:** Dado um carregamento inicial, quando o quadro for exibido, então deve existir ao menos um card de exemplo visível em uma das colunas.
- **Fonte:** Declaração de intenção — cards de exemplo previamente disponíveis.

### FR-003 — Arrastar um card existente

- **Prioridade:** Must
- **Requisito:** O usuário deve conseguir iniciar e concluir uma operação de arrastar e soltar em qualquer card de exemplo.
- **Critério de aceitação:** Dado um card visível, quando o usuário o arrastar, então a interface deve reconhecer o card como o item em movimentação até que ele seja solto.
- **Fonte:** Pergunta 1 — opção A confirmada.

### FR-004 — Mover para uma coluna válida

- **Prioridade:** Must
- **Requisito:** Ao soltar um card sobre uma coluna válida diferente da atual, o sistema deve transferi-lo para a coluna de destino.
- **Critério de aceitação:** Dado um card em **A Fazer**, quando ele for solto sobre **Em Andamento**, então deve aparecer uma única vez em **Em Andamento** e deixar de aparecer em **A Fazer**.
- **Fonte:** Declaração de intenção — Métricas de sucesso.

### FR-005 — Permitir movimentação entre todos os estados

- **Prioridade:** Must
- **Requisito:** Cada card deve poder ser movimentado em qualquer direção entre as três colunas, sem impor uma sequência obrigatória.
- **Critério de aceitação:** Dado um card em qualquer coluna, quando ele for solto sobre uma das outras duas colunas, então sua nova coluna deve corresponder ao destino selecionado.
- **Fonte:** Declaração de intenção — movimentação entre os três estados.

### FR-006 — Preservar o estado em movimento inválido

- **Prioridade:** Must
- **Requisito:** Se um card for solto fora de uma coluna válida, o sistema deve mantê-lo na coluna de origem sem exibir mensagem.
- **Critério de aceitação:** Dado um card em **Em Andamento**, quando ele for solto fora das três colunas, então deve permanecer uma única vez em **Em Andamento** e nenhuma mensagem deve ser apresentada.
- **Fonte:** Pergunta 3 — opção A confirmada.

## Requisitos não funcionais

### NFR-001 — Plataforma

- **Prioridade:** Must
- **Requisito:** O POC deve ser implementado com Next.js e funcionar em navegador desktop moderno.
- **Verificação:** A aplicação deve iniciar pelo comando de desenvolvimento documentado do projeto e permitir o fluxo FR-003 a FR-006 em um navegador Chromium desktop. O relatório de teste deve registrar o nome e a versão exatos do navegador utilizado.
- **Fonte:** Pergunta 2 — resposta livre confirmando Next.js.

### NFR-002 — Atualização sem recarga

- **Prioridade:** Must
- **Requisito:** Uma movimentação válida deve atualizar imediatamente o quadro no cliente, sem recarregar a página.
- **Verificação:** Após um drop válido, a coluna de destino deve refletir o novo estado durante a mesma interação e a página não deve navegar nem recarregar.
- **Fonte:** Declaração de intenção — atualização visual imediata.

### NFR-003 — Escopo local e sem persistência

- **Prioridade:** Must
- **Requisito:** O estado dos cards deve permanecer apenas durante a sessão atual da página; o POC não deve depender de banco de dados, API própria ou autenticação.
- **Verificação:** O fluxo completo deve funcionar sem configurar serviço externo e um novo carregamento pode restaurar os cards de exemplo ao estado inicial.
- **Fonte:** Declaração de intenção — itens fora do escopo e premissas.

## Restrições

- **C-001:** usar Next.js como framework da aplicação.
- **C-002:** suportar o fluxo principal em navegador desktop moderno com interação de ponteiro.
- **C-003:** não criar operações de inclusão, edição ou exclusão de cards.
- **C-004:** não introduzir backend, banco de dados, autenticação ou colaboração.

## Premissas

- Os cards e seus identificadores podem ser definidos como dados locais de exemplo.
- O POC será executado localmente pelo desenvolvedor.
- Suporte específico a toque e teclado não foi solicitado para esta demonstração desktop.
- Recarregar a página pode restaurar o conjunto e a distribuição iniciais dos cards.

## Fora do escopo

- criar, editar ou excluir cards;
- persistir movimentações após recarregar ou encerrar a demonstração;
- autenticação, autorização e múltiplos usuários;
- colaboração em tempo real;
- relatórios, filtros, busca e notificações;
- backend, banco de dados ou integrações externas;
- suporte móvel ou por toque como requisito obrigatório.

## Rastreabilidade

| ID | Origem | Design/Unidade | Teste |
|---|---|---|---|
| FR-001 | Intent Capture | N/A — estágios de design omitidos no POC | A definir em Build and Test |
| FR-002 | Intent Capture | N/A — estágios de design omitidos no POC | A definir em Build and Test |
| FR-003 | Requirements Q1 | N/A — estágios de design omitidos no POC | A definir em Build and Test |
| FR-004 | Intent Capture | N/A — estágios de design omitidos no POC | A definir em Build and Test |
| FR-005 | Intent Capture | N/A — estágios de design omitidos no POC | A definir em Build and Test |
| FR-006 | Requirements Q3 | N/A — estágios de design omitidos no POC | A definir em Build and Test |
| NFR-001 | Requirements Q2 | N/A — estágios de design omitidos no POC | A definir em Build and Test |
| NFR-002 | Intent Capture | N/A — estágios de design omitidos no POC | A definir em Build and Test |
| NFR-003 | Intent Capture | N/A — estágios de design omitidos no POC | A definir em Build and Test |

## Questões abertas

Nenhuma questão bloqueante permanece para o escopo POC aprovado.

## Review — Iteração 1 (superada)

**Veredito:** NOT-READY

### Achados bloqueantes

1. **A coleta de respostas está incompleta.** A pergunta 5 de `requirements-analysis-questions.md` mantém o campo `[Answer]:` vazio. A etapa determina que todas as respostas sejam preenchidas antes da geração e revisão dos requisitos. O artefato deve registrar a decisão tomada para o tratamento da revisão e só então afirmar que a coleta está completa.
2. **A seção de questões abertas contradiz a evidência disponível.** `Nenhuma questão bloqueante permanece` não é verdadeiro enquanto a pergunta 5 estiver sem resposta. A afirmação deve ser ajustada após a resolução e registrada de forma coerente nos dois artefatos.
3. **C-005 não possui fonte rastreável nos materiais revisados.** A restrição `manter a estratégia de testes Minimal definida no estado AI-DLC` não deriva de nenhuma resposta registrada, não aparece na matriz de rastreabilidade e introduz uma decisão externa ao artefato. Remover a restrição ou indicar uma origem autorizada e explícita; uma configuração do processo não deve ser apresentada como requisito do produto sem necessidade de usuário ou negócio.
4. **NFR-001 não é reproduzível como critério de QA.** `uma versão atual de navegador baseado em Chromium` muda com o tempo e não define navegador, versão mínima nem matriz suportada. Fixar um alvo verificável compatível com a resposta do usuário, ou explicitar que a validação ocorrerá em um navegador e versão registrados no momento do teste.

### Observações não bloqueantes

- Os requisitos funcionais cobrem o fluxo principal, movimentações entre todas as colunas e o drop inválido, com critérios de aceitação observáveis.
- FR-001 a FR-006 e NFR-001 a NFR-003 possuem origem declarada, mas C-001 a C-005 e as premissas não participam da matriz de rastreabilidade. Para rastreabilidade completa, incluir todas as restrições e premissas que condicionem implementação ou testes, ou remover as que apenas repetem requisitos já identificados.

## Review

**Iteração:** 2

**Veredito:** READY

### Validação dos achados anteriores

1. A pergunta 5 está respondida e registra a decisão de corrigir o modelo e repetir a revisão independente.
2. A declaração de que não há questões bloqueantes agora é coerente com todos os campos `[Answer]:` preenchidos.
3. C-005 foi removida; não resta requisito de produto apoiado apenas em configuração externa do processo.
4. NFR-001 agora define uma verificação reproduzível para o POC: execução em Chromium desktop com nome e versão exatos registrados no relatório de teste.

### Conclusão

Os requisitos estão alinhados às respostas registradas, cobrem o fluxo principal e o erro de drop inválido, possuem critérios observáveis e delimitam explicitamente persistência, CRUD, backend, autenticação, colaboração, dispositivos móveis e toque. Engenharia pode iniciar sem depender de decisão adicional do usuário, e QA consegue derivar testes para FR-001 a FR-006 e NFR-001 a NFR-003.

### Recomendação não bloqueante

- Em uma evolução futura da rastreabilidade, incluir C-001 a C-004 e as premissas que condicionem implementação ou testes na matriz, vinculando-as às fontes já declaradas no artefato.
