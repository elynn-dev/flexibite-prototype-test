import { useCallback, useState } from 'react';
import { Button } from '../../components/Button';
import { OverlayHeader } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { SelectedDate } from '../../components/SelectedDate';
import { ToastMessage } from '../../components/ToastMessage';
import { RECIPES } from '../../data/recipes';
import type { DayKey, MealTime, RecipeId } from '../../data/types';
import { TODAY } from '../../lib/dates';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { daysWithRecipe, draftTypes } from '../../state/plannerReducer';
import { RecipeBody } from './RecipeBody';
import styles from './RecipeScreen.module.css';

/** Recipe page (Figma drag-0-1). */
export function RecipeScreen({ recipeId }: { recipeId: RecipeId }) {
  const { plans, servings: savedServings, toast, recipeMode, recipeReturnTo, draft, editBase } = usePlanner();
  const dispatch = usePlannerDispatch();
  const dismissToast = useCallback(() => dispatch({ type: 'clearToast' }), [dispatch]);
  const recipe = RECIPES[recipeId];
  // In the Create-a-plan flow the chips show the plan being made, and the button says Save.
  const planMode = recipeMode === 'plan';

  const [servings, setServings] = useState(savedServings[recipeId] ?? 1);
  const [note, setNote] = useState('');
  // Something on the page changed: Done saves it.
  const [dirty, setDirty] = useState(false);

  const chips: { day: DayKey; meal: MealTime }[] = planMode
    ? [...draft.dates].sort().map((day) => ({ day, meal: draftTypes(draft, day)[0] }))
    : // Only what's still coming: from today on and not cooked yet (past meals are history, not plans to edit).
      daysWithRecipe(plans, recipeId).flatMap((day) => {
        const plan = plans[day].find((p) => p.recipeId === recipeId && !p.done);
        return day >= TODAY && plan ? [{ day, meal: plan.meal }] : [];
      });

  // New = being planned now: the Create-a-plan dates, or (opened from Edit plans) a meal that wasn't on the
  // plan when Edit plans opened. Everything else was already planned.
  const fromEdit = recipeReturnTo === 'edit' && !!editBase;
  const isNew = (day: DayKey, meal: MealTime) =>
    planMode || (fromEdit && !(editBase?.[day] ?? []).some((p) => p.recipeId === recipeId && p.meal === meal));

  const removeChip = (day: DayKey) => {
    if (planMode) {
      dispatch({ type: 'updateDraft', draft: { dates: draft.dates.filter((d) => d !== day) } });
      return;
    }
    dispatch({ type: 'removeRecipeFromDay', day, recipeId });
    setDirty(true);
  };

  // Done: save any change, then "You may need" for this recipe's upcoming meals (from the You-may-need page
  // itself, or with nothing coming up, it just goes back).
  const done = () => {
    if (planMode) {
      dispatch({ type: 'saveRecipe', recipeId, servings });
      return;
    }
    if (dirty) dispatch({ type: 'saveRecipe', recipeId, servings });
    else dispatch({ type: 'closeRecipe' });
    // Back to the page it came from when that page already handles shopping: You may need, or Edit plans
    // (its "See what to buy" lists only the meals added there).
    if (recipeReturnTo === 'shop' || recipeReturnTo === 'edit') return;
    const entries = chips.flatMap(({ day }) => {
      const plan = plans[day].find((p) => p.recipeId === recipeId && !p.done);
      return plan ? [{ ...plan, day }] : [];
    });
    if (!entries.length) return;
    dispatch({
      type: 'reviewNeeds',
      entries,
      days: dirty ? entries.map((e) => e.day) : [],
      text: dirty ? 'Changes saved!' : undefined,
      back: { screen: 'recipe', recipeId, returnTo: recipeReturnTo },
    });
  };

  const showNotBuilt = (what: string) => () =>
    dispatch({ type: 'showToast', toast: { kind: 'hint', text: `${what} isn't built yet`, durationMs: 2200 } });

  return (
    <section className={styles.screen} aria-label="Recipe">
      {/* Figma overlay-header: back on the left, close on the right */}
      <OverlayHeader
        onBack={() => dispatch(planMode ? { type: 'navigate', screen: 'build' } : { type: 'closeRecipe' })}
        onClose={() => dispatch(planMode ? { type: 'navigate', screen: 'home' } : { type: 'closeRecipe' })}
      />

      <div className={styles.main}>
        <div className={styles.selectedDates}>
          <Button
            variant="default"
            className={styles.dateButton}
            aria-label="Edit dates"
            onClick={() => dispatch({ type: 'navigate', screen: 'edit' })}
          >
            <Icon name="calendar" size={20} />
          </Button>
          <div className={`${styles.dateChips} hide-scrollbar`}>
            {/* The dates being planned now come first, then the ones already planned (each by date). */}
            {[...chips.filter((c) => isNew(c.day, c.meal)), ...chips.filter((c) => !isNew(c.day, c.meal))].map(({ day, meal }) => (
              <SelectedDate key={day} day={day} meal={meal} state={isNew(day, meal) ? 'new' : 'planned'} onRemove={() => removeChip(day)} />
            ))}
          </div>
        </div>

        {toast && (
          <div className={styles.toast}>
            <ToastMessage toast={toast} onDismiss={dismissToast} />
          </div>
        )}

        <RecipeBody
          recipe={recipe}
          servings={servings}
          onServings={(n) => {
            if (n !== servings) setDirty(true);
            setServings(n);
          }}
          note={note}
          onNote={(v) => {
            setNote(v);
            setDirty(true);
          }}
          onAddIngredient={showNotBuilt('Adding ingredients')}
        />
      </div>

      <div className={styles.footer}>
        <Button
          variant="default"
          size="lg"
          onClick={done}
        >
          {planMode ? 'Save' : 'Done'}
        </Button>
      </div>
    </section>
  );
}
