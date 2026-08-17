# Plano de Geração de Código — Kanban POC

## Contexto e fallback de escopo

O escopo `poc` omitiu intencionalmente `units-generation`, `application-design` e os estágios de design da Construction. Este plano, portanto, usa como contrato somente [`requirements.md`](../../../inception/requirements-analysis/requirements.md) e as regras resolvidas do projeto. Nenhum conteúdo é inferido para artefatos ausentes.

O código da aplicação será criado em `kanban-poc/`, na raiz do workspace e fora deste record. Esse limite evita colisões com `.codex/`, `.agents/` e `aidlc/`, que pertencem ao framework AI-DLC.

## Direção de implementação

- Next.js com App Router e TypeScript.
- Componente cliente para manter o quadro em estado React somente durante a sessão da página.
- API HTML5 Drag and Drop para a interação de ponteiro em navegador desktop, sem biblioteca adicional de drag-and-drop.
- Modelo de domínio pequeno e puro para criar o estado inicial e mover cards; nenhum backend, API própria, banco de dados ou armazenamento no navegador.
- CSS local da feature para o layout responsivo em desktop, estados visuais de arraste e indicação das áreas de drop.
- `data-testid` estável em cards, colunas e quadro para suportar automação.
- npm como gerenciador do app isolado, com versões efetivas registradas no `package-lock.json` durante a geração.

## Guias obrigatórios na PART 2

- `frontend-design` orientará toda decisão de interface e experiência visual, do primeiro componente à revisão final. A direção estética será **oficina editorial**: fundo marfim texturizado por CSS, tipografia de display com caráter editorial combinada a uma sans humanista, tinta azul-marinho, acentos ferrugem e azul de oficina, bordas nítidas e cards com aspecto de fichas físicas. O movimento será restrito a elevação suave do card e realce claro da zona de drop, respeitando `prefers-reduced-motion` e sem adicionar bibliotecas de animação.
- `vercel-react-best-practices` orientará React/Next.js somente onde diretamente aplicável: atualização funcional de estado, inicialização lazy do quadro, estado derivado calculado durante render sem `useEffect`, componentes declarados no escopo do módulo, condicionais explícitas e imports diretos/estaticamente analisáveis.
- Esses guias refinam qualidade de implementação, estética e verificabilidade; não autorizam novas funcionalidades, bibliotecas desnecessárias nem mudanças em FR-001..FR-006, NFR-001..NFR-003 ou C-001..C-004.
- O workspace local permanece a fonte principal durante o Bolt. O GitHub MCP será usado somente quando for necessário consultar o remoto `michaeldouglas/aidlc-codex-tarefas`, issues ou pull requests; não substitui inspeção, edição nem testes locais.

## Plano sequencial

### Step 1: Criar o projeto Next.js isolado e seus comandos

- [x] Criar `kanban-poc/package.json`, `kanban-poc/package-lock.json`, `kanban-poc/tsconfig.json`, `kanban-poc/next.config.ts`, `kanban-poc/eslint.config.mjs`, `kanban-poc/next-env.d.ts` e `kanban-poc/.gitignore`.
- [x] Configurar scripts `dev`, `build`, `start`, `lint`, `typecheck`, `test` e `test:watch` sem alterar os manifests do framework na raiz.
- [x] Instalar somente as dependências do Next.js/React e as dependências de teste necessárias ao Vitest e React Testing Library.
- [x] Manter o app sem variáveis de ambiente, segredos ou serviços externos.  
  **Rastreabilidade:** NFR-001, NFR-003, C-001, C-004.

### Step 2: Configurar os testes unitários Minimal

- [x] Criar `kanban-poc/vitest.config.ts` com ambiente `jsdom`, aliases compatíveis com o TypeScript e coleta dos arquivos `*.test.ts`/`*.test.tsx`.
- [x] Criar `kanban-poc/src/test/setup.ts` com matchers DOM e limpeza automática entre testes.
- [x] Preparar utilitário de teste local apenas se necessário para simular `DataTransfer`; não criar suíte de integração ou E2E.  
  **Rastreabilidade:** FR-001 a FR-006, NFR-001 a NFR-003; estratégia de testes Minimal.

### Step 3: Implementar o modelo local e os dados iniciais

- [x] Criar `kanban-poc/src/features/kanban/kanban-model.ts` com `ColumnId`, `KanbanCard`, a ordem fixa das três colunas e cards de exemplo com identificadores estáveis.
- [x] Implementar `createInitialBoard()` para retornar uma cópia nova dos dados locais a cada montagem.
- [x] Implementar `moveCard()` como função pura, aceitando qualquer transição entre colunas válidas e preservando o estado quando o card, a origem ou o destino não permitirem uma mudança válida.
- [x] Garantir unicidade de cada card após qualquer movimento e não introduzir operações de criação, edição ou exclusão.  
  **Rastreabilidade:** FR-002, FR-004, FR-005, FR-006, NFR-003, C-003.

### Step 4: Criar os testes unitários do modelo

