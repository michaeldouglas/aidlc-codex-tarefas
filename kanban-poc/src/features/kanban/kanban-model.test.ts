import { describe, expect, it } from "vitest";

import {
  COLUMN_IDS,
  createInitialBoard,
  moveCard,
  type BoardState,
  type ColumnId,
} from "./kanban-model";

function firstCardId(board: BoardState, columnId: ColumnId) {
  const card = board[columnId][0];

  if (!card) {
    throw new Error(`Expected a card in ${columnId}`);
  }

  return card.id;
}

describe("kanban model", () => {
  it.each([
    ["todo", "doing"],
    ["todo", "done"],
    ["doing", "todo"],
    ["doing", "done"],
    ["done", "todo"],
    ["done", "doing"],
  ] satisfies [ColumnId, ColumnId][])(
    "moves a card from %s to %s exactly once",
    (sourceId, destinationId) => {
      const board = createInitialBoard();
      const cardId = firstCardId(board, sourceId);
      const movedBoard = moveCard(board, cardId, destinationId);
      const occurrences = COLUMN_IDS.flatMap((columnId) => movedBoard[columnId]).filter(
        (card) => card.id === cardId,
      );

      expect(movedBoard[sourceId]).not.toContainEqual(expect.objectContaining({ id: cardId }));
      expect(movedBoard[destinationId]).toContainEqual(expect.objectContaining({ id: cardId }));
      expect(occurrences).toHaveLength(1);
    },
  );

  it("creates independent initial states that can restore the example cards", () => {
    const firstBoard = createInitialBoard();
    const secondBoard = createInitialBoard();
    const cardId = firstCardId(firstBoard, "todo");

    const movedBoard = moveCard(firstBoard, cardId, "doing");

    expect(movedBoard).not.toEqual(secondBoard);
    expect(secondBoard.todo).toContainEqual(expect.objectContaining({ id: cardId }));
    expect(firstBoard).not.toBe(secondBoard);
    expect(firstBoard.todo[0]).not.toBe(secondBoard.todo[0]);
  });

  it("preserves the same state when the card does not exist", () => {
    const board = createInitialBoard();

    expect(moveCard(board, "missing-card", "done")).toBe(board);
  });

  it("preserves the same state when destination equals origin", () => {
    const board = createInitialBoard();
    const cardId = firstCardId(board, "doing");

    expect(moveCard(board, cardId, "doing")).toBe(board);
  });

  it("preserves the same state for an invalid runtime destination", () => {
    const board = createInitialBoard();
    const cardId = firstCardId(board, "doing");

    expect(moveCard(board, cardId, "archive" as ColumnId)).toBe(board);
  });
});
