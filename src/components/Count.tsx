import styles from './Count.module.css';

/** Design-system count (Figma Components → Count, state 1 | 2 | 3): white number on a 16px black circle. */
export function Count({ value }: { value: number }) {
  return (
    <span className={styles.count} aria-hidden="true">
      {value}
    </span>
  );
}
