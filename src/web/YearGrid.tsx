import { useLayoutEffect, useRef, useState } from 'react';
import { ButtonIcon } from '../components/ButtonIcon';
import { DateCell } from '../components/DateCell';
import { MealCellYearly } from '../components/MealCell';
import { MonthDay, MonthDayEdit } from '../components/MonthDay';
import { RECIPES } from '../data/recipes';
import { CALENDAR_MONTH, MONTH_SHORT, TODAY, WEEKDAY_LETTERS, addDays, longLabel, toKey } from '../lib/dates';
import { usePlanner } from '../state/PlannerContext';
import { mealsOn } from '../state/plannerReducer';
import styles from './YearGrid.module.css';

const THIS_YEAR = Number(TODAY.slice(0, 4));

/** The weeks (Sunday first) that hold a month, as in the monthly grid. */
function monthWeeks(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1);
  const start = addDays(first, -first.getDay());
  const weeks: Date[][] = [];
  for (let w = 0; ; w++) {
    const week = Array.from({ length: 7 }, (_, i) => addDays(start, w * 7 + i));
    if (week[0].getMonth() !== month && w > 0) break;
    weeks.push(week);
  }
  return weeks;
}

interface YearGridProps {
  /** A month (its name or one of its days) was picked. */
  onOpenMonth: (month: number, year: number) => void;
  /** The yearly-calendar icon: back to the month view. */
  onMonthly: () => void;
}

/**
 * Figma "L1 · Home(yearly)": the year (month-day lg) with the yearly-calendar icon, then the 12 months
 * three to a row, each a month-day sm and a small month grid (dates scaled to 20px, meals as card-yearly).
 */
export function YearGrid({ onOpenMonth, onMonthly }: YearGridProps) {
  const { plans } = usePlanner();
  // The arrows step to the next or previous year
  const [year, setYear] = useState(THIS_YEAR);
  const monthsRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Figma shows the row with the current month at the top; earlier months are above.
  useLayoutEffect(() => {
    const row = rowRefs.current[Math.floor(CALENDAR_MONTH / 3)];
    if (monthsRef.current && row) monthsRef.current.scrollTop = row.offsetTop - monthsRef.current.offsetTop;
  }, []);

  return (
    <>
      <div className={styles.year}>
        <MonthDayEdit month={String(year)} heading="h1" unit="year" onPrevious={() => setYear((y) => y - 1)} onNext={() => setYear((y) => y + 1)} />
        <ButtonIcon icon="yearlyCalendar" aria-label="Yearly calendar, back to the month" onClick={onMonthly} />
      </div>

      <div className={`${styles.months} hide-scrollbar`} ref={monthsRef}>
        {[0, 3, 6, 9].map((first, r) => (
          <div
            className={styles.row}
            key={first}
            ref={(el) => {
              rowRefs.current[r] = el;
            }}
          >
            {[first, first + 1, first + 2].map((month) => (
              <section className={styles.month} key={month} aria-label={MONTH_SHORT[month]}>
                <div className={styles.monthRow}>
                  <MonthDay month={MONTH_SHORT[month]} size="sm" chevron={false} onClick={() => onOpenMonth(month, year)} />
                </div>
                <div className={styles.grid}>
                  <div className={styles.weekdays} aria-hidden="true">
                    {WEEKDAY_LETTERS.map((l, i) => (
                      <span key={i}>{l}</span>
                    ))}
                  </div>
                  {monthWeeks(year, month).map((week) => (
                    <div className={styles.week} key={toKey(week[0])}>
                      {week.map((d) => {
                        const day = toKey(d);
                        const outside = d.getMonth() !== month;
                        const meals = outside ? [] : mealsOn(plans, day);
                        return (
                          <div className={styles.day} key={day}>
                            <span className={styles.date}>
                              <DateCell
                                date={d.getDate()}
                                today={day === TODAY}
                                disabled={outside}
                                aria-label={`${longLabel(day)}, ${meals.length} planned`}
                                onClick={() => onOpenMonth(month, year)}
                              />
                            </span>
                            {meals.length > 0 && (
                              <div className={styles.meals}>
                                {meals.map((m) => (
                                  <MealCellYearly key={`${m.meal}|${m.recipeId}`} meal={m.meal} label={RECIPES[m.recipeId].name} />
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
