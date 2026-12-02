import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { DateCell } from '../components/DateCell';
import { MealCell, MealCellAdd, MealCellDot } from '../components/MealCell';
import { MonthDay } from '../components/MonthDay';
import { icons } from '../assets/icons';
import { RECIPES } from '../data/recipes';
import type { DayKey, RecipeId } from '../data/types';
import { CALENDAR_MONTH, MONTH_SHORT, TODAY, WEEKDAY_LETTERS, calendarWeeks, longLabel, toKey } from '../lib/dates';
import { usePlanner } from '../state/PlannerContext';
import { mealsOn } from '../state/plannerReducer';
import styles from './MonthGrid.module.css';

/** Only Avocado Toast has its recipe filled in for now; other meals hover as usual but don't open the recipe page. */
const OPENABLE: RecipeId[] = ['avocado-toast'];

interface MonthGridProps {
  selectedDays: DayKey[];
  openMeal: { day: DayKey; recipeId: RecipeId } | null;
  onOpenDay: (day: DayKey) => void;
  onOpenMeal: (day: DayKey, recipeId: RecipeId) => void;
  onAdd?: (day: DayKey) => void;
  /** edit = calendar picking for the agent / a plan: dashed date boxes, meals as shapes only (card-cell state=no label). */
  mode?: 'view' | 'edit';
  /** Days picked for the agent or the plan (dates mode=edit state=action). */
  picked?: DayKey[];
  /** The monthly-calendar icon: switch to the yearly calendar. */
  onYearly?: () => void;
}

/** Figma web "month": month-day heading, calendar icon, weekday letters and the 5-week grid. */
export function MonthGrid({ selectedDays, openMeal, onOpenDay, onOpenMeal, onAdd, mode = 'view', picked = [], onYearly }: MonthGridProps) {
  const edit = mode === 'edit';
  const { plans } = usePlanner();
  // When a day gets too narrow for the 140px card-cell (plus the day's 10px sides), meals show as
  // card-cell state=no label, as in edit mode.
  const gridRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const ro = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width / 7 < 160));
    ro.observe(grid);
    return () => ro.disconnect();
  }, []);
  const noLabel = edit || narrow;
  // Day: 6px top, 36px date, the meals (28px cards or 24px shapes, 4px apart), 8px bottom, 1px line.
  const weeks = calendarWeeks();
  const most = Math.max(0, ...weeks.flat().map((d) => mealsOn(plans, toKey(d)).length));
  const dayHeight = Math.max(110, 6 + 36 + (most ? most * (noLabel ? 24 : 28) + (most - 1) * 4 : 0) + 8 + 1);

  return (
    <section className={styles.month}>
      <div className={styles.monthRow}>
        <MonthDay month={MONTH_SHORT[CALENDAR_MONTH]} heading="h1" />
        <button type="button" className={styles.calendarIcon} aria-label="Monthly calendar, show the year" onClick={onYearly}>
          <img src={icons.monthlyCalendar} width={48} height={48} alt="" />
        </button>
      </div>

      <div className={styles.grid} ref={gridRef} style={{ '--day-height': `${dayHeight}px` } as CSSProperties}>
        <div className={styles.weekdays} aria-hidden="true">
          {WEEKDAY_LETTERS.map((l, i) => (
            <span key={i} className="label-sm-medium">
              {l}
            </span>
          ))}
        </div>
        {weeks.map((week) => (
          <div className={styles.week} key={toKey(week[0])}>
            {week.map((d) => {
              const day = toKey(d);
              const meals = mealsOn(plans, day);
              const outside = d.getMonth() !== CALENDAR_MONTH;
              return (
                <div className={styles.day} key={day}>
                  <DateCell
                    date={d.getDate()}
                    today={day === TODAY}
                    selected={selectedDays.includes(day)}
                    mode={mode}
                    picked={edit && picked.includes(day)}
                    disabled={outside}
                    aria-label={`${longLabel(day)}, ${meals.length} planned`}
                    onClick={() => onOpenDay(day)}
                  />
                  {meals.length > 0 && noLabel ? (
                    <div className={`${styles.meals} ${styles.dots}`}>
                      {meals.map((m) => (
                        <MealCellDot
                          key={m.meal}
                          meal={m.meal}
                          label={RECIPES[m.recipeId].name}
                          onClick={OPENABLE.includes(m.recipeId) ? () => onOpenMeal(day, m.recipeId) : undefined}
                        />
                      ))}
                    </div>
                  ) : meals.length > 0 ? (
                    <div className={styles.meals}>
                      {meals.map((m) => {
                        const recipe = RECIPES[m.recipeId];
                        return (
                          <MealCell
                            key={m.meal}
                            meal={m.meal}
                            label={recipe.name}
                            image={recipe.image}
                            open={openMeal?.day === day && openMeal.recipeId === m.recipeId}
                            onClick={OPENABLE.includes(m.recipeId) ? () => onOpenMeal(day, m.recipeId) : undefined}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    !outside &&
                    !edit && (
                      <div className={styles.add}>
                        <MealCellAdd label={`Plan a meal on ${longLabel(day)}`} onClick={() => onAdd?.(day)} />
                      </div>
                    )
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
