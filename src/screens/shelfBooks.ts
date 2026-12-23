import { lastCooked, mealIdeas } from '../data/history';
import { RECOMMENDED, type ShelfRecipe } from '../web/webRecipes';
import type { PlannerState } from '../state/plannerReducer';

/** Every list's recipes in one row, in order, each knowing its list (as on the web home). The lists are
 *  Meal Ideas' (Go-to, Enjoyed, Back-on-it, as on For you) from what was cooked. */
export function shelfBooks(state: PlannerState) {
  const ideas = mealIdeas(state, 4);
  const last = lastCooked(state);
  const lists = [ideas.goTo, ideas.enjoyed, ideas.backOnIt];
  // The spines' colours and leans run along the shelf in Figma's order, whatever meals stand on them.
  const looks = RECOMMENDED.flatMap((r) => r.recipes);
  return lists
    .flatMap((ids, list) => ids.map((recipeId) => ({ recipeId, list })))
    .map(({ recipeId, list }, i): { plan: ShelfRecipe; list: number } => {
      const look = looks[i];
      const been = last.get(recipeId);
      return { plan: { ...look, recipeId, meal: been?.meal ?? look.meal, last: been?.day ?? look.last }, list };
    });
}
