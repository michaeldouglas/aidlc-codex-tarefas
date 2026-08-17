# Intent Statement — Publicação obrigatória no GitHub

## Problem Statement

O AI-DLC pode atualmente declarar um workflow como `Completed` quando o código e os artefatos estão concluídos apenas no workspace local. Isso cria uma definição de pronto incompleta: o trabalho pode ter passado por construção e testes, mas continuar indisponível para colaboração, revisão e rastreabilidade no GitHub.

O problema foi evidenciado pelo POC anterior, que atingiu 100% dos estágios previstos sem publicar o projeto. A iniciativa redefine a conclusão: um workflow em repositório Git somente estará finalizado quando todas as alterações modificadas tiverem sido revisadas, commitadas, enviadas a uma branch remota, associadas a um Pull Request e confirmadas no GitHub pelo SHA do commit.

## Target Customer

- **Usuário principal:** pessoa que conduz projetos pelo AI-DLC e espera que “finalizado” signifique trabalho disponível no GitHub para revisão.
- **Beneficiários diretos:** desenvolvedores, mantenedores e revisores que dependem de branch, commit e Pull Request remotos para colaborar.
- **Beneficiários de governança:** responsáveis por segurança, auditoria e entrega que precisam de evidência verificável da publicação.

## Success Metrics

1. **100% dos workflows aplicáveis** que alcançarem `Completed` terão uma branch publicada e um Pull Request aberto no GitHub.
2. **Zero conclusões sem remote válido:** ausência de remote GitHub bloqueia o encerramento do workflow.
3. **Zero conclusões após falha de publicação:** push rejeitado, falha de autenticação ou confirmação remota ausente mantêm o workflow incompleto.
4. **100% das publicações concluídas** registram remote, branch, commit SHA e confirmação de que o SHA existe no GitHub.
5. **100% dos commits finais** descrevem o trabalho realizado e informam o tempo corrido entre o início do intent e o commit, no sentido de “levamos X tempo para fazer esta tarefa”.
6. **100% das publicações** apresentam, antes do commit, remote, branch, lista completa de arquivos modificados e mensagem planejada para aprovação humana.

## Initiative Trigger

O gatilho foi a conclusão de um workflow POC que gerou e validou o projeto localmente, mas não o publicou no GitHub. A divergência entre “workflow finalizado” e “projeto publicado” revelou uma lacuna na semântica de conclusão e motivou uma regra universal, verificável e bloqueante.

## Confirmed Policy

- A política vale para todos os workflows executados em repositórios Git.
- Todas as alterações modificadas presentes no repositório entram na revisão e no commit final.
- Antes do commit, o usuário revisa remote, branch, arquivos e mensagem planejada.
- Depois da aprovação, o fluxo cria o commit, publica a branch, abre o Pull Request e confirma o SHA no GitHub.
- Sem remote GitHub, o workflow não conclui.
- Se commit, push, abertura do Pull Request ou confirmação do SHA falharem, o workflow permanece incompleto.
- A mensagem do commit reflete o conteúdo trabalhado e inclui a duração total corrida da tarefa ou projeto.

## Scope Boundaries

**Incluído:** redefinição de `Completed`, verificação do repositório e do remote, revisão pré-commit, commit de todas as alterações modificadas, publicação em branch, abertura de Pull Request, comprovação remota do SHA, medição da duração e tratamento bloqueante de falhas.

**Fora do escopo:** merge automático do Pull Request, force push, publicação direta na branch principal, implantação em ambiente, criação silenciosa de repositório remoto e conclusão local quando a evidência remota não existir.

## Initial Scope Signal

O escopo inicial é **feature**: trata-se de uma mudança transversal no comportamento do AI-DLC, com impacto no estado terminal do workflow, integração com Git/GitHub, experiência de aprovação, auditoria e testes de regressão. A iniciativa não é uma simples configuração local; ela altera a definição de pronto para workflows futuros.
