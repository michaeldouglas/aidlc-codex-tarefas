import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import HomePage from "./page";

describe("HomePage", () => {
  it("renders the local Kanban experience", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { level: 1, name: "Quadro de oficina" })).toBeInTheDocument();
    expect(screen.getByTestId("kanban-board")).toBeInTheDocument();
  });

  it("starts every new mount with the original local examples", () => {
    const firstRender = render(<HomePage />);
    expect(within(screen.getByTestId("column-todo")).getAllByTestId(/^card-/)).toHaveLength(2);

    firstRender.unmount();
    render(<HomePage />);

    expect(within(screen.getByTestId("column-todo")).getAllByTestId(/^card-/)).toHaveLength(2);
  });
});
