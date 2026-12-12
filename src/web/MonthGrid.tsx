import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../components/Button';
import { ButtonIcon } from '../components/ButtonIcon';
import { Chip } from '../components/Chip';
import { DateCell } from '../components/DateCell';
import { ButtonSmallIcon } from '../components/ButtonSmallIcon';
import { Icon } from '../components/Icon';
import { MealTile } from '../components/MealCard';
import { MealCell } from '../components/MealCell';
import { MonthDay } from '../components/MonthDay';
import { SelectOptions } from '../components/Select';
import { RECIPES } from '../data/recipes';
import { MEAL_LABEL, MEAL_TIMES, type DayKey, type Feeling, type MealTime, type RecipeId } from '../data/types';
import { CALENDAR_MONTH, MONTH_SHORT, TODAY, WEEKDAY_LETTERS, calendarWeeks, longLabel, shortLabel, toKey } from '../lib/dates';
import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import { mealsOn } from '../state/plannerReducer';
import { RecommendationRow } from './RecommendationRow';
import { useMealDrag } from './useMealDrag';
import { squareImage } from './webRecipes';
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
  /** A recommended recipe tapped: open it in the side panel, without a date yet. */
  onOpenRecipe: (recipeId: RecipeId) => void;
  /** A card was dragged to another day. */
  onMoved?: (from: DayKey, to: DayKey, recipeId: RecipeId) => void;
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
  /** A panel is open beside the page: the recommended recipes overlap. */
  beside?: boolean;
  /** The monthly-calendar icon: switch to the yearly calendar. */
  onYearly?: () => void;
}

