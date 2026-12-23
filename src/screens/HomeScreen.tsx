import { Link } from '../components/Link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Calendar } from '../components/Calendar';
import { CartButton } from '../components/GroceryBasket';
import { Icon } from '../components/Icon';
import { MealCard, MealTile } from '../components/MealCard';
import { MealCardMenu } from '../components/MealCardMenu';
import { MealTimeLabel } from '../components/MealTime';
import { Toast } from '../components/Toast';
import { NotificationPanel } from '../overlays/NotificationPanel';
import { PageHeader } from '../components/PageHeader';
import { Recommendations } from '../components/Recommendations';
import { MainTabBar } from '../components/TabBar';
import { ToastMessage } from '../components/ToastMessage';
import { RECIPES, hasRecipePage } from '../data/recipes';
import type { DayKey, PlannedMeal } from '../data/types';
import { TODAY, addDays, chipLabel, fromKey, ordinalDay, toKey, weekOf, weeklyHeader } from '../lib/dates';
import { useSwipe } from '../lib/useSwipe';
import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import { mealsOn } from '../state/plannerReducer';
import avatar from '../assets/profile/avatar-female-02.png';
import { useMealDrag } from '../web/useMealDrag';
import { LogSheet } from '../overlays/LogSheet';
import { HomeRecipeList, RecipeDragGhost } from './HomeRecipeList';
import styles from './HomeScreen.module.css';

