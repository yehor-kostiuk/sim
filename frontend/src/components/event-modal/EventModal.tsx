import type { GameEventDto } from "@sim/shared";

import styles from "./styles.module.css";

interface EventModalProps {
  event: GameEventDto;
  weekNumber: number;
  error: string | null;
  isBusy: boolean;
  onSelectOption: (optionId: string) => void;
}

export function EventModal({
  event,
  weekNumber,
  error,
  isBusy,
  onSelectOption,
}: EventModalProps) {
  return (
    <div className={styles["modal-backdrop"]} role="dialog" aria-modal="true">
      <div className={styles["modal-dialog"]}>
        <span className={styles["event-badge"]}>
          Бізнес-подія • Тиждень #{weekNumber}
        </span>
        <h2 className={styles["event-title"]}>{event.title}</h2>
        <p className={styles["event-description"]}>{event.description}</p>

        {error && <p className={styles["event-error"]}>{error}</p>}

        <div className={styles["options-list"]}>
          {event.options.map((option) => (
            <button
              key={option.id}
              type="button"
              disabled={isBusy}
              onClick={() => onSelectOption(option.id)}
              className={styles["option-button"]}
            >
              <strong>{option.label}</strong>
              <span className={styles["option-meta"]}>{option.description}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
