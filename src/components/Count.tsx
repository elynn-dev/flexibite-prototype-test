import styles from './Count.module.css';

/**
 * Design-system count (Figma Components → Count, state 1 | 2 | 3): white number on a 16px black circle.
 * `type` gives Figma count-16px instead: fill (black, white number) or outline (#EEE with a 1px line).
 */
export function Count({ value, type }: { value: number; type?: 'fill' | 'outline' }) {
  return (
    <span className={[styles.count, type && styles.count16, type === 'outline' && styles.outline].filter(Boolean).join(' ')} aria-hidden="true">
      {value}
    </span>
  );
}