/** Home (Figma drag-0, drag-7 … drag-9): calendar, the selected day's meals, and the bottom dock. */
export function HomeScreen() {
  const state = usePlanner();
  const dispatch = usePlannerDispatch();
  const meals = mealsOn(state.plans, state.selectedDay);
  /** The meal whose Log sheet is open. */
  const [logging, setLogging] = useState<PlannedMeal | null>(null);
  const [notifying, setNotifying] = useState(false);

  const dismissToast = useCallback(() => dispatch({ type: 'clearToast' }), [dispatch]);
  const openAssistant = () => dispatch({ type: 'setOverlay', overlay: 'assistant' });
  const openIdeas = () => dispatch({ type: 'chooseMeal', from: 'home' });

  const openRecipe = (p: PlannedMeal) =>
    hasRecipePage(p.recipeId) ? () => dispatch({ type: 'openRecipe', recipeId: p.recipeId, returnTo: 'home', slot: { day: state.selectedDay, meal: p.meal } }) : undefined;

  const deletePlan = (day: DayKey, p: PlannedMeal) => () =>
    dispatch({ type: 'deletePlan', day, meal: p.meal, recipeId: p.recipeId });

  /** Edit plans for a day (from a card's ⋮ menu or the recommendations row). */
  const editPlans = (day?: DayKey) => () => {
    if (day) dispatch({ type: 'selectDay', day });
    dispatch({ type: 'navigate', screen: 'edit' });
  };

  // A recipe dragged from the shelf onto a day opens Edit on that day with the meal in it; Save or Check what you need commits it.
  const { drag, startDrag } = useMealDrag((_, plan, day) => {
    // Days that have passed can't get a new plan
    if (day < TODAY) {
      dispatch({ type: 'showToast', toast: { kind: 'fail', text: "Can't plan a day that has passed", durationMs: 2200 } });
      return;
    }
    dispatch({ type: 'selectDay', day });
    dispatch({ type: 'navigate', screen: 'edit' });
    dispatch({ type: 'addPlans', entries: [{ day, meal: plan.meal, recipeId: plan.recipeId }] });
  });

  // Swipe (or drag, or the arrow keys) to the next / previous day; a week at a time in the weekly view.
  // The day area slides in from the side it came from.
  const slide = useRef<1 | -1 | 0>(0);
  const shiftBy = (dir: 1 | -1, days: number) => {
    slide.current = dir;
    dispatch({ type: 'selectDay', day: toKey(addDays(fromKey(state.selectedDay), dir * days)) });
  };
  const shiftDay = (dir: 1 | -1) => shiftBy(dir, state.weeklyView ? 7 : 1);
  const daySwipe = useSwipe(shiftDay, !drag);
  const keyShift = useRef(shiftDay);
  useEffect(() => {
    keyShift.current = shiftDay;
  });
  const onHome = state.screen === 'home' && !state.overlay;
  useEffect(() => {
    if (!onHome) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (t?.closest('input, textarea, select, [contenteditable]') || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === 'ArrowRight') keyShift.current(1);
      else if (e.key === 'ArrowLeft') keyShift.current(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onHome]);
  const slideClass = slide.current === 1 ? styles.fromRight : slide.current === -1 ? styles.fromLeft : undefined;

  // Next up: on today, when nothing is left to cook today, the next planned meal (× hides it until that changes).
  const todayLeft = mealsOn(state.plans, TODAY).some((p) => !p.done && !p.skipped);
  const nextDay = Object.keys(state.plans)
    .filter((d) => d > TODAY && state.plans[d].length > 0)
    .sort()[0];
  const nextMeal = nextDay ? mealsOn(state.plans, nextDay)[0] : undefined;
  const nextKey = nextDay && nextMeal ? `${nextDay}|${nextMeal.meal}` : '';
  const tomorrow = toKey(addDays(fromKey(TODAY), 1));
  // How was your meal?: the latest day in the past week with a meal not rated yet (older ones count as
  // slips, not reviews). It comes before Next up: look back first, then ahead. × hides it for that day.
  const weekAgo = toKey(addDays(fromKey(TODAY), -7));
  const reviewDay = Object.keys(state.plans)
    .filter((d) => d < TODAY && d >= weekAgo && state.plans[d].some((p) => !p.done && !p.skipped))
    .sort()
    .pop();
  const showReview =
    !state.toast && !state.weeklyView && state.selectedDay === TODAY && !!reviewDay && state.reviewDismissed !== reviewDay;
  const showNextUp =
    !showReview &&
    !state.toast && !state.weeklyView && state.selectedDay === TODAY && !todayLeft && !!nextMeal && state.nextUpDismissed !== nextKey;

  /** Tapping an empty day starts a new plan for it. */
  const selectDay = (day: DayKey) => {
    slide.current = 0;
    dispatch({ type: 'selectDay', day });
    // Picking a date closes the month view.
    if (state.calendarExpanded) dispatch({ type: 'toggleCalendarExpanded' });
    if (!mealsOn(state.plans, day).length) dispatch({ type: 'startDraft', day });
  };

  return (
    <section className={styles.screen} aria-label="Home">
      <div className={styles.scroll}>
        <PageHeader
          name={state.profile.name.split(/[.\s]/)[0]}
          photo={avatar}
          onProfile={() => dispatch({ type: 'navigate', screen: 'profile' })}
          onNotifications={() => setNotifying(true)}
          bellHidden={notifying}
        />

        <div className={styles.pad}>
          <Calendar
            selectedDay={state.selectedDay}
            showSelection={state.userSelectedDay}
            expanded={state.calendarExpanded}
            weeklyView={state.weeklyView}
            mealsOn={(day) => mealsOn(state.plans, day)}
            succeedDays={state.toast?.days}
            onSelectDay={selectDay}
            onToggleExpanded={() => dispatch({ type: 'toggleCalendarExpanded' })}
            onToggleWeeklyView={() => dispatch({ type: 'toggleWeeklyView' })}
            onShowMonth={(day) => {
              slide.current = 0;
              dispatch({ type: 'showMonth', day });
            }}
            onSwipeWeek={(dir) => shiftBy(dir, 7)}
            toast={
              state.toast ? (
                <ToastMessage bare toast={state.toast} onDismiss={dismissToast} onUndo={() => dispatch({ type: state.lastDeleted || state.lastSkipped ? 'undoDelete' : 'undoPlanChange' })} />
              ) : showReview && reviewDay ? (
                <Toast
                  variant="inline-alert"
                  lead={ordinalDay(reviewDay)}
                  text="How was your meal?"
                  onOpen={() => {
                    slide.current = -1;
                    dispatch({ type: 'selectDay', day: reviewDay });
                  }}
                  onDismiss={() => dispatch({ type: 'dismissReviewPrompt', day: reviewDay })}
                />
              ) : showNextUp && nextDay && nextMeal ? (
                <Toast
                  variant="inline-alert"
                  text={`${nextDay === tomorrow ? 'Tomorrow' : chipLabel(nextDay)} · ${nextMeal.meal}`}
                  onOpen={() => {
                    slide.current = nextDay > state.selectedDay ? 1 : -1;
                    dispatch({ type: 'selectDay', day: nextDay });
                  }}
                  onDismiss={() => dispatch({ type: 'dismissNextUp', key: nextKey })}
                />
              ) : undefined
            }
            dragOverDay={drag?.overDay}
            recipeList={
              // The shelf shows while the day has no plan, and after a month change until a day is picked
              // (the month's 1st is selected then, but not by the user).
              !state.weeklyView && (meals.length === 0 || (!state.userSelectedDay && state.selectedDay !== TODAY)) ? (
                <HomeRecipeList
                  size="sm"
                  state={state.calendarExpanded ? 'open' : 'close'}
                  drag={drag}
                  startDrag={startDrag}
                  onOpen={(recipeId) => hasRecipePage(recipeId) && dispatch({ type: 'planRecipe', recipeId, from: 'home' })}
                  onSeeMore={openIdeas}
                />
              ) : undefined
            }
          />
        </div>

        <div className={styles.plans} {...daySwipe}>
          <div key={state.selectedDay} className={slideClass}>
            {state.weeklyView ? (
              <WeeklyColumns
                selectedDay={state.selectedDay}
                plans={state.plans}
                onOpen={openRecipe}
                onDelete={deletePlan}
                onEdit={(day) => editPlans(day)}
              />
            ) : meals.length === 0 ? (
              <EmptyDay onCreatePlan={openAssistant} />
            ) : (
              <div className={styles.daily}>
                {meals.map((p) => (
                  <div className={styles.mealGroup} key={`${p.meal}|${p.recipeId}`}>
                    <MealTimeLabel meal={p.meal} size="sm" />
                    <MealCardMenu onEdit={editPlans(state.selectedDay)} onDelete={deletePlan(state.selectedDay, p)}>
                      <MealCard
                        name={RECIPES[p.recipeId].name}
                        image={RECIPES[p.recipeId].thumb}
                        complete={p.done}
                        // Figma type=log: today's and past meals carry a LOG chip that opens the Log sheet.
                        onLog={state.selectedDay <= TODAY ? () => setLogging(p) : undefined}
                        onSkip={state.selectedDay <= TODAY ? (reason) => dispatch({ type: 'skipMeal', day: state.selectedDay, meal: p.meal, recipeId: p.recipeId, reason }) : undefined}
                        skipped={p.skipped}
                        feeling={p.feeling}
                        progress={p.done ? '+1 Join-in progress' : undefined}
                        onClick={openRecipe(p)}
                      />
                    </MealCardMenu>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.dock}>
        {/* The + button only appears on days that already have meals. */}
        <div className={meals.length ? undefined : styles.hidden}>
          <Recommendations onAddWithSuggestions={openAssistant} onEditPlans={editPlans()} onMoreIdeas={openIdeas} />
        </div>
        <div className={styles.grocery}>
          <CartButton />
        </div>
        <MainTabBar active="home" />
      </div>
      <RecipeDragGhost drag={drag} />
      {notifying && <NotificationPanel onClose={() => setNotifying(false)} />}
      {logging && (
        <LogSheet
          name={RECIPES[logging.recipeId].name}
          recipeId={logging.recipeId}
          meal={logging.meal}
          day={state.selectedDay}
          initial={logging.done && logging.feeling ? { feeling: logging.feeling, note: logging.note, photo: logging.photo, shared: logging.shared } : undefined}
          onClose={() => setLogging(null)}
          onGoToLog={() => dispatch({ type: 'openProfileTab', tab: 'log' })}
          onSave={(v) =>
            dispatch({ type: 'reviewMeal', day: state.selectedDay, meal: logging.meal, recipeId: logging.recipeId, ...v })
          }
          onShare={(v) =>
            dispatch({
              type: 'addPost',
              post: { id: String(Date.now()), recipeId: logging.recipeId, meal: logging.meal, day: state.selectedDay, feeling: v.feeling, note: v.note, photo: v.photo, at: Date.now() },
            })
          }
        />
      )}
    </section>
  );
}

function EmptyDay({ onCreatePlan }: { onCreatePlan: () => void }) {
  return (
    <div className={styles.empty}>
      {/* Figma "make-a-plan-link": link- medium, outline-all, with the Heading/H7 label */}
      <Link variant="outline-all" size="md" className={styles.createPlan} onClick={onCreatePlan}>
        <Icon name="magicAdd" size={20} />
        <span>Create a plan</span>
      </Link>
    </div>
  );
}

interface WeeklyColumnsProps {
  selectedDay: DayKey;
  plans: Record<DayKey, PlannedMeal[]>;
  onOpen: (p: PlannedMeal) => (() => void) | undefined;
  onDelete: (day: DayKey, p: PlannedMeal) => () => void;
  onEdit: (day: DayKey) => () => void;
}

/** Weekly view: one column per day of the selected week, with tall meal tiles. */
function WeeklyColumns({ selectedDay, plans, onOpen, onDelete, onEdit }: WeeklyColumnsProps) {
  const week = weekOf(selectedDay);
  return (
    <div className={`${styles.weekRow} hide-scrollbar`}>
      {week.map((d) => {
        const day = toKey(d);
        return (
          <div className={styles.weekDay} key={day}>
            <div className={`${styles.weekHeader} label-sm-regular`}>{weeklyHeader(day)}</div>
            {mealsOn(plans, day).map((p) => (
              <div className={styles.weekMeal} key={`${p.meal}|${p.recipeId}`}>
                <MealTimeLabel meal={p.meal} size="sm" />
                <MealCardMenu vertical onEdit={onEdit(day)} onDelete={onDelete(day, p)}>
                  <MealTile label={RECIPES[p.recipeId].name} image={RECIPES[p.recipeId].image} onClick={onOpen(p)} />
                </MealCardMenu>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
