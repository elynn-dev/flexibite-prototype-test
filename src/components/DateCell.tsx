import type { ButtonHTMLAttributes } from 'react';
import type { MealTime } from '../data/types';
import { MealTimeRow } from './MealTime';
import styles from './DateCell.module.css';

interface DateCellProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  date: number;
  /** Figma "selection=selected": Surface/selected fill. */
  selected?: boolean;
  /** Figma "today=true": 2px bar along the bottom edge. */
  today?: boolean;
  /** Figma "mode": view (plain box), edit (dashed Secondary/warm-light outline) or succeed (a day just
   *  changed in Edit plans: Surface/success fill). */
  mode?: 'view' | 'edit' | 'succeed';
  /** Figma mode=edit state=action: the day picked or dragged over (Color/Red/100 fill, no outline). */
  picked?: boolean;
  /** Figma state=complete: every meal eaten. The succeed icon in place of the date, Surface/complete fill
   *  (Surface/selected when selected), and the meal-time row in its complete state. */
  complete?: boolean;
  /** Figma state=disabled look (a day outside the month) while it can still be tapped. */
  outside?: boolean;
  /** Figma "meal time" on: the day's planned meals as meal-time markers under the date. */
  meals?: { meal: MealTime; done?: boolean }[];
}

/** Figma "succeed" (16px): a check on a Surface/success circle. The circle's fill is a variable because
 *  the selected complete date overrides it to Surface/selected, leaving just the check. */
function SucceedIcon() {
  return (
    <svg className={styles.succeedIcon} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.33337" y="1.3335" width="13.3333" height="13.3333" rx="6.66667" />
      <path d="M5.22229 8.27826L7.44451 10.5005L11.0304 5.57629" strokeWidth="1.4" strokeMiterlimit="16" stroke="var(--text-success)" />
    </svg>
  );
}

/**
 * Figma "dates": the 36 × 36 date box of the phone and web calendars.
 * state=hover / focus / disabled map to :hover, :focus-visible and disabled.
 */
export function DateCell({ date, selected, today, mode = 'view', picked, complete, outside, meals, className, type = 'button', ...rest }: DateCellProps) {
  const cls = [
    styles.date,
    selected && styles.selected,
    mode === 'edit' && styles.edit,
    mode === 'succeed' && styles.succeed,
    picked && styles.picked,
    complete && styles.complete,
    outside && styles.outside,
    'label-xs-regular',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <button type={type} className={cls} aria-pressed={selected} {...rest}>
      {complete ? <SucceedIcon /> : <span>{date}</span>}
      {meals && meals.length > 0 && <MealTimeRow meals={meals} />}
      {today && <i className={styles.today} />}
    </button>
  );
}
