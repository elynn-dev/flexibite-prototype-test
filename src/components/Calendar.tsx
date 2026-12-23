import type { ReactNode } from 'react';
import type { DayKey, MealTime } from '../data/types';
import { MONTH_SHORT, TODAY, WEEKDAY_LETTERS, fromKey, longLabel, monthStart, monthWeeks, toKey, weekOf } from '../lib/dates';
import { DateCell } from './DateCell';
import { Icon } from './Icon';
import { MonthDayEdit } from './MonthDay';
import { Button } from './Button';
import { useSwipe } from '../lib/useSwipe';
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
  /** Days of the next and last month look like the others (moving a meal: grey only means can't be picked). */
  plainOutside?: boolean;
  /** Month arrows (Home): show another month. Without it the heading is just the month. */
  onShowMonth?: (day: DayKey) => void;
  /** Figma calendar-base toast: 12 under the dates, above the disclosure arrow. */
  toast?: ReactNode;
  /** Edit plans' suggestion sits on the right. */
  toastAlign?: 'center' | 'end';
  /** Swipe the week row (closed calendar): the next / previous week. */
  onSwipeWeek?: (dir: 1 | -1) => void;
}

/** Figma "calendar-base": month heading, the recipe-list (while no plan is added), weekday letters,
 *  the day grid and the disclosure arrow. */
export function Calendar(props: CalendarProps) {
  const { selectedDay, showSelection, weeklyView, mealsOn, onSelectDay, succeedDays = [], inline, dragOverDay, editMode } = props;
  const expanded = props.expanded || !!inline;
  // The calendar shows the month of the selected day; the collapsed view, its week.
  const month = fromKey(selectedDay).getMonth();
  const visible = expanded ? monthWeeks(selectedDay) : [weekOf(selectedDay)];
  const showMonth = (n: number) => {
    const first = monthStart(selectedDay, n);
    props.onShowMonth?.(first === monthStart(TODAY) ? TODAY : first);
  };
  const isSelected = props.isSelected ?? ((day: DayKey) => showSelection && day === selectedDay);
  const weekSwipe = useSwipe((dir) => props.onSwipeWeek?.(dir), !!props.onSwipeWeek && !expanded);

  return (
    <div className={[styles.calendar, expanded && styles.expanded, inline && styles.inline].filter(Boolean).join(' ')}>
      <div className={styles.heading}>
        {/* Figma month-day mode=edit: the month alone when closed (its chevrons come out on hover), with
            them out when open (state=action); back to past months too, where the meals already cooked are */}
        {props.onShowMonth ? (
          <MonthDayEdit
            month={MONTH_SHORT[month]}
            state={expanded ? 'action' : 'default'}
            onPrevious={() => showMonth(-1)}
            onNext={() => showMonth(1)}
          />
        ) : (
          <div className={`${styles.month} heading-h2`}>
            <span>{MONTH_SHORT[month]}</span>
          </div>
        )}
        {!inline && (
          <div className={styles.headingEnd}>
            {/* Figma tool-container: the Today chip, while another day (or month) is showing */}
            {props.onShowMonth && selectedDay !== TODAY && (
              <Button variant="outline" size="sm" className={styles.todayButton} onClick={() => props.onShowMonth?.(TODAY)}>
                Today
              </Button>
            )}
            <button
              type="button"
              className={styles.viewToggle}
              aria-label={weeklyView ? 'Show the daily calendar' : 'Show the weekly calendar'}
              aria-pressed={weeklyView}
              onClick={props.onToggleWeeklyView}
            >
              <Icon name={weeklyView ? 'viewToggleWeekly' : 'viewToggle'} size={30} />
            </button>
          </div>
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
        <div className={styles.weeks} {...weekSwipe}>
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
                    outside={!props.plainOutside && d.getMonth() !== month}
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

      {props.toast && (
        <div className={`${styles.toast} ${props.toastAlign === 'end' ? styles.toastEnd : ''}`}>{props.toast}</div>
      )}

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