- [x] Criar `kanban-poc/src/features/kanban/kanban-model.test.ts`.
- [x] Cobrir todas as seis transições dirigidas possíveis entre as três colunas em um teste parametrizado, provando FR-005.
- [x] Cobrir a criação de estados independentes/restauráveis, provando o reset local de NFR-003.
- [x] Cobrir ao menos dois casos de borda: identificador de card inexistente e movimentação para a coluna atual, ambos sem perda ou duplicação.  
  **Rastreabilidade:** FR-004, FR-005, FR-006, NFR-003.

### Step 5: Implementar o quadro e a interação de arrastar e soltar

- [x] Criar `kanban-poc/src/features/kanban/KanbanCard.tsx` como item `draggable`, notificando início e fim do arraste e expondo `data-testid` estável; manter o componente no escopo do módulo, nunca definido dentro de outro componente.
- [x] Criar `kanban-poc/src/features/kanban/KanbanColumn.tsx` com título, lista de cards e handlers de `dragover`, `drop` e saída da área válida; usar condicionais explícitas quando um valor falsy puder aparecer no JSX.
- [x] Criar `kanban-poc/src/features/kanban/KanbanBoard.tsx` como componente cliente responsável pelo estado, pelo card ativo e pela aplicação síncrona de `moveCard()` somente em drops sobre colunas válidas; inicializar com `useState(createInitialBoard)`, atualizar com `setState(current => ...)` e derivar listas/estados visuais durante render, sem efeito de sincronização.
- [x] Criar `kanban-poc/src/features/kanban/kanban-board.module.css` com três colunas visíveis em desktop, feedback visual de arraste/drop, legibilidade dos cards e execução coesa da direção **oficina editorial**, usando variáveis CSS, textura e motion somente em CSS.
- [x] Criar `kanban-poc/src/app/layout.tsx`, `kanban-poc/src/app/page.tsx` e `kanban-poc/src/app/globals.css` para renderizar o quadro sem chamadas de rede, navegação ou recarga; usar imports diretos e caminhos literais/analisáveis, sem barrels ou imports dinâmicos desnecessários.  
  **Rastreabilidade:** FR-001 a FR-006, NFR-001, NFR-002, NFR-003.

### Step 6: Criar os testes unitários dos componentes e da página

- [x] Criar `kanban-poc/src/features/kanban/KanbanCard.test.tsx` para o happy path do card e para a identificação do item no início do arraste (FR-003).
- [x] Criar `kanban-poc/src/features/kanban/KanbanColumn.test.tsx` para o happy path da coluna, seu rótulo, conteúdo e recepção de drop.
- [x] Criar `kanban-poc/src/features/kanban/KanbanBoard.test.tsx` para as três colunas, cards iniciais, transferência única para uma coluna válida, atualização imediata sem recarga e drop fora das colunas sem mensagem nem alteração.
- [x] Criar `kanban-poc/src/app/page.test.tsx` como smoke test unitário da página Next.js e verificar que uma nova montagem começa com os dados locais iniciais.
- [x] Manter pelo menos um happy path por componente e um teste primário rastreável por requisito; não adicionar testes de integração, E2E, performance ou segurança nesta estratégia Minimal.  
  **Rastreabilidade:** FR-001 a FR-006, NFR-001 a NFR-003.

### Step 7: Documentar execução, limites e verificação manual residual

- [x] Criar `kanban-poc/README.md` com pré-requisitos, `npm install`, `npm run dev`, `npm test`, `npm run lint`, `npm run typecheck` e `npm run build`.
- [x] Documentar que recarregar a página restaura os cards, que não há persistência/CRUD/backend e que a interação-alvo é ponteiro em navegador desktop.
- [x] Documentar para o estágio Build and Test o passo manual residual de executar FR-003 a FR-006 em Chromium desktop e registrar nome e versão exatos do navegador, conforme NFR-001.  
  **Rastreabilidade:** NFR-001, NFR-003, C-002, C-003, C-004.

### Step 8: Executar a verificação de geração

- [x] Executar `npm test -- --run` dentro de `kanban-poc/` e corrigir qualquer teste unitário vermelho.
- [x] Executar `npm run lint`, `npm run typecheck` e `npm run build`; não concluir a geração com imports, tipos ou referências quebradas.
- [x] Confirmar por busca no app que não foram introduzidos `fetch`, rotas de API, banco de dados, autenticação, `localStorage` ou `sessionStorage`; revisar também imports diretos, ausência de componentes inline e ausência de efeitos usados apenas para sincronizar estado derivado.
- [x] Marcar cada checkbox do plano somente após o respectivo trabalho e registrar arquivos produzidos, testes e desvios em `code-summary.md`.  
  **Rastreabilidade:** FR-001 a FR-006, NFR-001 a NFR-003, C-001 a C-004.

### Step 9: Avaliar a entrega Git ao concluir a unidade relevante