/** Figma web "month": month-day heading, calendar icon, weekday letters and the 5-week grid. */
export function MonthGrid({ selectedDays, openMeal, onOpenDay, onOpenMeal, onOpenRecipe, onMoved, onAdd, mode = 'view', onPickMeal, picks = [], keepPanel, beside = false, onYearly }: MonthGridProps) {
  const edit = mode === 'edit';
  const { plans } = usePlanner();
  // When a day gets too narrow for the 140px card-cell (plus the day's 10px sides), meals show as
  // card-cell layout=icon, as in edit mode.
  const gridRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  // No room for the menu (140), 24px and the six recipes (698) next to each other.
  const [tight, setTight] = useState(false);
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const ro = new ResizeObserver(([entry]) => {
      setNarrow(entry.contentRect.width / 7 < 160);
      setTight(entry.contentRect.width < 862);
    });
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

  // Cards can be dragged to another day, as on the phone's Edit plans.
  const dispatch = usePlannerDispatch();
  const [landed, setLanded] = useState<DayKey | null>(null);
  const { drag, startDrag } = useMealDrag((from, plan, to) => {
    const land = () => {
      setLanded(to);
      setTimeout(() => setLanded(null), 500);
    };
    if (!from) {
      const free = MEAL_TIMES.filter((m) => !mealsOn(plans, to).some((p) => p.meal === m));
      if (!free.length) {
        dispatch({ type: 'showToast', toast: { kind: 'fail', text: `${shortLabel(to)} already has three meals`, durationMs: 2200 } });
        return;
      }
      dispatch({ type: 'addPlans', entries: [{ ...plan, day: to, meal: free.includes(plan.meal) ? plan.meal : free[0] }] });
      land();
      return;
    }
    if (mealsOn(plans, to).some((p) => p.meal === plan.meal)) {
      dispatch({ type: 'showToast', toast: { kind: 'fail', text: `${MEAL_LABEL[plan.meal]} is already on ${shortLabel(to)}`, durationMs: 2200 } });
      return;
    }
    dispatch({ type: 'movePlan', from, to, meal: plan.meal, recipeId: plan.recipeId });
    onMoved?.(from, to, plan.recipeId);
    land();
  }, (from, plan) => dispatch({ type: 'deletePlan', day: from, meal: plan.meal, recipeId: plan.recipeId }));
  const layout = iconOnly ? 'icon' : 'horizontal';

  /** A day's planned meals, with the ones being picked in their place. */
  const cellsOn = (day: DayKey) => {
    const planned = mealsOn(plans, day);
    return MEAL_TIMES.flatMap<{ meal: MealTime; recipeId: RecipeId | null; done?: boolean; feeling?: Feeling }>((meal) =>
      picks.some((p) => p.day === day && p.meal === meal) ? { meal, recipeId: null } : planned.filter((m) => m.meal === meal),
    );
  };
  // Day: 6px top, 36px date (12px more under today's line), the meals 4px apart, 16px bottom, 1px line.
  const weeks = calendarWeeks();
  // A past meal waiting for its rating is the 70px card-cell-review (rating-label and slider); everything else is 25.
  const mealHeight = (day: DayKey, m: { recipeId: RecipeId | null; done?: boolean }) =>
    iconOnly ? 24 : day < TODAY && m.recipeId && !m.done ? 70 : 25;
  const dayHeight = Math.max(
    110,
    ...weeks.flat().map((d) => {
      const day = toKey(d);
      const cells = cellsOn(day);
      const n = cells.length;
      return 6 + 36 + (n ? cells.reduce((h, m) => h + mealHeight(day, m), 0) + (n - 1) * 4 + (day === TODAY && !iconOnly ? 12 : 0) : 0) + 16 + 1;
    }),
  );

  return (
    <section className={styles.month} data-keep-panel={keepPanel || undefined}>
      <div className={styles.monthRow}>
        <MonthDay month={MONTH_SHORT[CALENDAR_MONTH]} heading="h1" />
        <ButtonIcon icon="monthlyCalendar" aria-label="Monthly calendar, show the year" onClick={onYearly} />
      </div>

      <RecommendationRow overlap={beside || tight} drag={drag} startDrag={startDrag} panelOpen={beside} onOpen={onOpenRecipe} />

      <div className={`${styles.grid} ${beside || tight ? styles.near : ''}`} ref={gridRef} style={{ '--day-height': `${dayHeight}px` } as CSSProperties}>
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
              const over = drag?.overDay === day;
              return (
                <div className={styles.day} key={day} data-day={outside ? undefined : day} ref={choose ? choosingRef : undefined}>
                  {/* Figma day "container": the date, and while one of its cards is dragged the delete-button
                      (button- medium outline with no border, 44 × 32) at the right; let the card go on it to delete the plan */}
                  <div className={styles.head}>
                  <DateCell
                    className={landed === day ? styles.landed : undefined}
                    date={d.getDate()}
                    today={day === TODAY}
                    selected={!edit && (selectedDays.includes(day) || choose)}
                    aria-pressed={selectedDays.includes(day) || choose || picks.some((p) => p.day === day)}
                    // A card dragged over the day shows it as mode=edit, state=action.
                    mode={over ? 'edit' : mode}
                    picked={over || (edit && (choose || selectedDays.includes(day) || picks.some((p) => p.day === day)))}
                    disabled={outside}
                    data-keep-panel={onPickMeal ? true : undefined}
                    aria-expanded={onPickMeal && choose}
                    aria-label={`${longLabel(day)}, ${meals.length} planned`}
                    onClick={() => (onPickMeal ? setChoosing(choose ? null : day) : onOpenDay(day))}
                  />
                  {drag?.from === day && (
                    <Button
                      variant="outline"
                      noStroke
                      className={`${styles.delete} ${drag.overDelete ? styles.deleteOver : ''}`}
                      aria-label="Delete plan. Let the card go here to delete it."
                      data-drop-delete
                      tabIndex={-1}
                    >
                      <Icon name="delete" size={20} />
                    </Button>
                  )}
                  </div>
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
                    <div className={`${styles.meals} ${iconOnly ? styles.dots : day === TODAY ? styles.underToday : ''}`}>
                      {meals.map((m) => {
                        if (!m.recipeId) return <MealCell key={m.meal} meal={m.meal} label={`${MEAL_LABEL[m.meal]}, picked`} layout="icon" />;
                        const { recipeId } = m;
                        const recipe = RECIPES[recipeId];
                        const dragged = drag?.from === day && drag.plan.meal === m.meal && drag.plan.recipeId === recipeId;
                        return (
                          <div
                            key={`${m.meal}|${recipeId}`}
                            className={`${styles.card} ${dragged ? styles.dragged : ''}`}
                            onPointerDown={startDrag(day, { meal: m.meal, recipeId })}
                            onDragStart={(e) => e.preventDefault()}
                          >
                            <MealCell
                              meal={m.meal}
                              label={recipe.name}
                              image={recipe.wide.image}
                              crop={recipe.wide.crop}
                              layout={layout}
                              review={day < TODAY ? (m.done ? 'done' : 'pending') : undefined}
                              feeling={m.feeling}
                              onReview={(feeling) => dispatch({ type: 'reviewMeal', day, meal: m.meal, recipeId: m.recipeId ?? undefined, feeling })}
                              onReset={() => dispatch({ type: 'resetReview', day, meal: m.meal, recipeId: m.recipeId ?? undefined })}
                              open={dragged || (openMeal?.day === day && openMeal.recipeId === recipeId)}
                              onClick={() => onOpenMeal(day, recipeId)}
                            />
                          </div>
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

      {drag &&
        createPortal(
          <div className={`${styles.ghost} ${drag.overDelete ? styles.ghostDelete : ''}`} style={{ left: drag.x, top: drag.y, width: drag.width }}>
            {drag.from && drag.overDay && !drag.overDelete && <Chip type="info" label={shortLabel(drag.overDay)} className={styles.tip} />}
            {drag.from ? (
              <MealCell
                meal={drag.plan.meal}
                label={RECIPES[drag.plan.recipeId].name}
                image={RECIPES[drag.plan.recipeId].wide.image}
                crop={RECIPES[drag.plan.recipeId].wide.crop}
                layout={layout}
                open
              />
            ) : (
              <MealTile
                rounded
                state="action"
                chip={drag.overDay ? shortLabel(drag.overDay) : 'Drag to add'}
                layout="square"
                label={RECIPES[drag.plan.recipeId].name}
                image={squareImage(drag.plan.recipeId)}
                className={styles.ghostTile}
              />
            )}
          </div>,
          document.body,
        )}
    </section>
  );
}
