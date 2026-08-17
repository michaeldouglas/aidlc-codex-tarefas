import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { KanbanCard } from "./KanbanCard";

function createDataTransfer() {
  const data = new Map<string, string>();

  return {
    dropEffect: "none",
    effectAllowed: "none",
    getData: (format: string) => data.get(format) ?? "",
    setData: (format: string, value: string) => data.set(format, value),
  };
}

const card = {
  id: "card-test",
  eyebrow: "Teste · 01",
  title: "Validar movimento",
  note: "Uma ficha usada apenas neste teste.",
};

describe("KanbanCard", () => {
  it("renders the card content as a draggable item", () => {
    render(
      <KanbanCard card={card} isDragging={false} onDragEnd={vi.fn()} onDragStart={vi.fn()} />,
    );

    const element = screen.getByTestId("card-card-test");
    expect(element).toHaveAttribute("draggable", "true");
    expect(element).toHaveTextContent("Validar movimento");
    expect(element).toHaveAttribute("aria-grabbed", "false");
  });

  it("identifies the active card through the drag payload", () => {
    const onDragStart = vi.fn();
    const dataTransfer = createDataTransfer();
    render(
      <KanbanCard card={card} isDragging={false} onDragEnd={vi.fn()} onDragStart={onDragStart} />,
    );

    fireEvent.dragStart(screen.getByTestId("card-card-test"), { dataTransfer });

    expect(onDragStart).toHaveBeenCalledWith("card-test");
    expect(dataTransfer.getData("text/plain")).toBe("card-test");
    expect(dataTransfer.effectAllowed).toBe("move");
  });

  it("notifies when a drag ends outside a valid destination", () => {
    const onDragEnd = vi.fn();
    render(
      <KanbanCard card={card} isDragging onDragEnd={onDragEnd} onDragStart={vi.fn()} />,
    );

    fireEvent.dragEnd(screen.getByTestId("card-card-test"));

    expect(onDragEnd).toHaveBeenCalledOnce();
  });
});
