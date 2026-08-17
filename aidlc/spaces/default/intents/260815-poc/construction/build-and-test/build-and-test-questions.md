# Build and Test — Questões

## Q1 — Navegador Chromium indisponível

Os checks automatizados passaram, mas nenhum navegador está conectado. Como deseja tratar a validação obrigatória de FR-003 a FR-006 e NFR-001?

A. Conectar um navegador e retomar a validação (Recommended)
B. Adiar a validação e manter Build and Test incompleto
X. Other (please specify)

[Answer]: A

## Q2 — Validação manual do HTML5 Drag and Drop

No navegador aberto, execute estes dois passos:

1. Arraste **Mapear o fluxo principal** de **A Fazer** para **Em Andamento**. O contador deve mudar de `2 / 1 / 1` para `1 / 2 / 1`, sem recarregar a página e sem duplicar o card.
2. Arraste **Montar o protótipo** e solte fora das três colunas. O quadro deve permanecer inalterado e não deve exibir mensagem de erro.

A. Tudo funcionou como esperado (Recommended)
B. Encontrei um problema
X. Other (please specify)

[Answer]: Tudo funcionou (Recommended)

## Q3 — Repetição para evidência observável

A aba conectada ainda apresenta os contadores iniciais `2 / 1 / 1`. Na mesma aba `http://localhost:3000/`, mova agora **Mapear o fluxo principal** de **A Fazer** para **Em Andamento** e responda imediatamente, sem recarregar a página.

A. Movi agora (Recommended)
B. Não consigo mover o card
C. A página recarregou ou voltou ao estado inicial
X. Other (please specify)

[Answer]: pronto podemos seguir, eu ja fiz isso ta certo eu validei no navegador vc nao precisa validar

## Q4 — Aprendizados para próximas execuções

Quais aprendizados desta etapa devem virar práticas persistentes do projeto? Selecione todas as opções aplicáveis pelos ids. Para promover uma opção ao nível do time, indique, por exemplo, `c3 (team)`. Depois das seleções, informe também qualquer aprendizado adicional; use `sem adições` quando não houver.

- c1. Tratar a validação Chromium de FR-003 a FR-006 como requisito do estágio, apesar da estratégia Minimal.
- c2. Aceitar a confirmação explícita do usuário como evidência funcional de navegador para FR-003 a FR-006.
- c3. Combinar confirmação do usuário com evidência observável do navegador embutido.
- c4. Registrar a indisponibilidade inicial do navegador como desvio da tentativa.
- c5. Permitir encerramento sem a versão exata do navegador quando a interface aprovada não a expõe, mantendo a limitação documentada.
- c6. Manter somente instruções unitárias dedicadas quando integração, performance e segurança não tiverem fronteiras ou NFRs aplicáveis.
- c7. Usar eventos de mouse documentados do navegador embutido para verificar drop inválido quando o arraste de alto nível não acionar HTML5 Drag and Drop.

Combinação recomendada: `c1, c3, c5, c6, c7` no escopo de projeto. `c2` é mais fraco que c3, e `c4` descreve um incidente já superado.

[Answer]: o que são as ocpes eu nao sei

## Q5 — Escolha simplificada dos aprendizados

As opções não alteram o Kanban; elas somente registram práticas para próximas execuções do AI-DLC. Como deseja proceder?

A. Salvar a recomendação `c1, c3, c5, c6, c7` no escopo do projeto, sem adições (Recommended)
B. Não salvar nenhum aprendizado desta etapa
X. Other (please specify)

[Answer]: Salvar recomendação (Recommended)
