import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { KanbanColumn } from "./KanbanColumn";

function createDataTransfer(cardId: string) {
  return {
    dropEffect: "none",
    effectAllowed: "move",
    getData: (format: string) => (format === "text/plain" ? cardId : ""),
    setData: vi.fn(),
  };
}

const cards = [
  {
    id: "card-column",
    eyebrow: "Teste · 02",
    title: "Card na coluna",
    note: "Conteúdo visível.",
  },
];

describe("KanbanColumn", () => {
  it("renders its label, count, and cards", () => {
    render(
      <KanbanColumn
        activeCardId={null}
        cards={cards}
        id="todo"
        isDropTarget={false}
        label="A Fazer"
        onCardDragEnd={vi.fn()}
        onCardDragStart={vi.fn()}
        onDragTargetChange={vi.fn()}
        onDropCard={vi.fn()}
      />,
    );

    expect(screen.getByRole("region", { name: "A Fazer" })).toBeInTheDocument();
    expect(screen.getByLabelText("1 cards")).toBeInTheDocument();
    expect(screen.getByText("Card na coluna")).toBeInTheDocument();
  });

  it("announces a valid destination and receives a dropped card", () => {
    const onDragTargetChange = vi.fn();
    const onDropCard = vi.fn();
    const dataTransfer = createDataTransfer("card-column");
    render(
      <KanbanColumn
        activeCardId="card-column"
        cards={cards}
        id="done"
        isDropTarget
        label="Concluído"
        onCardDragEnd={vi.fn()}
        onCardDragStart={vi.fn()}
        onDragTargetChange={onDragTargetChange}
        onDropCard={onDropCard}
      />,
    );

    const column = screen.getByTestId("column-done");
    fireEvent.dragEnter(column, { dataTransfer });
    fireEvent.dragOver(column, { dataTransfer });
    fireEvent.drop(column, { dataTransfer });

    expect(onDragTargetChange).toHaveBeenCalledWith("done");
    expect(dataTransfer.dropEffect).toBe("move");
    expect(onDropCard).toHaveBeenCalledWith("done", "card-column");
  });

  it("renders an explicit empty state without inventing a card", () => {
    render(
      <KanbanColumn
        activeCardId={null}
        cards={[]}
        id="doing"
        isDropTarget={false}
        label="Em Andamento"
        onCardDragEnd={vi.fn()}
        onCardDragStart={vi.fn()}
        onDragTargetChange={vi.fn()}
        onDropCard={vi.fn()}
      />,
    );

    expect(screen.getByText("Espaço livre para a próxima ficha.")).toBeInTheDocument();
    expect(screen.queryByTestId(/^card-/)).not.toBeInTheDocument();
  });
});
