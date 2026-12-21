import { lastCooked, mealIdeas } from '../data/history';
import { RECOMMENDED, type ShelfRecipe } from '../web/webRecipes';
import type { PlannerState } from '../state/plannerReducer';

/** Every list's recipes in one row, in order, each knowing its list (as on the web home). The lists are
 *  Meal Ideas' (Enjoyed, Back-on-it, Go-to) from what was cooked; each Figma slot keeps its colour and lean. */
export function shelfBooks(state: PlannerState) {
  const ideas = mealIdeas(state, 4);
  const last = lastCooked(state);
  const lists = [ideas.enjoyed, ideas.backOnIt, ideas.goTo];
  return RECOMMENDED.flatMap(({ recipes: slots }, list) =>
    lists[list].map((recipeId, i): { plan: ShelfRecipe; list: number } => {
      const been = last.get(recipeId);
      return { plan: { ...slots[i], recipeId, meal: been?.meal ?? slots[i].meal, last: been?.day ?? slots[i].last }, list };
    }),
  );
}
