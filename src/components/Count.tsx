import styles from './Count.module.css';

/**
 * Design-system count (Figma Components → Count → count-20px): white number on a black circle, the size it has in a button.
 * `type` gives Figma count-16px instead: fill (black, white number) or outline (#EEE with a 1px line).
 */
export function Count({ value, type }: { value: number; type?: 'fill' | 'outline' }) {
  return (
    <span className={[styles.count, type && styles.count16, type === 'outline' && styles.outline].filter(Boolean).join(' ')} aria-hidden="true">
      {value}
    </span>
  );
}
