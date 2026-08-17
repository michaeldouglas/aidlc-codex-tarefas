import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { KanbanBoard } from "./KanbanBoard";

function createDataTransfer() {
  const data = new Map<string, string>();

  return {
    dropEffect: "none",
    effectAllowed: "none",
    getData: (format: string) => data.get(format) ?? "",
    setData: (format: string, value: string) => data.set(format, value),
  };
}

describe("KanbanBoard", () => {
  it("renders all three labeled columns and example cards", () => {
    render(<KanbanBoard />);

    expect(screen.getByRole("region", { name: "A Fazer" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Em Andamento" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Concluído" })).toBeInTheDocument();
    expect(screen.getAllByTestId(/^card-card-/)).toHaveLength(4);
  });

  it("moves a card exactly once to a valid destination immediately", () => {
    const dataTransfer = createDataTransfer();
    render(<KanbanBoard />);
    const sourceColumn = screen.getByTestId("column-todo");
    const destinationColumn = screen.getByTestId("column-doing");
    const movingCard = screen.getByTestId("card-card-flow");
    const locationBefore = window.location.href;

    fireEvent.dragStart(movingCard, { dataTransfer });
    fireEvent.dragEnter(destinationColumn, { dataTransfer });
    fireEvent.dragOver(destinationColumn, { dataTransfer });
    fireEvent.drop(destinationColumn, { dataTransfer });

    expect(within(sourceColumn).queryByTestId("card-card-flow")).not.toBeInTheDocument();
    expect(within(destinationColumn).getAllByTestId("card-card-flow")).toHaveLength(1);
    expect(window.location.href).toBe(locationBefore);
  });

  it("preserves the origin silently when drag ends outside a column", () => {
    const dataTransfer = createDataTransfer();
    render(<KanbanBoard />);
    const sourceColumn = screen.getByTestId("column-doing");
    const movingCard = screen.getByTestId("card-card-prototype");

    fireEvent.dragStart(movingCard, { dataTransfer });
    fireEvent.dragEnd(movingCard, { dataTransfer });

    expect(within(sourceColumn).getAllByTestId("card-card-prototype")).toHaveLength(1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("highlights a valid drop zone only while it is targeted", () => {
    const dataTransfer = createDataTransfer();
    render(<KanbanBoard />);
    const destinationColumn = screen.getByTestId("column-done");
    const movingCard = screen.getByTestId("card-card-flow");

    fireEvent.dragStart(movingCard, { dataTransfer });
    fireEvent.dragEnter(destinationColumn, { dataTransfer });

    expect(destinationColumn.className).toMatch(/columnTarget/);

    fireEvent.dragEnd(movingCard, { dataTransfer });

    expect(destinationColumn.className).not.toMatch(/columnTarget/);
  });

  it("does not perform network requests during local interaction", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const dataTransfer = createDataTransfer();
    render(<KanbanBoard />);

    fireEvent.dragStart(screen.getByTestId("card-card-flow"), { dataTransfer });
    fireEvent.drop(screen.getByTestId("column-done"), { dataTransfer });

    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
