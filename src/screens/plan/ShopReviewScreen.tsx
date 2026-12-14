import { YouMayNeed } from '../../components/YouMayNeed';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { planNeeds } from '../../state/plannerReducer';

/**
 * "You may need" after Edit plans → Done (meals were added) or the recipe page's Done (its upcoming meals).
 * Add to plan puts the list on the grocery list and goes Home; Plan more goes to Edit plans to add more.
 */
export function ShopReviewScreen() {
  const state = usePlanner();
  const dispatch = usePlannerDispatch();
  const review = state.shopReview;
  if (!review) return null;
  const needs = planNeeds(state, review.entries, review.removed);

  return (
    <YouMayNeed
      rows={review.entries}
      needs={needs}
      onRemoveNeed={(name) => dispatch({ type: 'removeReviewNeed', name })}
      onOpenRecipe={(row) => dispatch({ type: 'openRecipe', recipeId: row.recipeId, returnTo: 'shop' })}
      onBack={() => dispatch({ type: 'shopBack' })}
      onClose={() => dispatch({ type: 'cancelShopReview' })}
      onPlanMore={() => dispatch({ type: 'shopPlanMore' })}
      onAdd={() => dispatch({ type: 'finishShopReview', addToBasket: true })}
      // After the recipe page the meals are already planned: only the shopping is left to add.
      addLabel={review.back.screen === 'recipe' ? 'Add to basket' : undefined}
    />
  );
}
