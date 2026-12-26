import { useEffect, useRef, useState, type CSSProperties, useLayoutEffect, useCallback } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Button } from '../components/Button';
import { ButtonIcon } from '../components/ButtonIcon';
import { Chip } from '../components/Chip';
import { DateCell } from '../components/DateCell';
import { ButtonSmallIcon } from '../components/ButtonSmallIcon';
import { Icon } from '../components/Icon';
import { MealCell } from '../components/MealCell';
import { MonthDayEdit } from '../components/MonthDay';
import { SelectOptions } from '../components/Select';
import { RECIPES } from '../data/recipes';
import { MEAL_LABEL, MEAL_TIMES, type DayKey, type Feeling, type MealTime, type RecipeId } from '../data/types';
import { MONTH_SHORT, TODAY, WEEKDAY_LETTERS, addDays, fromKey, longLabel, monthStart, shortLabel, toKey, weekOf } from '../lib/dates';
import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import { mealsOn } from '../state/plannerReducer';
import { RecommendationRow } from './RecommendationRow';
import { useMealDrag } from './useMealDrag';
import styles from './MonthGrid.module.css';

export interface DayMeal {
  day: DayKey;
  meal: MealTime;
}

const MEAL_OPTIONS = MEAL_TIMES.map((m) => ({
  value: m,
  label: MEAL_LABEL[m],
}));

interface MonthGridProps {
  selectedDays: DayKey[];
  openMeal: { day: DayKey; recipeId: RecipeId } | null;
  onOpenDay: (day: DayKey) => void;
  onOpenMeal: (day: DayKey, recipeId: RecipeId) => void;
  /** A past meal's LOG chip: open its food log in the side panel. */
  onLog: (day: DayKey, meal: MealTime, recipeId: RecipeId) => void;
  /** A recommended recipe tapped: open it in the side panel, without a date yet. */
  onOpenRecipe: (recipeId: RecipeId) => void;
  /** A recipe note's arrow: its page opens on its note. */
  onOpenNote: (recipeId: RecipeId) => void;
  /** All, tapped in the shelf's menu: the planning panel, without a date or recipe yet. */
  onPlan: () => void;
  /** A card was dragged to another day. */
  onMoved?: (from: DayKey, to: DayKey, recipeId: RecipeId) => void;
  /** The + on empty days: it starts a plan and opens the meal select on that day. Left out = no +. */
  onAdd?: (day: DayKey) => void;
  /** Days are being picked for the open panel: clicking a date opens the meal select beside it. */
  onPickMeal?: (day: DayKey, meal: MealTime) => void;
  /** Days are being picked, without a meal time (the AI agent's Rearrange my plans): clicking a date toggles it.
   *  The picked days come in as selectedDays. */
  onPickDay?: (day: DayKey) => void;
  /** With onPickDay: a meal is being moved, and its meal time is taken on these days. They and the days before today
   *  are faded and can't be picked. */
  blocked?: { meal: MealTime; days: DayKey[] };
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

/** The week the calendar counts from: today's. */
const FIRST_WEEK = toKey(weekOf(TODAY)[0]);
/** How many weeks a week is after it (negative: before). */
const weekIndex = (week: DayKey) => Math.round((fromKey(week).getTime() - fromKey(FIRST_WEEK).getTime()) / (7 * 86400000));
/** The week a month opens on: today's week for today's month, else the week with its 1st. */
const monthAnchor = (day: DayKey) => (monthStart(day) === monthStart(TODAY) ? FIRST_WEEK : toKey(weekOf(monthStart(day))[0]));

/** Figma web "month": month-day heading, calendar icon, weekday letters and the 5-week grid. */
export function MonthGrid({
  selectedDays,
  openMeal,
  onOpenDay,
  onOpenMeal,
  onLog,
  onOpenRecipe,
  onOpenNote,
  onPlan,
  onMoved,
  onAdd,
  mode = 'view',
  onPickMeal,
  onPickDay,
  blocked,
  picks = [],
  keepPanel,
  beside = false,
  onYearly,
}: MonthGridProps) {
  const edit = mode === 'edit';
  const { plans, selectedDay, toast } = usePlanner();
  // As on the phone: a day just planned stays selected, in Figma mode=succeed, while the message shows.
  const succeed: DayKey[] = (toast?.kind === 'ok' && toast.days) || [];
  // The month shown follows the selected day, as on the phone; the arrows step through the months
  const month = fromKey(selectedDay).getMonth();
  const showMonth = (n: number) => {
    const first = monthStart(selectedDay, n);
    dispatch({ type: 'showMonth', day: first === monthStart(TODAY) ? TODAY : first });
    goTo(monthAnchor(first));
  };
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
  // Printing: the page is shown at full width, so meals are the full cards (meal time + name) and only
  // the month on the page is laid out (the calendar scrolls without an end on screen).
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);
  const iconOnly = edit || (narrow && !printing);
  // The meal whose Log sheet is open (LOG on a past meal)

