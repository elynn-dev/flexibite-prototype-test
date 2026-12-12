import type { ReactNode } from 'react';
import type { DayKey, MealTime } from '../data/types';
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
  mealsOn: (day: DayKey) => { meal: MealTime; done?: boolean }[];
  /** Days just changed in Edit plans: Figma "dates" mode=succeed. */
  succeedDays?: DayKey[];
  onSelectDay: (day: DayKey) => void;
  onToggleExpanded: () => void;
  onToggleWeeklyView: () => void;
  /** Figma recipe-list (on while no plan is added): the recipe shelf above the weekdays. */
  recipeList?: ReactNode;
  /** More than one selected day (Choosing dates): replaces selectedDay / showSelection. */
  isSelected?: (day: DayKey) => boolean;
  /** The day a dragged recipe is over (Figma dates mode=edit state=action). */
  dragOverDay?: DayKey | null;
  /** Choosing dates: always open, in the page (not floating), without the view toggle or the
   *  disclosure button (Figma calendar-base state=open, disclosure button off). */
  inline?: boolean;
  /** Edit plans: every day in Figma dates mode=edit (dashed), the selected day in state=action. */
  editMode?: boolean;
  /** Extra class for one day's cell (Edit plans: the drop animation). */
  cellClassName?: (day: DayKey) => string | undefined;
}

/** Figma "calendar-base": month heading, the recipe-list (while no plan is added), weekday letters,
 *  the day grid and the disclosure arrow. */
export function Calendar(props: CalendarProps) {
  const { selectedDay, showSelection, weeklyView, mealsOn, onSelectDay, succeedDays = [], inline, dragOverDay, editMode } = props;
  const expanded = props.expanded || !!inline;
  const weeks = calendarWeeks();
  const visible = expanded ? weeks : [weeks[weekIndexOf(selectedDay)]];
  const isSelected = props.isSelected ?? ((day: DayKey) => showSelection && day === selectedDay);

  return (
    <div className={[styles.calendar, expanded && styles.expanded, inline && styles.inline].filter(Boolean).join(' ')}>
      <div className={styles.heading}>
        <div className={`${styles.month} heading-h2`}>
          <span>{MONTH_SHORT[CALENDAR_MONTH]}</span>
          <Icon name="chevronDownSm" size={16} />
        </div>
        {!inline && (
          <button
            type="button"
            className={styles.viewToggle}
            aria-label={weeklyView ? 'Show the daily calendar' : 'Show the weekly calendar'}
            aria-pressed={weeklyView}
            onClick={props.onToggleWeeklyView}
          >
            <Icon name={weeklyView ? 'viewToggleWeekly' : 'viewToggle'} size={32} />
          </button>
        )}
      </div>

      <div className={styles.dates}>
        {props.recipeList}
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
                    className={props.cellClassName?.(key)}
                    selected={!editMode && isSelected(key)}
                    mode={editMode || dragOverDay === key ? 'edit' : succeedDays.includes(key) ? 'succeed' : 'view'}
                    picked={dragOverDay === key || (!!editMode && isSelected(key))}
                    data-day={key}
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

      {!inline && (
        <button
          type="button"
          className={`${styles.disclosure} ${expanded ? styles.open : ''}`}
          aria-label={expanded ? 'Show one week' : 'Show the whole month'}
          aria-expanded={expanded}
          onClick={props.onToggleExpanded}
        >
          <Icon name="disclosureArrow" size={12} />
        </button>
      )}
    </div>
  );
}
