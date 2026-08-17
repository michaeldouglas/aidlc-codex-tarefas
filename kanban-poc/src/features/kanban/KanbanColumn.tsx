import type { DragEvent } from "react";

import { KanbanCard } from "./KanbanCard";
import type { ColumnId, KanbanCard as KanbanCardModel } from "./kanban-model";
import styles from "./kanban-board.module.css";

interface KanbanColumnProps {
  id: ColumnId;
  label: string;
  cards: KanbanCardModel[];
  activeCardId: string | null;
  isDropTarget: boolean;
  onCardDragStart: (cardId: string) => void;
  onCardDragEnd: () => void;
  onDropCard: (columnId: ColumnId, transferredCardId: string) => void;
  onDragTargetChange: (columnId: ColumnId | null) => void;
}

export function KanbanColumn({
  id,
  label,
  cards,
  activeCardId,
  isDropTarget,
  onCardDragStart,
  onCardDragEnd,
  onDropCard,
  onDragTargetChange,
}: KanbanColumnProps) {
  function handleDragOver(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }

  function handleDragLeave(event: DragEvent<HTMLElement>) {
    const nextElement = event.relatedTarget;

    if (!(nextElement instanceof Node) || !event.currentTarget.contains(nextElement)) {
      onDragTargetChange(null);
    }
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    const transferredCardId = event.dataTransfer.getData("text/plain");
    onDropCard(id, transferredCardId);
  }

  return (
    <section
      aria-label={label}
      className={`${styles.column} ${isDropTarget ? styles.columnTarget : ""}`}
      data-testid={`column-${id}`}
      onDragEnter={() => onDragTargetChange(id)}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <header className={styles.columnHeader}>
        <span className={styles.columnIndex} aria-hidden="true">
          {String(["todo", "doing", "done"].indexOf(id) + 1).padStart(2, "0")}
        </span>
        <h2>{label}</h2>
        <span className={styles.count} aria-label={`${cards.length} cards`}>
          {cards.length}
        </span>
      </header>

      <div className={styles.cardList}>
        {cards.map((card) => (
          <KanbanCard
            card={card}
            isDragging={activeCardId === card.id}
            key={card.id}
            onDragEnd={onCardDragEnd}
            onDragStart={onCardDragStart}
          />
        ))}
        {cards.length === 0 ? (
          <p className={styles.emptyState}>Espaço livre para a próxima ficha.</p>
        ) : null}
      </div>
    </section>
  );
}
