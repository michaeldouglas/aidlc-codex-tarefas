"use client";

import { useState } from "react";

import { KanbanColumn } from "./KanbanColumn";
import {
  COLUMN_IDS,
  COLUMN_LABELS,
  createInitialBoard,
  isColumnId,
  moveCard,
  type ColumnId,
} from "./kanban-model";
import styles from "./kanban-board.module.css";

export function KanbanBoard() {
  const [board, setBoard] = useState(createInitialBoard);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<ColumnId | null>(null);

  function finishDrag() {
    setActiveCardId(null);
    setDropTargetId(null);
  }

  function handleDrop(columnId: ColumnId, transferredCardId: string) {
    const cardId = activeCardId ?? transferredCardId;

    if (cardId && isColumnId(columnId)) {
      setBoard((currentBoard) => moveCard(currentBoard, cardId, columnId));
    }

    finishDrag();
  }

  return (
    <main className={styles.shell} data-testid="kanban-board">
      <header className={styles.masthead}>
        <div>
          <p className={styles.kicker}>Caderno de produção · Edição 01</p>
          <h1>Quadro de oficina</h1>
        </div>
        <div className={styles.legend}>
          <span className={styles.legendMark} aria-hidden="true" />
          <p>
            Arraste uma ficha
            <br />
            para mudar seu estado
          </p>
        </div>
      </header>

      <div className={styles.rule} aria-hidden="true">
        <span>IDEIA</span>
        <span>EM CURSO</span>
        <span>ENTREGA</span>
      </div>

      <section className={styles.board} aria-label="Quadro Kanban">
        {COLUMN_IDS.map((columnId) => (
          <KanbanColumn
            activeCardId={activeCardId}
            cards={board[columnId]}
            id={columnId}
            isDropTarget={dropTargetId === columnId}
            key={columnId}
            label={COLUMN_LABELS[columnId]}
            onCardDragEnd={finishDrag}
            onCardDragStart={setActiveCardId}
            onDragTargetChange={setDropTargetId}
            onDropCard={handleDrop}
          />
        ))}
      </section>

      <footer className={styles.footer}>
        <span>POC / ESTADO LOCAL</span>
        <span>TRÊS ETAPAS · QUATRO FICHAS</span>
      </footer>
    </main>
  );
}
