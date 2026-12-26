import { useEffect, useRef } from 'react';
import { MEAL_LABEL, type MealTime } from '../data/types';
import { TintIcon } from './Icon';
import styles from './NoteCard.module.css';

interface NoteCardProps {
  /** Figma "type": a recipe's note, coloured by its meal time, or a free note. */
  type: MealTime | 'free';
  text: string;
  /** Free note: the text is typed in the card. */
  onText?: (text: string) => void;
  /** Free note: the card was just made, so it is ready to type. */
  autoFocus?: boolean;
  /** Free note: the pointer left it empty. */
  onEmptyBlur?: () => void;
  /** A recipe's note: its name by the meal-time shape, and the link to its page. */
  recipeName?: string;
  onOpen?: () => void;
  onClose: () => void;
  /** Figma state=disabled. */
  disabled?: boolean;
}

/**
 * Figma "note-component": 162 × 106 card with the X in the corner. A recipe's note shows the recipe at
 * the bottom (meal-time shape, name and the round arrow to its page); a free note (type=free) is typed in.
 * States: default, hover (lighter), focus (ring round the card), action (free note, being typed in), disabled.
 */
export function NoteCard({ type, text, onText, autoFocus, onEmptyBlur, recipeName, onOpen, onClose, disabled }: NoteCardProps) {
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (autoFocus) box.current?.focus();
  }, [autoFocus]);
  const free = type === 'free';
  return (
    <div className={`${styles.card} ${styles[type]} ${disabled ? styles.disabled : ''}`} role="group" aria-label={free ? 'Note' : `Note on ${recipeName}`}>
      <div className={styles.closeRow}>
        <button type="button" className={styles.close} aria-label="Remove note" disabled={disabled} onClick={onClose}>
          <TintIcon name="close16" size={16} />
        </button>
      </div>
      <div className={styles.detail}>
        {free ? (
          <textarea
            ref={box}
            className={styles.text}
            placeholder="Leave a note"
            aria-label="Note"
            value={text}
            disabled={disabled}
            onChange={(e) => onText?.(e.target.value)}
            onBlur={() => !text.trim() && onEmptyBlur?.()}
          />
        ) : (
          <p className={styles.text}>{text}</p>
        )}
        {!free && (
          <div className={styles.meal}>
            <span className={styles.label}>
              <i className={`${styles.shape} ${styles[`shape-${type}`]}`} aria-hidden="true" />
              {recipeName}
            </span>
            <button type="button" className={styles.link} aria-label={`Open ${recipeName}, ${MEAL_LABEL[type].toLowerCase()} note`} disabled={disabled} onClick={onOpen}>
              <TintIcon name="arrowRight16" size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