- [x] Revisar o diff local, garantindo que mudanças preexistentes e não relacionadas do workspace não sejam incluídas na entrega do POC.
- [x] Consultar o remoto, issues ou pull requests pelo GitHub MCP somente se essa informação for necessária para decidir a entrega.
- [x] Avaliar se a unidade está coesa e verificada o suficiente para commit; antes de qualquer push ou criação/atualização de Pull Request, confirmar branch, escopo do diff e destino remoto.
- [x] Registrar em `code-summary.md` a decisão tomada (commit/push/PR executado ou adiado) e sua justificativa.

## Matriz requisito → código → teste

| Requisito | Implementação planejada | Teste unitário primário | Evidência adicional |
|---|---|---|---|
| FR-001 | `KanbanBoard.tsx`, `KanbanColumn.tsx` | `KanbanBoard.test.tsx`: renderiza A Fazer, Em Andamento e Concluído | Build do Next.js |
| FR-002 | `kanban-model.ts`, `KanbanBoard.tsx` | `KanbanBoard.test.tsx`: exibe cards de exemplo | Estado inicial tipado |
| FR-003 | `KanbanCard.tsx`, estado de arraste em `KanbanBoard.tsx` | `KanbanCard.test.tsx`: início do drag informa o card ativo | Teste do fluxo no quadro |
| FR-004 | `moveCard()`, drop válido em `KanbanBoard.tsx` | `KanbanBoard.test.tsx`: move uma vez e remove da origem | Teste puro do modelo |
| FR-005 | `ColumnId`, `moveCard()` | `kanban-model.test.ts`: matriz das seis transições dirigidas | Nenhuma sequência obrigatória |
| FR-006 | commit somente em drop de coluna válida | `KanbanBoard.test.tsx`: drag encerrado fora mantém origem e não mostra mensagem | Casos de borda do modelo |
| NFR-001 | projeto Next.js, página e scripts de build/dev | `page.test.tsx`: smoke test unitário da página | Build e verificação Chromium com versão registrada no próximo estágio |
| NFR-002 | atualização síncrona do estado React | `KanbanBoard.test.tsx`: destino muda na mesma interação sem navegação | Sem rota ou recarga |
| NFR-003 | dados locais e `createInitialBoard()` | `kanban-model.test.ts`/`page.test.tsx`: novo estado/montagem restaura exemplos | Busca negativa por rede, storage e backend |

## Arquivos de teste previstos

- `kanban-poc/src/features/kanban/kanban-model.test.ts`
- `kanban-poc/src/features/kanban/KanbanCard.test.tsx`
- `kanban-poc/src/features/kanban/KanbanColumn.test.tsx`
- `kanban-poc/src/features/kanban/KanbanBoard.test.tsx`
- `kanban-poc/src/app/page.test.tsx`
- Configuração: `kanban-poc/vitest.config.ts` e `kanban-poc/src/test/setup.ts`

O conjunto terá aproximadamente 9 a 15 casos unitários, com um teste verificável por requisito, happy path de cada componente e os casos de borda exigidos pelas regras de Construction.

## Itens deliberadamente não aplicáveis

- API/endpoints: fora do escopo por NFR-003 e C-004.
- Repository/data access: o estado é exclusivamente local ao componente.
- Banco de dados, schema e migrations: proibidos por NFR-003 e C-004.
- Autenticação/autorização e integrações: fora do escopo.
- Docker, IaC e pipeline de deployment: não necessários para a execução local deste POC e não exigidos pelo escopo aprovado.
- Testes de integração e E2E: excluídos pela estratégia Minimal; Build and Test fará a validação manual residual em Chromium exigida por NFR-001.

## Critérios para iniciar a PART 2

- Aprovação humana explícita deste plano.
- Nenhuma mudança no escopo funcional ou nas restrições C-001 a C-004.
- Geração restrita a `kanban-poc/` para código e aos artefatos declarados do estágio no record.
- Desenvolvimento local como fonte principal; GitHub MCP reservado a consultas remotas necessárias e à avaliação de entrega ao fim da unidade.

## Critérios de execução e verificação da PART 2

- Aplicar `frontend-design` a todas as escolhas visuais: hierarquia, tipografia, paleta, espaçamento, textura, estados de drag/drop e acabamento. A inspeção final deve confirmar uma composição desktop intencional e coesa, sem gradiente roxo genérico, fonte padrão sem caráter ou cards indistinguíveis de um template.
- Preservar a simplicidade do POC: toda atmosfera visual deve vir de CSS e recursos nativos do Next.js; não adicionar animação, ícones ou componentes de terceiros sem necessidade funcional.
- Confirmar em revisão de código os seis padrões Vercel pertinentes: functional `setState`, lazy initialization, derived state sem effect, nenhum componente inline, renderização condicional explícita e imports diretos/analisáveis.
- Verificar em viewport desktop representativa que as três colunas permanecem simultaneamente legíveis, o card ativo se distingue, o destino válido recebe feedback e o drop inválido não altera conteúdo nem apresenta mensagem.
- Validar que refinamentos visuais não introduziram CRUD, persistência, navegação, backend, autenticação, suporte móvel obrigatório ou qualquer outro comportamento fora do contrato aprovado.
