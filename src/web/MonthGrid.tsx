import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ButtonIcon } from '../components/ButtonIcon';
import { DateCell } from '../components/DateCell';
import { ButtonSmallIcon } from '../components/ButtonSmallIcon';
import { MealCell } from '../components/MealCell';
import { MonthDay } from '../components/MonthDay';
import { SelectOptions } from '../components/Select';
import { OPENABLE, RECIPES } from '../data/recipes';
import { MEAL_LABEL, MEAL_TIMES, type DayKey, type MealTime, type RecipeId } from '../data/types';
import { CALENDAR_MONTH, MONTH_SHORT, TODAY, WEEKDAY_LETTERS, calendarWeeks, longLabel, toKey } from '../lib/dates';
import { usePlanner } from '../state/PlannerContext';
import { mealsOn } from '../state/plannerReducer';
import styles from './MonthGrid.module.css';

export interface DayMeal {
  day: DayKey;
  meal: MealTime;
}

const MEAL_OPTIONS = MEAL_TIMES.map((m) => ({ value: m, label: MEAL_LABEL[m] }));

interface MonthGridProps {
  selectedDays: DayKey[];
  openMeal: { day: DayKey; recipeId: RecipeId } | null;
  onOpenDay: (day: DayKey) => void;
  onOpenMeal: (day: DayKey, recipeId: RecipeId) => void;
  /** The + on empty days: it starts a plan and opens the meal select on that day. Left out = no +. */
  onAdd?: () => void;
  /** Days are being picked for the open panel: clicking a date opens the meal select beside it. */
  onPickMeal?: (day: DayKey, meal: MealTime) => void;
  /** Meals picked so far, shown as card-cell layout=icon on their (picked) day. */
  picks?: DayMeal[];
  /** The whole calendar belongs to the open panel: clicking it doesn't close the panel. */
  keepPanel?: boolean;
  /** edit = calendar picking for the agent / a plan: dashed date boxes, meals as shapes only (card-cell layout=icon). */
  mode?: 'view' | 'edit';
  /** The monthly-calendar icon: switch to the yearly calendar. */
  onYearly?: () => void;
}

/** Figma web "month": month-day heading, calendar icon, weekday letters and the 5-week grid. */
export function MonthGrid({ selectedDays, openMeal, onOpenDay, onOpenMeal, onAdd, mode = 'view', onPickMeal, picks = [], keepPanel, onYearly }: MonthGridProps) {
  const edit = mode === 'edit';
  const { plans } = usePlanner();
  // When a day gets too narrow for the 140px card-cell (plus the day's 10px sides), meals show as
  // card-cell layout=icon, as in edit mode.
  const gridRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const ro = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width / 7 < 160));
    ro.observe(grid);
    return () => ro.disconnect();
  }, []);
  const iconOnly = edit || narrow;

  // The date whose meal is being chosen (Figma L1 · Home(edit)-2).
  const [choosing, setChoosing] = useState<DayKey | null>(null);
  const choosingRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!choosing) return;
    choosingRef.current?.querySelector<HTMLElement>('[role=option]')?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => !choosingRef.current?.contains(e.target as Node) && setChoosing(null);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setChoosing(null);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [choosing]);

  /** A day's planned meals, with the ones being picked in their place. */
  const cellsOn = (day: DayKey) => {
    const planned = mealsOn(plans, day);
    return MEAL_TIMES.flatMap<{ meal: MealTime; recipeId: RecipeId | null }>((meal) =>
      picks.some((p) => p.day === day && p.meal === meal) ? { meal, recipeId: null } : planned.filter((m) => m.meal === meal),
    );
  };
  // Day: 6px top, 36px date, the meals (28px cards or 24px shapes, 4px apart), 8px bottom, 1px line.
  const weeks = calendarWeeks();
  const most = Math.max(0, ...weeks.flat().map((d) => cellsOn(toKey(d)).length));
  const dayHeight = Math.max(110, 6 + 36 + (most ? most * (iconOnly ? 24 : 28) + (most - 1) * 4 : 0) + 8 + 1);

  return (
    <section className={styles.month} data-keep-panel={keepPanel || undefined}>
      <div className={styles.monthRow}>
        <MonthDay month={MONTH_SHORT[CALENDAR_MONTH]} heading="h1" />
        <ButtonIcon icon="monthlyCalendar" aria-label="Monthly calendar, show the year" onClick={onYearly} />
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
              const meals = cellsOn(day);
              const choose = choosing === day && !!onPickMeal;
              const outside = d.getMonth() !== CALENDAR_MONTH;
              return (
                <div className={styles.day} key={day} ref={choose ? choosingRef : undefined}>
                  <DateCell
                    date={d.getDate()}
                    today={day === TODAY}
                    selected={!edit && (selectedDays.includes(day) || choose)}
                    aria-pressed={selectedDays.includes(day) || choose || picks.some((p) => p.day === day)}
                    mode={mode}
                    picked={edit && (choose || selectedDays.includes(day) || picks.some((p) => p.day === day))}
                    disabled={outside}
                    data-keep-panel={onPickMeal ? true : undefined}
                    aria-expanded={onPickMeal && choose}
                    aria-label={`${longLabel(day)}, ${meals.length} planned`}
                    onClick={() => (onPickMeal ? setChoosing(choose ? null : day) : onOpenDay(day))}
                  />
                  {choose && (
                    <div className={`${styles.select} ${week === weeks[weeks.length - 1] ? styles.up : ''}`} data-keep-panel>
                      <SelectOptions<MealTime>
                        value={null}
                        ariaLabel={`Meal on ${longLabel(day)}`}
                        options={MEAL_OPTIONS}
                        onChange={(meal) => {
                          setChoosing(null);
                          onPickMeal(day, meal);
                        }}
                      />
                    </div>
                  )}
                  {meals.length > 0 ? (
                    <div className={`${styles.meals} ${iconOnly ? styles.dots : ''}`}>
                      {meals.map((m) => {
                        if (!m.recipeId) return <MealCell key={m.meal} meal={m.meal} label={`${MEAL_LABEL[m.meal]}, picked`} layout="icon" />;
                        const { recipeId } = m;
                        const recipe = RECIPES[recipeId];
                        return (
                          <MealCell
                            key={m.meal}
                            meal={m.meal}
                            label={recipe.name}
                            image={recipe.wide.image}
                            crop={recipe.wide.crop}
                            layout={iconOnly ? 'icon' : 'horizontal'}
                            open={openMeal?.day === day && openMeal.recipeId === recipeId}
                            onClick={OPENABLE.includes(recipeId) ? () => onOpenMeal(day, recipeId) : undefined}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    !outside &&
                    !edit &&
                    onAdd && (
                      <div className={styles.add}>
                        <ButtonSmallIcon
                          aria-label={`Plan a meal on ${longLabel(day)}`}
                          onClick={() => {
                            onAdd();
                            setChoosing(day);
                          }}
                        />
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
