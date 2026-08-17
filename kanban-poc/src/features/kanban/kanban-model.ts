export const COLUMN_IDS = ["todo", "doing", "done"] as const;

export type ColumnId = (typeof COLUMN_IDS)[number];

export interface KanbanCard {
  id: string;
  title: string;
  eyebrow: string;
  note: string;
}

export type BoardState = Record<ColumnId, KanbanCard[]>;

export const COLUMN_LABELS: Record<ColumnId, string> = {
  todo: "A Fazer",
  doing: "Em Andamento",
  done: "Concluído",
};

const INITIAL_BOARD: BoardState = {
  todo: [
    {
      id: "card-flow",
      eyebrow: "Pesquisa · 01",
      title: "Mapear o fluxo principal",
      note: "Identificar o caminho mais curto entre ideia e entrega.",
    },
    {
      id: "card-feedback",
      eyebrow: "Interface · 02",
      title: "Polir estados de arraste",
      note: "Deixar origem e destino inequívocos durante o movimento.",
    },
  ],
  doing: [
    {
      id: "card-prototype",
      eyebrow: "Construção · 03",
      title: "Montar o protótipo",
      note: "Transformar o quadro em uma demonstração navegável.",
    },
  ],
  done: [
    {
      id: "card-scope",
      eyebrow: "Decisão · 04",
      title: "Alinhar o escopo do POC",
      note: "Manter o foco na movimentação de cards existentes.",
    },
  ],
};

export function createInitialBoard(): BoardState {
  return {
    todo: INITIAL_BOARD.todo.map((card) => ({ ...card })),
    doing: INITIAL_BOARD.doing.map((card) => ({ ...card })),
    done: INITIAL_BOARD.done.map((card) => ({ ...card })),
  };
}

export function isColumnId(value: string): value is ColumnId {
  return COLUMN_IDS.some((columnId) => columnId === value);
}

export function moveCard(
  board: BoardState,
  cardId: string,
  destinationId: ColumnId,
): BoardState {
  if (!isColumnId(destinationId)) {
    return board;
  }

  const sourceId = COLUMN_IDS.find((columnId) =>
    board[columnId].some((card) => card.id === cardId),
  );

  if (!sourceId || sourceId === destinationId) {
    return board;
  }

  const movingCard = board[sourceId].find((card) => card.id === cardId);

  if (!movingCard) {
    return board;
  }

  return {
    ...board,
    [sourceId]: board[sourceId].filter((card) => card.id !== cardId),
    [destinationId]: [...board[destinationId], movingCard],
  };
}
