import { useCallback, useState } from 'react';
import { Button } from '../../components/Button';
import { OverlayHeader } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { MealTimeLabel } from '../../components/MealTime';
import { ToastMessage } from '../../components/ToastMessage';
import { RECIPES } from '../../data/recipes';
import type { DayKey, MealTime, RecipeId } from '../../data/types';
import { chipLabel, longLabel } from '../../lib/dates';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { daysWithRecipe, draftTypes } from '../../state/plannerReducer';
import { RecipeBody } from './RecipeBody';
import styles from './RecipeScreen.module.css';

/** Recipe page (Figma drag-0-1). */
export function RecipeScreen({ recipeId }: { recipeId: RecipeId }) {
  const { plans, servings: savedServings, toast, recipeMode, draft } = usePlanner();
  const dispatch = usePlannerDispatch();
  const dismissToast = useCallback(() => dispatch({ type: 'clearToast' }), [dispatch]);
  const recipe = RECIPES[recipeId];
  // In the Create-a-plan flow the chips show the plan being made, and the button says Save.
  const planMode = recipeMode === 'plan';

  const [servings, setServings] = useState(savedServings[recipeId] ?? 1);
  const [note, setNote] = useState('');
  // "Done" stays disabled until something on the page changes.
  const [dirty, setDirty] = useState(false);

  const chips: { day: DayKey; meal: MealTime }[] = planMode
    ? [...draft.dates].sort().map((day) => ({ day, meal: draftTypes(draft, day)[0] }))
    : daysWithRecipe(plans, recipeId).map((day) => ({ day, meal: plans[day].find((p) => p.recipeId === recipeId)!.meal }));

  const removeChip = (day: DayKey) => {
    if (planMode) {
      dispatch({ type: 'updateDraft', draft: { dates: draft.dates.filter((d) => d !== day) } });
      return;
    }
    dispatch({ type: 'removeRecipeFromDay', day, recipeId });
    setDirty(true);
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
            onClick={() => dispatch({ type: 'navigate', screen: planMode ? 'choose' : 'edit' })}
          >
            <Icon name="calendar" size={20} />
          </Button>
          <div className={`${styles.dateChips} hide-scrollbar`}>
            {chips.map(({ day, meal }) => (
              <div className={styles.dateChip} key={day}>
                <MealTimeLabel meal={meal} text={chipLabel(day)} className={styles.chipLabel} />
                <button type="button" aria-label={`Remove ${longLabel(day)}`} onClick={() => removeChip(day)}>
                  <Icon name="closeSm" size={20} />
                </button>
              </div>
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
          disabled={!planMode && !dirty}
          onClick={() => dispatch({ type: 'saveRecipe', recipeId, servings })}
        >
          {planMode ? 'Save' : 'Done'}
        </Button>
      </div>
    </section>
  );
}
