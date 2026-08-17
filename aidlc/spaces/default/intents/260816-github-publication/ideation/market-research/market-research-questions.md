# Market Research — Publicação obrigatória no GitHub

## Q1 — Referências comparativas

Quais categorias devem orientar a análise competitiva? (select all that apply)

A. GitHub CLI e API oficial do GitHub (Recommended)
B. GitHub Actions e mecanismos de proteção de branch
C. Ferramentas de automação de release e Pull Request
D. Plataformas concorrentes como GitLab e Bitbucket
E. Outros frameworks de desenvolvimento assistido por IA
X. Other (please specify)

[Answer]: X — Usar como referência e integração o GitHub MCP já existente no processo do Codex. (2026-08-16T19:40:00Z; Mode: chat)

## Q2 — Cobertura do produto

Onde a regra obrigatória deve funcionar?

A. Em todas as distribuições e harnesses do AI-DLC que operem sobre repositórios Git (Recommended)
B. Somente no harness Codex inicialmente
C. No núcleo compartilhado, com ativação configurável por harness
D. Somente neste repositório por enquanto
X. Other (please specify)

[Answer]: B — Somente no harness Codex inicialmente. (2026-08-16T19:40:00Z; Mode: chat)

## Q3 — Mercado GitHub atendido

Quais ambientes GitHub entram no alvo inicial?

A. GitHub.com inicialmente, deixando GitHub Enterprise Server como extensão futura (Recommended)
B. GitHub.com e GitHub Enterprise Server desde a primeira versão
C. Somente o remote já configurado, sem distinguir o tipo de GitHub
D. Qualquer provedor Git compatível, não apenas GitHub
X. Other (please specify)

[Answer]: C — Operar sobre o remote GitHub já configurado e validá-lo pelo GitHub MCP existente, sem criar uma integração paralela. (2026-08-16T19:40:00Z; Mode: chat)

## Q4 — Estratégia build-vs-buy

Qual direção deve orientar a avaliação?

A. Construir a regra bloqueante no núcleo AI-DLC e reutilizar capacidades oficiais do GitHub para push e PR (Recommended)
B. Delegar toda a publicação a GitHub Actions
C. Depender de uma ferramenta externa especializada de release
D. Tornar a publicação um plugin opcional
E. Avaliar sem preferência inicial
X. Other (please specify)

[Answer]: A — Construir a regra bloqueante no AI-DLC para Codex e reutilizar o GitHub MCP existente para as operações e confirmações remotas. (2026-08-16T19:40:00Z; Mode: chat)

## Q5 — Dependências e custo

Qual restrição comercial deve guiar a solução?

A. Não exigir nova ferramenta paga; priorizar Git e recursos oficiais já disponíveis (Recommended)
B. Aceitar SaaS pago se reduzir manutenção
C. Aceitar somente dependências open source executadas localmente
D. Custo não é critério relevante nesta fase
X. Other (please specify)

[Answer]: A — Não exigir nova ferramenta paga nem nova integração; reutilizar Git, o remote configurado e o GitHub MCP disponível. (2026-08-16T19:40:00Z; Mode: chat)

## Q6 — Diferenciação prioritária

Qual valor deve diferenciar o AI-DLC de automações genéricas de CI/CD?

A. Conclusão transacional: revisão humana, branch, PR e confirmação remota do SHA antes de `Completed` (Recommended)
B. Maior velocidade de publicação
C. Suporte ao maior número possível de provedores Git
D. Geração automática de release notes e tags
E. Experiência totalmente sem intervenção humana
X. Other (please specify)

[Answer]: A — Conclusão transacional: revisão humana, branch, PR e confirmação remota do SHA antes de `Completed`. (2026-08-16T19:40:00Z; Mode: chat)

## Q7 — Evidências de pesquisa

Qual padrão de fontes devemos usar?

A. Documentação oficial e repositórios oficiais como fontes principais (Recommended)
B. Incluir também artigos técnicos e comparativos independentes
C. Usar somente conhecimento existente no repositório
D. Não realizar pesquisa externa; tratar como decisão interna
X. Other (please specify)

[Answer]: A — Usar documentação oficial e evidência obtida pelo GitHub MCP como fontes principais. (2026-08-16T19:40:00Z; Mode: chat)

## Q8 — Confirmação consolidada

O entendimento consolidado está correto: a mudança vale somente para o Codex, usa o GitHub MCP já existente, opera sobre o remote GitHub configurado, não introduz nova ferramenta paga e diferencia-se por bloquear `Completed` até branch, Pull Request e SHA remoto estarem confirmados?

A. Sim, está correto (Recommended)
B. Não, quero corrigir uma ou mais decisões
X. Other (please specify)

[Answer]: A — Sim, está correto. (2026-08-16T19:42:00Z; Mode: guided)

## Q9 — Aprendizados persistentes

Quais aprendizados desta etapa devem ser preservados para futuras execuções? Informe também qualquer adição, ou “sem adições”.

A. Salvar c2 e c5 no escopo do projeto, sem adições (Recommended)
B. Salvar c1, c2, c3, c4 e c5 no escopo do projeto, sem adições
C. Não salvar aprendizados desta etapa
X. Other (please specify)

[Answer]: A — Salvar c2 e c5 no escopo do projeto, sem adições. (2026-08-16T19:50:00Z; Mode: guided)
