# Intent Capture — Publicação obrigatória no GitHub

## Q1 — Abrangência da política

Em quais workflows a publicação no GitHub deve ser condição obrigatória para concluir?

A. Todos os escopos e todos os projetos que estejam em um repositório Git (Recommended)
B. Somente feature, mvp, poc e enterprise
C. Somente workflows que executem Construction
D. Configurável por projeto, com publicação obrigatória como padrão
E. Somente quando o usuário solicitar explicitamente
X. Other (please specify)

[Answer]: A — Todos os escopos e todos os projetos que estejam em um repositório Git. (2026-08-16T19:12:00Z; Mode: chat)

## Q2 — Resultado considerado publicado

Qual resultado deve definir que o projeto foi publicado com sucesso?

A. Commit enviado para uma branch remota e Pull Request aberto (Recommended)
B. Commit enviado diretamente para a branch principal
C. Commit enviado para qualquer branch remota, sem exigir Pull Request
D. Release ou tag criada no GitHub
E. Repositório remoto atualizado por qualquer estratégia configurada pelo projeto
X. Other (please specify)

[Answer]: A — Commit enviado para uma branch remota e Pull Request aberto. (2026-08-16T19:12:00Z; Mode: chat)

## Q3 — Repositório sem remote GitHub

O que deve acontecer quando o projeto não possuir um remote GitHub válido?

A. Bloquear a conclusão e pedir ao usuário para configurar ou autorizar a criação (Recommended)
B. Criar automaticamente um repositório privado na conta autenticada
C. Criar automaticamente um repositório público na conta autenticada
D. Registrar aviso e concluir sem publicar
E. Publicar em um repositório padrão da organização
X. Other (please specify)

[Answer]: A — Bloquear a conclusão quando não houver remote GitHub válido. (2026-08-16T19:12:00Z; Mode: chat)

## Q4 — Falha de autenticação, conflito ou push rejeitado

Como o workflow deve reagir quando a publicação falhar?

A. Permanecer incompleto e oferecer retry, corrigir configuração ou abortar (Recommended)
B. Tentar novamente automaticamente até três vezes e então concluir com aviso
C. Criar uma branch alternativa automaticamente
D. Concluir localmente e registrar a falha como pendência
E. Reverter o commit local criado para publicação
X. Other (please specify)

[Answer]: A — Manter o workflow incompleto quando o push falhar. (2026-08-16T19:12:00Z; Mode: chat)

## Q5 — Limite do conteúdo publicado

Em workspaces com vários projetos ou alterações não relacionadas, o que deve ser incluído?

A. Somente arquivos pertencentes ao intent e artefatos AI-DLC relacionados (Recommended)
B. Todas as alterações existentes no repositório
C. Somente o diretório da aplicação, sem artefatos AI-DLC
D. Perguntar sempre quais arquivos incluir
E. Usar a política Git existente do projeto
X. Other (please specify)

[Answer]: B — Todas as alterações existentes no repositório. (2026-08-16T19:14:00Z; Mode: chat)

## Q6 — Critério mensurável de sucesso

Qual evidência deve existir antes de o estado mudar para Completed?

A. Remote, branch, commit SHA e confirmação de que o SHA existe no GitHub (Recommended)
B. Apenas código de saída zero do comando de push
C. URL de Pull Request aberta e acessível
D. Commit local criado, mesmo sem confirmação remota
E. Registro manual do usuário confirmando que viu os arquivos no GitHub
X. Other (please specify)

[Answer]: A — Exibir remote, branch, commit SHA e confirmação de que o SHA existe no GitHub. (2026-08-16T19:12:00Z; Mode: chat)

## Q7 — Medição da duração no commit

Qual duração deve ser registrada na mensagem do commit?

A. Tempo corrido entre o início do intent e o momento do commit (Recommended)
B. Somente tempo ativo de execução computado pelo runtime AI-DLC
C. Duração de cada estágio e duração total
D. Duração informada manualmente pelo usuário
E. Não registrar quando a duração não puder ser calculada com precisão
X. Other (please specify)

[Answer]: A — Tempo corrido entre o início do intent e o momento do commit, expresso como “levamos X tempo para fazer esta tarefa”. (2026-08-16T19:14:00Z; Mode: chat)

## Q8 — Ordem da confirmação e do commit

Como conciliar a revisão antes do commit com a exigência de exibir o SHA, que só existe depois do commit?

A. Antes: exibir remote, branch, arquivos e mensagem; após aprovação: commit, push, PR e confirmação do SHA no GitHub (Recommended)
B. Criar o commit local primeiro, exibir o SHA e pedir aprovação antes do push
C. Commitar e publicar automaticamente; exibir todas as evidências somente ao final
D. Criar commit temporário para revisão e substituí-lo após aprovação
E. Exigir duas aprovações: uma antes do commit e outra antes do push
X. Other (please specify)

[Answer]: A — Antes do commit, exibir remote, branch, arquivos e mensagem; após aprovação, criar commit, fazer push, abrir PR e confirmar o SHA no GitHub. (2026-08-16T19:14:00Z; Mode: chat)

## Q9 — Confirmação consolidada

O conjunto completo de decisões está correto para gerar os artefatos de Intent Capture?

A. Sim, está correto (Recommended)
B. Não, quero alterar uma ou mais decisões
X. Other (please specify)

[Answer]: A — Sim, está correto. (2026-08-16T19:16:00Z; Mode: chat)

## Q10 — Aprendizados persistentes

Quais decisões deste estágio devem ser preservadas para futuras execuções do AI-DLC? Informe também qualquer aprendizado adicional, ou “sem adições”.

A. Salvar c1, c2 e c3 no escopo do time, sem adições (Recommended)
B. Salvar c1, c2 e c3 somente neste projeto, sem adições
C. Não salvar aprendizados deste estágio
X. Other (please specify)

[Answer]: A — Salvar c1, c2 e c3 no escopo do time, sem adições. (2026-08-16T19:31:05Z; Mode: chat)
