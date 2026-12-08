import { Icon } from './Icon';
import styles from './ExpandShrinkButton.module.css';

interface ExpandShrinkButtonProps {
  /** Figma state: expand (expand-1 ↔ expand-2, looping) shows more; shrink shows less. */
  state: 'expand' | 'shrink';
  label: string;
  onClick: () => void;
}

/** Figma expand-shrink-button: a 36 round Neutral/200 button with a 16 double chevron.
 *  expand-1: chevron left at 13 / 10, opacity 30%; expand-2: at 7, opacity 100% (smart animate 0.5s
 *  ease-in, then after 0.3s it dissolves back to expand-1 in 0.5s). shrink: chevron right, centred. */
export function ExpandShrinkButton({ state, label, onClick }: ExpandShrinkButtonProps) {
  return (
    <button type="button" className={styles.button} aria-label={label} onClick={onClick}>
      {state === 'expand' ? (
        <>
          <Icon name="doubleChevronLeft16" size={16} className={`${styles.icon} ${styles.expand}`} />
          <Icon name="doubleChevronLeft16" size={16} className={`${styles.icon} ${styles.expandBack}`} />
        </>
      ) : (
        <Icon name="doubleChevronRight16" size={16} className={`${styles.icon} ${styles.shrink}`} />
      )}
    </button>
  );
}
