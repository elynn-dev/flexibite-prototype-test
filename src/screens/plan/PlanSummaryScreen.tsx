import { YouMayNeed } from '../../components/YouMayNeed';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { draftNeeds, draftRows } from '../../state/plannerReducer';

/**
 * Create a plan, step 3 (Figma "You may need"): the days and what to buy. Add to plan adds the meals and the
 * shopping, then goes back to Edit plans; Plan more adds the meals only (Edit plans → Done asks about the
 * shopping for everything at once).
 */
export function PlanSummaryScreen() {
  const state = usePlanner();
  const dispatch = usePlannerDispatch();
  const { draft } = state;
  const recipeId = draft.recipeId ?? 'avocado-toast';
  const rows = draftRows(draft).map((r) => ({ ...r, recipeId }));
  const needs = rows.length ? draftNeeds(state) : [];
  const toRecipe = () => dispatch({ type: 'openRecipe', recipeId, returnTo: 'build', mode: 'plan' });

  return (
    <YouMayNeed
      rows={rows}
      needs={needs}
      onRemoveNeed={(name) => dispatch({ type: 'updateDraft', draft: { removedNeeds: [...draft.removedNeeds, name] } })}
      onOpenRecipe={toRecipe}
      onBack={toRecipe}
      onClose={() => dispatch({ type: 'navigate', screen: 'home' })}
      onPlanMore={() => dispatch({ type: 'commitDraft', planMore: true })}
      onAdd={() => dispatch({ type: 'commitDraft' })}
      addDisabled={!rows.length}
    />
  );
}
