import styles from './MonthDay.module.css';

interface MonthDayProps {
  month: string;
  /**
   * Text style of the month. The master uses Heading/H2 (48px); the web Home instance
   * overrides it to Heading/H1 (52px).
   */
  heading?: 'h1' | 'h2';
  onClick?: () => void;
}

/** Figma "month-day" (size=lg, mode=default): month name + small chevron. Hover / action / focus via CSS. */
export function MonthDay({ month, heading = 'h2', onClick }: MonthDayProps) {
  return (
    <button type="button" className={styles.monthDay} onClick={onClick} aria-label={`${month}, change month`}>
      <span className={`${styles.month} heading-${heading}`}>{month}</span>
      <span className={styles.chevron} aria-hidden="true" />
    </button>
  );
}
