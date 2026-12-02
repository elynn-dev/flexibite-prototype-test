import type { ButtonHTMLAttributes } from 'react';
import styles from './DateCell.module.css';

interface DateCellProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  date: number;
  /** Figma "selection=selected": Secondary/warm-light fill. */
  selected?: boolean;
  /** Figma "today=true": 2px bar under the number. */
  today?: boolean;
}

/**
 * Figma "dates" (mode=view): 36 × 36 date box in the web month grid.
 * state=hover / focus / disabled map to :hover, :focus-visible and disabled.
 */
export function DateCell({ date, selected, today, className, type = 'button', ...rest }: DateCellProps) {
  const cls = [styles.date, selected && styles.selected, 'label-xs-regular', className].filter(Boolean).join(' ');
  return (
    <button type={type} className={cls} aria-pressed={selected} {...rest}>
      <span>{date}</span>
      {today && <i className={styles.today} />}
    </button>
  );
}
