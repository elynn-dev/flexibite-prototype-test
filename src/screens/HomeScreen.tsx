import { Link } from '../components/Link';
import { useCallback } from 'react';
import { Calendar } from '../components/Calendar';
import { CartButton } from '../components/GroceryBasket';
import { Icon } from '../components/Icon';
import { MealCard, MealTile } from '../components/MealCard';
import { MealCardMenu } from '../components/MealCardMenu';
import { MealTimeLabel } from '../components/MealTime';
import { PageHeader } from '../components/PageHeader';
import { Recommendations } from '../components/Recommendations';
import { MainTabBar } from '../components/TabBar';
import { ToastMessage } from '../components/ToastMessage';
import { RECIPES, hasRecipePage } from '../data/recipes';
import type { DayKey, PlannedMeal } from '../data/types';
import { TODAY, toKey, weekOf, weeklyHeader } from '../lib/dates';
import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import { mealsOn } from '../state/plannerReducer';
import { useMealDrag } from '../web/useMealDrag';
import { HomeRecipeList, RecipeDragGhost } from './HomeRecipeList';
import styles from './HomeScreen.module.css';

/** Home (Figma drag-0, drag-7 … drag-9): calendar, the selected day's meals, and the bottom dock. */
export function HomeScreen() {
  const state = usePlanner();
  const dispatch = usePlannerDispatch();
  const meals = mealsOn(state.plans, state.selectedDay);

  const dismissToast = useCallback(() => dispatch({ type: 'clearToast' }), [dispatch]);
  const openAssistant = () => dispatch({ type: 'setOverlay', overlay: 'assistant' });
  const openIdeas = () => dispatch({ type: 'navigate', screen: 'ideas' });

  const openRecipe = (p: PlannedMeal) =>
    hasRecipePage(p.recipeId) ? () => dispatch({ type: 'openRecipe', recipeId: p.recipeId, returnTo: 'home' }) : undefined;

  const deletePlan = (day: DayKey, p: PlannedMeal) => () => dispatch({ type: 'deletePlan', day, meal: p.meal, recipeId: p.recipeId });

  /** Edit plans for a day (from a card's ⋮ menu or the recommendations row). */
  const editPlans = (day?: DayKey) => () => {
    if (day) dispatch({ type: 'selectDay', day });
    dispatch({ type: 'navigate', screen: 'edit' });
  };

  // A recipe dragged from the shelf onto a day is planned there (as on the web), and that day shows.
  const { drag, startDrag } = useMealDrag((_, plan, day) => {
    dispatch({ type: 'addPlans', entries: [{ day, meal: plan.meal, recipeId: plan.recipeId }] });
    dispatch({ type: 'selectDay', day });
    if (state.calendarExpanded) dispatch({ type: 'toggleCalendarExpanded' });
    dispatch({ type: 'showToast', toast: { kind: 'ok', text: 'Plans added!', durationMs: 2200, days: [day] } });
  });

  /** Tapping an empty day starts a new plan for it. */
  const selectDay = (day: DayKey) => {
    dispatch({ type: 'selectDay', day });
    // Picking a date closes the month view.
    if (state.calendarExpanded) dispatch({ type: 'toggleCalendarExpanded' });
    if (!mealsOn(state.plans, day).length) dispatch({ type: 'startDraft', day });
  };

  return (
    <section className={styles.screen} aria-label="Home">
      <div className={styles.scroll}>
        <PageHeader onProfile={() => dispatch({ type: 'navigate', screen: 'profile' })} />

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
            onShowMonth={(day) => dispatch({ type: 'showMonth', day })}
            dragOverDay={drag?.overDay}
            recipeList={
              !state.weeklyView && meals.length === 0 ? (
                <HomeRecipeList
                  size="sm"
                  state={state.calendarExpanded ? 'open' : 'close'}
                  drag={drag}
                  startDrag={startDrag}
                  onOpen={(recipeId) => hasRecipePage(recipeId) && dispatch({ type: 'openRecipe', recipeId, returnTo: 'home' })}
                  onSeeMore={openIdeas}
                />
              ) : undefined
            }
          />
          <ToastMessage toast={state.toast} onDismiss={dismissToast} onUndo={() => dispatch({ type: 'undoDelete' })} />
        </div>

        <div className={styles.plans}>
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
                      review={!p.done && state.selectedDay < TODAY}
                      onReview={(feeling) => dispatch({ type: 'reviewMeal', day: state.selectedDay, meal: p.meal, recipeId: p.recipeId, feeling })}
                      feeling={p.feeling}
                      onReset={() => dispatch({ type: 'resetReview', day: state.selectedDay, meal: p.meal, recipeId: p.recipeId })}
                      onClick={openRecipe(p)}
                    />
                  </MealCardMenu>
                </div>
              ))}
            </div>
          )}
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
