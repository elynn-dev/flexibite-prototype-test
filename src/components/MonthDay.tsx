import { Icon } from './Icon';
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

interface MonthDayEditProps {
  month: string;
  /** default: the calendar closed; action: open, the month in Text/action. */
  state?: 'default' | 'action';
  onPrevious: () => void;
  onNext: () => void;
}

/**
 * Figma "month-day" mode=edit, size=lg (15979:19334): the month (Heading/H2), then chevron-left-sm and
 * chevron-right-sm, always shown. default: the month in the calendar's colour; hover: the month turns
 * Text/hover; action: the month in Text/action (also while pressed); focus: a 2px Border/focus ring.
 */
export function MonthDayEdit({ month, state = 'default', onPrevious, onNext }: MonthDayEditProps) {
  return (
    <div className={styles.edit} data-state={state}>
      <span className={`${styles.editMonth} heading-h2`}>{month}</span>
      <div className={styles.editChevrons}>
        <button type="button" className={styles.editArrow} aria-label="Previous month" onClick={onPrevious}>
          <Icon name="chevronLeftSm" size={16} />
        </button>
        <button type="button" className={styles.editArrow} aria-label="Next month" onClick={onNext}>
          <Icon name="chevronRightSm" size={16} />
        </button>
      </div>
    </div>
  );
}