  // The date whose meal is being chosen (Figma L1 · Home(edit)-2).
  const [choosing, setChoosing] = useState<DayKey | null>(null);
  const [up, setUp] = useState(false);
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
  const { drag, startDrag } = useMealDrag(
    (from, plan, to) => {
      // Days that have passed can't get a new plan or a moved one
      if (to < TODAY) {
        dispatch({
          type: 'showToast',
          toast: {
            kind: 'fail',
            text: "Can't plan a day that has passed",
            durationMs: 2200,
          },
        });
        return;
      }
      const land = () => {
        setLanded(to);
        setTimeout(() => setLanded(null), 500);
      };
      if (!from) {
        const free = MEAL_TIMES.filter((m) => !mealsOn(plans, to).some((p) => p.meal === m));
        if (!free.length) {
          dispatch({
            type: 'showToast',
            toast: {
              kind: 'fail',
              text: `${shortLabel(to)} already has three meals`,
              durationMs: 2200,
            },
          });
          return;
        }
        dispatch({
          type: 'addPlans',
          entries: [
            {
              day: to,
              meal: free.includes(plan.meal) ? plan.meal : free[0],
              recipeId: plan.recipeId,
              servings: plan.servings,
              amounts: plan.amounts,
            },
          ],
        });
        land();
        return;
      }
      if (mealsOn(plans, to).some((p) => p.meal === plan.meal)) {
        // Same meal time already there: the two trade places
        if (from < TODAY) {
          dispatch({ type: 'showToast', toast: { kind: 'fail', text: "Can't plan a day that has passed", durationMs: 2200 } });
          return;
        }
        dispatch({ type: 'swapPlans', from, to, meal: plan.meal, recipeId: plan.recipeId });
        onMoved?.(from, to, plan.recipeId);
        land();
        return;
      }
      dispatch({
        type: 'movePlan',
        from,
        to,
        meal: plan.meal,
        recipeId: plan.recipeId,
      });
      onMoved?.(from, to, plan.recipeId);
      land();
    },
    (from, plan) =>
      dispatch({
        type: 'deletePlan',
        day: from,
        meal: plan.meal,
        recipeId: plan.recipeId,
      }),
  );
  const layout = iconOnly ? 'icon' : 'horizontal';

