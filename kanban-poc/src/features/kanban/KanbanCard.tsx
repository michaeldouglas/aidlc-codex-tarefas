import type { DragEvent } from "react";

import type { KanbanCard as KanbanCardModel } from "./kanban-model";
import styles from "./kanban-board.module.css";

interface KanbanCardProps {
  card: KanbanCardModel;
  isDragging: boolean;
  onDragStart: (cardId: string) => void;
  onDragEnd: () => void;
}

export function KanbanCard({
  card,
  isDragging,
  onDragStart,
  onDragEnd,
}: KanbanCardProps) {
  function handleDragStart(event: DragEvent<HTMLElement>) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", card.id);
    onDragStart(card.id);
  }

  return (
    <article
      aria-grabbed={isDragging}
      className={`${styles.card} ${isDragging ? styles.cardDragging : ""}`}
      data-testid={`card-${card.id}`}
      draggable
      onDragEnd={onDragEnd}
      onDragStart={handleDragStart}
    >
      <span className={styles.cardEyebrow}>{card.eyebrow}</span>
      <h3>{card.title}</h3>
      <p>{card.note}</p>
      <span aria-hidden="true" className={styles.cardGrip}>
        ARRASTE&nbsp; ↗
      </span>
    </article>
  );
}
