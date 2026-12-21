import { mealServings } from '../../data/pantryUse';
import type { DayKey, MealTime, PlannedMeal, RecipeId } from '../../data/types';
import { TODAY } from '../../lib/dates';
import { daysWithRecipe } from '../../state/plannerReducer';

/** One date on the recipe page: its own servings and edited ingredient amounts (one serving's worth, by ingredient id). */
export interface RecipeRow {
  id: string;
  day: DayKey;
  meal: MealTime;
  servings: number;
  amounts: Record<string, number>;
  /** Cooked already: not part of "You may need". */
  done?: boolean;
  /** Where it was before the edits here; none = added on this page. */
  from?: { day: DayKey; meal: MealTime };
}

/**
 * The dates a recipe opens with: the meal it was opened from, then what's still coming (from today on, not cooked yet).
 * Shared by the phone's recipe page and the web's recipe panel.
 */
export function openingRows(
  plans: Record<DayKey, PlannedMeal[]>,
  recipeId: RecipeId,
  slot: { day: DayKey; meal: MealTime } | null | undefined,
  savedServings: Record<string, number>,
): RecipeRow[] {
  const opened = slot && (plans[slot.day] ?? []).some((p) => p.recipeId === recipeId && p.meal === slot.meal) ? slot : null;
  const rowOf = (day: DayKey, meal: MealTime): RecipeRow => {
    const p = plans[day].find((x) => x.recipeId === recipeId && x.meal === meal)!;
    return { id: `${day}|${meal}`, day, meal, servings: mealServings(savedServings, p), amounts: p.amounts ?? {}, done: p.done, from: { day, meal } };
  };
  return [
    ...(opened ? [rowOf(opened.day, opened.meal)] : []),
    ...daysWithRecipe(plans, recipeId).flatMap((day) =>
      plans[day]
        .filter((p) => p.recipeId === recipeId && !p.done && day >= TODAY && !(day === opened?.day && p.meal === opened.meal))
        .map((p) => rowOf(day, p.meal)),
    ),
  ];
}