  /** A day's planned meals, with the ones being picked in their place. */
  const cellsOn = (day: DayKey) => {
    const planned = mealsOn(plans, day);
    return MEAL_TIMES.flatMap<{
      meal: MealTime;
      recipeId: RecipeId | null;
      done?: boolean;
      skipped?: boolean;
      feeling?: Feeling;
    }>((meal) => (picks.some((p) => p.day === day && p.meal === meal) ? { meal, recipeId: null } : planned.filter((m) => m.meal === meal)));
  };
  // Day: 6px top, 36px date and 12px under it, the meals 4px apart, 16px bottom, 1px line.
  // The calendar scrolls without an end, as in Notion: weeks are added before it reaches either edge, and
  // the month in the heading follows the weeks in view.
  const [range, setRange] = useState(() => {
    const at = weekIndex(monthAnchor(selectedDay));
    return { from: at - 12, to: at + 16 };
  });
  const weeks = Array.from({ length: range.to - range.from + 1 }, (_, i) => Array.from({ length: 7 }, (_, d) => addDays(fromKey(FIRST_WEEK), (range.from + i) * 7 + d)));
  const scrollRef = useRef<HTMLDivElement>(null);
  const weeksRef = useRef<HTMLDivElement>(null);
  // The week at the top and how far into it, so the view holds still when weeks are added or change height
  const topRef = useRef({ week: monthAnchor(selectedDay), offset: 0 });
  // Where the code last put the scroll: that scroll event isn't the user's, so the month stays
  const setTopRef = useRef(-1);
  const hold = useCallback(() => {
    const box = scrollRef.current;
    const week = weeksRef.current?.querySelector<HTMLElement>(`[data-week="${topRef.current.week}"]`);
    if (!box || !week) return;
    box.scrollTop = week.offsetTop + topRef.current.offset;
    setTopRef.current = box.scrollTop;
  }, []);
  const [scrollHeight, setScrollHeight] = useState<number>();
  const fit = useCallback(() => {
    const box = scrollRef.current;
    if (box) setScrollHeight(Math.max(320, window.innerHeight - box.getBoundingClientRect().top - window.scrollY));
  }, []);
  useLayoutEffect(() => {
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [fit, tight, beside]);
  useLayoutEffect(hold, [hold, range.from, scrollHeight]);
  useEffect(() => {
    const inner = weeksRef.current;
    if (!inner) return;
    const ro = new ResizeObserver(hold);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [hold]);
  const onScroll = () => {
    const box = scrollRef.current;
    const inner = weeksRef.current;
    if (!box || !inner || Math.abs(box.scrollTop - setTopRef.current) < 2) return;
    setTopRef.current = -1;
    const rows = Array.from(inner.children) as HTMLElement[];
    const rowAt = (y: number) => rows.filter((r) => r.offsetTop <= y + 1).pop() ?? rows[0];
    const top = rowAt(box.scrollTop);
    topRef.current = { week: top.dataset.week as DayKey, offset: box.scrollTop - top.offsetTop };
    // The month is the one of the second week or so: its Wednesday has most of that week's days
    const seen = monthStart(toKey(addDays(fromKey(rowAt(box.scrollTop + 240).dataset.week as DayKey), 3)));
    if (seen !== monthStart(selectedDay)) dispatch({ type: 'showMonth', day: seen === monthStart(TODAY) ? TODAY : seen });
    if (box.scrollTop < 600) setRange({ ...range, from: range.from - 8 });
    else if (box.scrollHeight - box.scrollTop - box.clientHeight < 600) setRange({ ...range, to: range.to + 8 });
  };
  /** Bring a week to the top (the arrows, and » for today's week). */
  const goTo = (week: DayKey, smooth = false) => {
    const at = weekIndex(week);
    topRef.current = { week, offset: 0 };
    const row = weeksRef.current?.querySelector<HTMLElement>(`[data-week="${week}"]`);
    if (row && smooth) scrollRef.current?.scrollTo({ top: row.offsetTop, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    else if (row && at - 4 > range.from && at + 8 < range.to) hold();
    else {
      // Outside the weeks drawn so far: draw around it, then the effect above scrolls there
      setRange({ from: at - 12, to: at + 16 });
      requestAnimationFrame(hold);
    }
  };
  // Figma card-cell: 32 tall (32 × 32 as shapes only); a logged past meal is the 80px complete card; a past meal not logged yet is the 77px log card.
  const needsLog = (day: DayKey, m: { done?: boolean; skipped?: boolean; recipeId: RecipeId | null }) => !iconOnly && day < TODAY && !!m.recipeId && !m.done && !m.skipped;
  const cellHeight = (day: DayKey, m: { done?: boolean; skipped?: boolean; recipeId: RecipeId | null }) => (needsLog(day, m) ? 77 : !iconOnly && day < TODAY && !m.skipped && m.done ? 80 : 32);
  // A day is at least as tall as one with three meals (the most a day holds), the + included.
  const threeMeals = 6 + 36 + 12 + 3 * 32 + 2 * 4 + 16 + (!edit && onAdd ? 32 + 4 : 0) + 1;
  // Each week is as tall as its own busiest day, and never shorter than that.
  const weekHeight = (week: Date[]) =>
    Math.max(
      threeMeals,
      ...week.map((d) => {
        const day = toKey(d);
        const cells = cellsOn(day);
        const n = cells.length;
        const inner = cells.reduce((sum, m) => sum + cellHeight(day, m), 0);
        // More under a day with plans: the + (the 32 × 32 square) 4px below the last plan, shown on hover.
        return 6 + 36 + 12 + (n ? inner + (n - 1) * 4 : 0) + 16 + (n > 0 && !edit && onAdd ? 32 + 4 : 0) + 1;
      }),
    );

  return (
    <section className={styles.month} data-keep-panel={keepPanel || undefined}>
      <div className={styles.monthRow}>
        <MonthDayEdit month={MONTH_SHORT[month]} heading="h1" onPrevious={() => showMonth(-1)} onNext={() => showMonth(1)} />
        <div className={styles.tools} data-print-hide>
          {/* Figma tool-container: Today (button- small, dark, upper case), always there on the web */}
          <Button
            variant="default"
            size="sm"
            className={styles.todayButton}
            onClick={() => {
              dispatch({ type: 'showMonth', day: TODAY });
              goTo(FIRST_WEEK, true);
            }}
          >
            Today
          </Button>
          {/* Figma print-monthly: print and monthly calendar, 4px apart */}
          <div className={styles.print}>
            <ButtonIcon icon="print" aria-label="Print" onClick={() => window.print()} />
            <ButtonIcon icon="monthlyCalendar" aria-label="Monthly calendar, show the year" onClick={onYearly} />
          </div>
        </div>
      </div>

      <RecommendationRow overlap={beside || tight} drag={drag} panelOpen={beside} onOpen={onOpenRecipe} onOpenNote={onOpenNote} onPlan={onPlan} onExpand={(open) => open && goTo(monthAnchor(TODAY), true)} />

      <div className={`${styles.grid} ${beside || tight ? styles.near : ''}`} ref={gridRef}>
        <div className={styles.weekdays} aria-hidden="true">
          {WEEKDAY_LETTERS.map((l, i) => (
            <span key={i} className="label-sm-medium">
              {l}
            </span>
          ))}
        </div>
      </div>
      <div className={`${styles.scroll} hide-scrollbar`} ref={scrollRef} style={{ height: scrollHeight }} onScroll={onScroll}>
        <div ref={weeksRef}>
          {(printing ? weeks.filter((week) => week.some((d) => monthStart(toKey(d)) === monthStart(selectedDay))) : weeks).map((week) => (
            <div className={styles.week} key={toKey(week[0])} data-week={toKey(week[0])} style={{ '--day-height': `${weekHeight(week)}px` } as CSSProperties}>
              {week.map((d) => {
                const day = toKey(d);
                const meals = cellsOn(day);
                const choose = choosing === day && !!onPickMeal;
                // Days outside the month in the heading are grey, and can be used like any other
                const outside = monthStart(day) !== monthStart(selectedDay);
                const over = drag?.overDay === day;
                const closed = !!blocked && (day < TODAY || blocked.days.includes(day));
                return (
                  <div className={styles.day} key={day} data-day={day} ref={choose ? choosingRef : undefined}>
                    {/* Figma day "container": the date, and while one of its cards is dragged the delete-button
                      (button- medium outline with no border, 44 × 32) at the right; let the card go on it to delete the plan */}
                    <div className={styles.head}>
                      <DateCell
                        className={landed === day ? styles.landed : closed ? styles.closed : undefined}
                        aria-disabled={closed || undefined}
                        date={d.getDate()}
                        today={day === TODAY}
                        selected={!edit && (selectedDays.includes(day) || succeed.includes(day) || choose)}
                        aria-pressed={selectedDays.includes(day) || choose || picks.some((p) => p.day === day)}
                        // A card dragged over the day shows it as mode=edit, state=action.
                        mode={over ? 'edit' : succeed.includes(day) ? 'succeed' : mode}
                        picked={over || (edit && (choose || selectedDays.includes(day) || picks.some((p) => p.day === day)))}
                        // Moving a meal: grey only means can't be picked
                        outside={outside && !blocked}
                        data-keep-panel={onPickMeal || onPickDay ? true : undefined}
                        aria-expanded={onPickMeal && choose}
                        aria-label={`${longLabel(day)}, ${meals.length} planned`}
                        onClick={(e) => {
                          if (closed) {
                            const text = day < TODAY ? "Can't plan a day that has passed" : `${MEAL_LABEL[blocked.meal]} is already on ${shortLabel(day)}`;
                            dispatch({ type: 'showToast', toast: { kind: 'fail', text, durationMs: 2200 } });
                            return;
                          }
                          if (onPickDay) return onPickDay(day);
                          if (!onPickMeal) return onOpenDay(day);
                          // Near the bottom of the calendar the meal select opens upwards
                          setUp((scrollRef.current?.getBoundingClientRect().bottom ?? Infinity) - e.currentTarget.getBoundingClientRect().top < 180);
                          setChoosing(choose ? null : day);
                        }}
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
                      <div className={`${styles.select} ${up ? styles.up : ''}`} data-keep-panel>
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
                      <div className={styles.meals}>
                        {meals.map((m) => {
                          if (!m.recipeId) return <MealCell key={m.meal} meal={m.meal} label={`${MEAL_LABEL[m.meal]}, picked`} layout="icon" />;
                          const { recipeId } = m;
                          const recipe = RECIPES[recipeId];
                          const dragged = drag?.from === day && drag.plan.meal === m.meal && drag.plan.recipeId === recipeId;
                          return (
                            <div
                              key={`${m.meal}|${recipeId}`}
                              className={`${styles.card} ${dragged ? styles.dragged : ''}`}
                              onPointerDown={startDrag(day, {
                                meal: m.meal,
                                recipeId,
                              })}
                              onDragStart={(e) => e.preventDefault()}
                            >
                              <MealCell
                                meal={m.meal}
                                label={recipe.name}
                                image={recipe.wide.image}
                                crop={recipe.wide.crop}
                                layout={layout}
                                // Past meals: not logged yet = the LOG / SKIP card, logged = the rated cell
                                review={needsLog(day, m) ? 'log' : day < TODAY && !m.skipped && m.done ? 'done' : undefined}
                                onLog={() => onLog(day, m.meal, recipeId)}
                                onSkip={(reason) =>
                                  dispatch({
                                    type: 'skipMeal',
                                    day,
                                    meal: m.meal,
                                    recipeId,
                                    reason,
                                  })
                                }
                                skipped={m.skipped}
                                feeling={m.feeling}
                                onReview={(feeling) =>
                                  dispatch({
                                    type: 'reviewMeal',
                                    day,
                                    meal: m.meal,
                                    recipeId: m.recipeId ?? undefined,
                                    feeling,
                                  })
                                }
                                onReset={() =>
                                  dispatch({
                                    type: 'resetReview',
                                    day,
                                    meal: m.meal,
                                    recipeId: m.recipeId ?? undefined,
                                  })
                                }
                                open={dragged || (openMeal?.day === day && openMeal.recipeId === recipeId)}
                                onClick={() => onOpenMeal(day, recipeId)}
                              />
                            </div>
                          );
                        })}
                      </div>
                    ) : null}
                    {/* The + shows on hover: under the date on an empty day, at the bottom of a day with plans
                      (a day with all three meals says so). */}
                    {!edit && onAdd && (
                      <div className={`${styles.add} ${meals.length > 0 ? styles.addBelow : ''}`}>
                        <ButtonSmallIcon
                          aria-label={`Plan a meal on ${longLabel(day)}`}
                          onClick={(e) => {
                            setUp((scrollRef.current?.getBoundingClientRect().bottom ?? Infinity) - (e.currentTarget.closest('[data-day]')?.getBoundingClientRect().top ?? 0) < 180);
                            if (meals.length >= 3) {
                              dispatch({
                                type: 'showToast',
                                toast: {
                                  kind: 'fail',
                                  text: `${shortLabel(day)} already has three meals`,
                                  durationMs: 2200,
                                },
                              });
                              return;
                            }
                            onAdd(day);
                            setChoosing(day);
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {drag &&
        createPortal(
          <div className={`${styles.ghost} ${drag.overDelete ? styles.ghostDelete : ''}`} style={{ left: drag.x, top: drag.y, width: drag.width }}>
            {drag.from && drag.overDay && !drag.overDelete && <Chip type="info" label={shortLabel(drag.overDay)} className={styles.tip} />}
            <MealCell meal={drag.plan.meal} label={RECIPES[drag.plan.recipeId].name} image={RECIPES[drag.plan.recipeId].wide.image} crop={RECIPES[drag.plan.recipeId].wide.crop} layout={layout} open />
          </div>,
          document.body,
        )}
    </section>
  );
}
