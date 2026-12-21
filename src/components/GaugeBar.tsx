import styles from './GaugeBar.module.css';

/** Design-system gauge bar (Figma Components → gauge-bar, state 0–100%): five 4px segments in a 0.4px frame. */
export function GaugeBar({ percent, className, indicator }: { percent: 0 | 20 | 40 | 60 | 80 | 100; className?: string; /** Figma gauge-bar-container: the percentage in Label/Xs/Bold after the bar. */ indicator?: boolean }) {
  const filled = percent / 20;
  const bar = (
    <span
      className={`${styles.bar} ${className ?? ''}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className={i < filled ? styles.on : undefined} />
      ))}
    </span>
  );
  return indicator ? (
    <span className={styles.container}>
      {bar}
      <span className={styles.indicator}>{percent}%</span>
    </span>
  ) : (
    bar
  );
}
