# Project-Level Rules

> Project-specific overrides and corrections. Overrides aidlc-team.md
> and aidlc-org.md. Populated by practices-discovery and the
> self-learning loop.
>
> Use sparingly: most teams don't need a project layer. Reach for it
> only when this specific project deviates from team-wide practice in a
> stable, durable way (e.g., "this monorepo project rebases even though
> our team default is squash"; "this legacy project skips the test
> floor because the existing suite is unsalvageable and we accept
> that").

## Way of Working

<!-- Project-specific override. Example: -->
<!-- This monorepo project rebases instead of squash-merging because -->
<!-- the per-package commit history is the audit trail we depend on -->
<!-- for partial-rollback decisions. Override applies to this project -->
<!-- only. -->

- Manter o workspace local como fonte principal e usar o GitHub MCP apenas para consultas necessárias ao remoto `michaeldouglas/aidlc-codex-tarefas`, issues ou pull requests (learned 2026-08-15) <!-- cid:code-generation:c4 -->
- Adotar modelo híbrido de publicação: Git preserva staging, commit e push locais; o GitHub MCP executa o Pull Request e confirma o SHA remoto (learned 2026-08-16) <!-- cid:market-research:c5 -->
- Quando não houver equipe humana nomeada, estruturar a execução como um mob virtual orientado por papéis, mantendo o usuário como sponsor e aprovador e os agentes como executores por especialidade (learned 2026-08-16) <!-- cid:team-formation:c2 -->
- Envolver apoio externo somente diante de um bloqueio real de autoridade, permissão ou integração, sem reservar capacidade de terceiros antecipadamente (learned 2026-08-16) <!-- cid:team-formation:c5 -->
- Usar índice Git alternativo e commit-tree para preservar a branch e o índice atuais enquanto se materializa deterministicamente o delta sobre a branch default remota. (learned 2026-08-17) <!-- cid:application-design:c9 -->
- Quando User Stories for pulado por composição aprovada, mapear os requisitos diretamente às unidades e não inventar identificadores de histórias. (learned 2026-08-17) <!-- cid:units-generation:c1 -->
- Para esta publicação obrigatória, usar quatro unidades coesas que preservem contratos compartilhados e fronteiras de efeitos colaterais sem fragmentação por componente. (learned 2026-08-17) <!-- cid:units-generation:c4 -->
## Walking Skeleton

<!-- Project-specific override. Example: -->
<!-- This project skips the walking skeleton because we're rewriting -->
<!-- an existing service in-place — there's no greenfield bootstrap -->
<!-- to gate. -->

## Testing Posture

<!-- Project-specific override. -->

- Tratar a validação Chromium de FR-003 a FR-006 como requisito do estágio, apesar da estratégia Minimal (learned 2026-08-16) <!-- cid:build-and-test:c1 -->
- Combinar a confirmação do usuário com evidência observável do Codex In-app Browser para validar movimentos, unicidade dos cartões e drop inválido (learned 2026-08-16) <!-- cid:build-and-test:c3 -->
- Manter somente instruções unitárias dedicadas quando integração, performance e segurança não tiverem fronteiras ou NFRs aplicáveis (learned 2026-08-16) <!-- cid:build-and-test:c6 -->
- Usar eventos de mouse documentados do navegador embutido para verificar drop inválido quando o arraste de alto nível não acionar HTML5 Drag and Drop (learned 2026-08-16) <!-- cid:build-and-test:c7 -->
## Deployment

<!-- Project-specific override. -->

- Reutilizar o GitHub MCP já disponível como integração remota oficial do fluxo Codex (learned 2026-08-16) <!-- cid:market-research:c2 -->
- Cobrir com a guarda de publicação o caminho canônico `handleReport` → `handleApprove` → `handleCompleteWorkflow` e impedir bypasses terminais por `handleFinalize` ou `handleSet` (learned 2026-08-16) <!-- cid:reverse-engineering:c2 -->
- Executar push, criação de Pull Request e confirmação de SHA em protocolo idempotente fora do lock de `handleCompleteWorkflow`, produzindo evidência antes da mutação terminal atômica (learned 2026-08-16) <!-- cid:reverse-engineering:c6 -->
- Para publicação Codex, usar a branch default do GitHub como base e alvo, abrir PR pronto para revisão, vincular a aprovação a um snapshot imutável, não permitir bypass de segredos, reutilizar somente uma identidade exata e registrar duração humana e verificável. (learned 2026-08-17) <!-- cid:requirements-analysis:c2 -->
- Congelar a duração no preview de publicação, materializar conteúdo local commitado e não commitado como delta sobre a árvore default remota e tratar handleCompleteWorkflow como a mutação terminal interna compartilhada. (learned 2026-08-17) <!-- cid:requirements-analysis:c3 -->
- Escanear segredos somente nos blobs adicionados ou modificados pelo delta publicado; segredos antigos e inalterados na branch default ficam fora desta feature. (learned 2026-08-17) <!-- cid:requirements-analysis:c10 -->
- Estruturar a publicação obrigatória com domínio puro e portas/adaptadores, recibos MCP normalizados pela proveniência do host Codex, diretiva tipada publish-workflow, índice Git alternativo, evidência JSON por intent e ativação explícita por ambiente Codex. (learned 2026-08-17) <!-- cid:application-design:c3 -->
- Em workspace sem repositório Git, persistir NotApplicableEvidence em verified-evidence.json durante a classificação e revalidá-la sob o lock terminal antes de concluir o workflow. (learned 2026-08-17) <!-- cid:application-design:c5 -->
- A aprovação do último estágio conclui apenas o estágio; a transição do workflow para Completed deve passar obrigatoriamente pelos checkpoints de publicação e comprovação no GitHub. (learned 2026-08-17) <!-- cid:application-design:c8 -->
- Tratar a evidência MCP como confiança operacional local entre conta do sistema operacional, host Codex, connector, hooks, framework e Git, sem alegar atestação criptográfica baseada em hardware. (learned 2026-08-17) <!-- cid:application-design:c10 -->
- Recalcular os fatos Git locais sob o lock terminal e executar fetch, push e operações MCP fora desse lock, preservando atomicidade sem prender operações remotas demoradas. (learned 2026-08-17) <!-- cid:application-design:c11 -->
- Integrar callbacks PostToolUse do MCP por inversão de dependência: publication-core possui a porta neutra, C-02 a implementa e a raiz de composição a injeta em C-06; a mutação de checkpoints permanece em C-02. (learned 2026-08-17) <!-- cid:units-generation:c2 -->
- Manter C-02 e C-06 em unidades separadas por uma porta pertencente ao núcleo, preservando o DAG acíclico e o paralelismo do adapter MCP. (learned 2026-08-17) <!-- cid:units-generation:c5 -->
## Code Style

<!-- Project-specific override. -->

## Tech Stack

<!-- Technology choices locked for this project. -->

- Use Next.js as the implementation framework for this Kanban POC. (learned 2026-08-15) <!-- cid:requirements-analysis:c1 -->
- Derivar o pré-requisito de Node do requisito mais estrito entre todas as ferramentas de produção e teste, registrando-o tanto na documentação quanto em `engines.node` (learned 2026-08-15) <!-- cid:code-generation:c6 -->
## Decided

<!-- Decisions made in earlier stages that should not be re-asked. -->
<!-- Format: DECIDED: [decision] (Stage [slug], [date]) -->

## Scope Overrides

<!-- Custom scope rules for this project. -->

## Forbidden

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: NEVER [behavior] (affirmed [date]) -->
<!-- Example: NEVER throw exceptions across service layer boundaries (affirmed 2026-05-17) -->

- Nunca publicar silenciosamente repositórios aninhados, submódulos sujos, objetos LFS ausentes, binários ou blobs grandes que o scanner não consiga validar; bloquear a publicação no MVP. (learned 2026-08-17) <!-- cid:requirements-analysis:c9 -->
- Nunca criar commit vazio ou Pull Request sem diferenças para satisfazer a publicação; sem delta ou tentativa anterior exatamente reutilizável, manter o workflow Running. (learned 2026-08-17) <!-- cid:requirements-analysis:c11 -->
## Mandated

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: ALWAYS [behavior] (affirmed [date]) -->
<!-- Example: ALWAYS use Result<T,E> for fallible operations in service layer (affirmed 2026-05-17) -->

## Corrections

<!-- Project-specific corrections from human feedback. -->
<!-- Format: NEVER/ALWAYS [behavior] (learned [date]) -->
- Keep this tutorial limited to moving existing cards; creation, editing, and deletion remain out of scope unless explicitly reintroduced. (learned 2026-08-15) <!-- cid:intent-capture:c1 -->
- Treat this POC as a visual interaction demonstration whose success is reliable card movement, not task-management completeness or product validation. (learned 2026-08-15) <!-- cid:intent-capture:c2 -->
- Aplicar `frontend-design` e `vercel-react-best-practices` durante toda a PART 2 (learned 2026-08-15) <!-- cid:code-generation:c3 -->
- Repetir a instalação npm com certificados do sistema após falha de cadeia de confiança (learned 2026-08-15) <!-- cid:code-generation:c9 -->
- Permitir encerramento sem a versão exata do navegador quando a interface aprovada não a expõe, mantendo a limitação documentada (learned 2026-08-16) <!-- cid:build-and-test:c5 -->
