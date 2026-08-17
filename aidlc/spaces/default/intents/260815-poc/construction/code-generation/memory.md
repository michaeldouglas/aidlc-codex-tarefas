# Code Generation Memory

## Interpretations

- 2026-08-15T16:08:25Z — Isolar a aplicação em `kanban-poc/`; a raiz contém somente diretórios e arquivos do framework AI-DLC, portanto um subdiretório de produto evita colisões e continua fora do record do intent.
- 2026-08-15T16:08:25Z — Tratar os requisitos aprovados como contrato suficiente do POC; `units-generation`, `application-design` e os designs de Construction foram omitidos por escopo, então o plano não reconstrói conteúdo para esses artefatos ausentes.
- 2026-08-15T16:13:54Z — Aplicar `frontend-design` e `vercel-react-best-practices` durante toda a PART 2; a orientação humana refina a execução visual e os padrões React/Next.js sem modificar funcionalidade, escopo ou arquitetura aprovável.
- 2026-08-15T16:40:00Z — Manter o workspace local como fonte principal e usar o GitHub MCP apenas para consultas necessárias ao remoto `michaeldouglas/aidlc-codex-tarefas`, issues ou pull requests; ao final da unidade, avaliar commit, push e criação ou atualização de PR sem incluir mudanças preexistentes não relacionadas.
- 2026-08-15T16:53:15Z — Considerar a aplicação pronta para handoff quando testes, lint, typecheck, build e buscas negativas convergirem; a validação Chromium com versão registrada pertence ao estágio Build and Test conforme o próprio NFR-001.
- 2026-08-15T17:02:38Z — Derivar o pré-requisito de Node do requisito mais estrito entre todas as ferramentas de produção e teste, registrando-o tanto na documentação quanto em `engines.node`; o app e sua suíte são um único contrato de execução.

## Deviations

- 2026-08-15T16:08:25Z — Planejar somente PART 1 antes da geração; a PART 2 foi deliberadamente mantida sem execução para preservar o gate humano de aprovação do plano exigido pelo estágio.
- 2026-08-15T16:53:15Z — Não executar inspeção visual automatizada; nenhum navegador estava conectado à sessão, então a verificação manual residual foi preservada no README sem bloquear as verificações de geração disponíveis.
- 2026-08-15T17:12:00Z — Registrar a iteração única degradada como unidade `kanban-poc`; o validador determinístico de estágios `for_each: unit-of-work` exige `construction/<unidade>/code-generation/`, embora o escopo POC tenha omitido `units-generation` e o directive não carregue `unit`.
- 2026-08-15T16:53:15Z — Repetir a instalação npm com certificados do sistema após falha de cadeia de confiança; TLS permaneceu habilitado e nenhuma configuração insegura foi introduzida.

## Tradeoffs

- 2026-08-15T16:08:25Z — Preferir a API HTML5 Drag and Drop a uma biblioteca externa; o POC exige apenas interação de ponteiro em desktop, e a opção nativa reduz dependências sem ampliar o escopo para toque ou teclado.
- 2026-08-15T16:08:25Z — Usar estado React e funções puras em vez de repository/API/storage; isso satisfaz atualização imediata e reset por recarga, mantendo NFR-003 e C-004 explícitos na estrutura.
- 2026-08-15T16:13:54Z — Adotar uma estética de oficina editorial com implementação CSS contida; a direção oferece identidade visual clara e feedback de drag/drop sem dependências, features ou complexidade arquitetural adicionais.
- 2026-08-15T16:53:15Z — Adiar commit, push e PR mesmo com a unidade verde; isso preserva a autoridade do conductor e evita misturar o POC com o grande conjunto de mudanças preexistentes do workspace.

## Open questions

- 2026-08-15T16:53:15Z — Build and Test deve executar FR-003 a FR-006 em Chromium desktop e registrar nome e versão exatos do navegador; esta é uma evidência residual não bloqueante para Code Generation.
