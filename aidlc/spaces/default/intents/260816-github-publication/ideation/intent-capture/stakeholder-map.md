# Stakeholder Map — Publicação obrigatória no GitHub

## Stakeholders principais

| Stakeholder | Interesse | Impacto esperado | Papel |
|---|---|---|---|
| Usuário condutor do AI-DLC | Ter certeza de que “finalizado” significa publicado e revisável | Recebe revisão pré-commit e evidência pós-publicação | Decisor principal |
| Mantenedores do AI-DLC | Preservar o estado determinístico, a auditabilidade e a compatibilidade dos escopos | Precisam incorporar a publicação à semântica de conclusão | Responsáveis pela solução |
| Desenvolvedores | Entender exatamente quais alterações serão publicadas e com qual mensagem | Passam a receber branch e PR obrigatórios | Usuários operacionais |
| Revisores e donos do repositório | Receber mudanças por Pull Request, sem push direto na principal | Ganham um ponto consistente de revisão | Aprovadores do código |
| Segurança e governança | Evitar publicação no destino errado e manter evidência rastreável | Dependem de remote, branch, SHA e registro de falhas | Influenciadores e validadores |
| Administradores do GitHub | Manter autenticação, permissões e políticas de branch | Remote ou credenciais inválidos passam a bloquear conclusão | Provedores de acesso |

## Decisões e responsabilidades

| Decisão | Responsável | Consultados | Evidência necessária |
|---|---|---|---|
| Aprovar remote, branch, arquivos e mensagem | Usuário condutor | Desenvolvedores e mantenedores | Confirmação humana antes do commit |
| Definir o conteúdo do commit | Política confirmada pelo usuário | Mantenedores | Todas as alterações modificadas listadas |
| Confirmar publicação | AI-DLC | GitHub | Branch remota, Pull Request e SHA verificável |
| Tratar falha de push ou autenticação | Usuário condutor com suporte do AI-DLC | Administrador do GitHub | Workflow permanece incompleto até resolução |
| Aprovar e fazer merge do Pull Request | Dono/revisor do repositório | Desenvolvedores | Fora do critério de conclusão desta iniciativa |

## Necessidades de comunicação

- **Antes do commit:** mostrar remote, branch de destino, arquivos modificados, mensagem descritiva e duração calculada.
- **Durante falhas:** explicar a causa, preservar o trabalho local e apresentar ações de correção sem marcar o workflow como concluído.
- **Depois da publicação:** mostrar URL do Pull Request, remote, branch, commit SHA e confirmação de existência do SHA no GitHub.
- **No audit trail:** registrar as decisões humanas e os resultados de cada ação que afeta o estado de conclusão.

## Riscos e alinhamentos

- A escolha de incluir todas as alterações modificadas aumenta o risco de misturar trabalhos; a revisão pré-commit é o controle humano obrigatório.
- A política de branch e Pull Request está alinhada à necessidade de evitar publicação direta na branch principal.
- Credenciais ou remotes ausentes deixam de ser avisos e passam a ser bloqueadores explícitos.
- O tempo informado no commit representa duração corrida do intent, não uma estimativa de esforço humano ativo.
