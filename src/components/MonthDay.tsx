import styles from './MonthDay.module.css';

interface MonthDayProps {
  month: string;
  /**
   * Text style of the month. The master uses Heading/H2 (48px); the web Home instance
   * overrides it to Heading/H1 (52px).
   */
  heading?: 'h1' | 'h2';
  /** size=sm (web yearly calendar's months): Heading/H5 (28px). */
  size?: 'lg' | 'sm';
  onClick?: () => void;
}

/** Figma "month-day" (size=lg | sm, mode=default): month name + small chevron. Hover / action / focus via CSS. */
export function MonthDay({ month, heading = 'h2', size = 'lg', onClick }: MonthDayProps) {
  return (
    <button type="button" className={styles.monthDay} onClick={onClick} aria-label={`${month}, change month`}>
      <span className={`${styles.month} heading-${size === 'sm' ? 'h5' : heading}`}>{month}</span>
      <span className={styles.chevron} aria-hidden="true" />
    </button>
  );
}
