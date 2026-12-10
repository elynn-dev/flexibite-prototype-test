import type { DayKey, PlannedMeal } from '../data/types';
import {
  CALENDAR_MONTH,
  MONTH_SHORT,
  TODAY,
  WEEKDAY_LETTERS,
  calendarWeeks,
  longLabel,
  toKey,
  weekIndexOf,
} from '../lib/dates';
import { DateCell } from './DateCell';
import { Icon } from './Icon';
import styles from './Calendar.module.css';

interface CalendarProps {
  selectedDay: DayKey;
  /** Highlight the selected day. */
  showSelection: boolean;
  /** Show all weeks instead of only the selected week. */
  expanded: boolean;
  weeklyView: boolean;
  mealsOn: (day: DayKey) => PlannedMeal[];
  /** Days just changed in Edit plans: Figma "dates" mode=succeed. */
  succeedDays?: DayKey[];
  onSelectDay: (day: DayKey) => void;
  onToggleExpanded: () => void;
  onToggleWeeklyView: () => void;
}

/** Figma "calendar-base": month heading, weekday letters, the day grid and the disclosure arrow. */
export function Calendar(props: CalendarProps) {
  const { selectedDay, showSelection, expanded, weeklyView, mealsOn, onSelectDay, succeedDays = [] } = props;
  const weeks = calendarWeeks();
  const visible = expanded ? weeks : [weeks[weekIndexOf(selectedDay)]];

  return (
    <div className={`${styles.calendar} ${expanded ? styles.expanded : ''}`}>
      <div className={styles.heading}>
        <div className={`${styles.month} heading-h2`}>
          <span>{MONTH_SHORT[CALENDAR_MONTH]}</span>
          <Icon name="chevronDownSm" size={16} />
        </div>
        <button
          type="button"
          className={styles.viewToggle}
          aria-label={weeklyView ? 'Show the daily calendar' : 'Show the weekly calendar'}
          aria-pressed={weeklyView}
          onClick={props.onToggleWeeklyView}
        >
          <Icon name={weeklyView ? 'viewToggleWeekly' : 'viewToggle'} size={32} />
        </button>
      </div>

      <div className={styles.dates}>
        <div className={styles.weekdays} aria-hidden="true">
          {WEEKDAY_LETTERS.map((l, i) => (
            <span key={i} className="label-xs-regular">
              {l}
            </span>
          ))}
        </div>
        <div className={styles.weeks}>
          {visible.map((week) => (
            <div className={styles.week} key={toKey(week[0])}>
              {week.map((d) => {
                const key = toKey(d);
                const meals = mealsOn(key);
                return (
                  <DateCell
                    key={key}
                    date={d.getDate()}
                    today={key === TODAY}
                    selected={showSelection && key === selectedDay}
                    mode={succeedDays.includes(key) ? 'succeed' : 'view'}
                    complete={meals.length > 0 && meals.every((m) => m.done)}
                    outside={d.getMonth() !== CALENDAR_MONTH}
                    meals={meals}
                    aria-label={`${longLabel(key)}, ${meals.length} planned`}
                    onClick={() => onSelectDay(key)}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        className={`${styles.disclosure} ${expanded ? styles.open : ''}`}
        aria-label={expanded ? 'Show one week' : 'Show the whole month'}
        aria-expanded={expanded}
        onClick={props.onToggleExpanded}
      >
        <Icon name="disclosureArrow" size={12} />
      </button>
    </div>
  );
}
