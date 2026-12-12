import type { DayKey, Feeling, RecipeId } from './types';
import type { PlannerState } from '../state/plannerReducer';
import { RECIPES } from './recipes';
import { isOut, pantryStock } from './pantryUse';
import { TODAY, addDays, fromKey, toKey } from '../lib/dates';

/** One eaten meal and how it went. */
export interface Eaten {
  day: DayKey;
  recipeId: RecipeId;
  feeling: Feeling;
}

/** Meals eaten before the plan starts (March), so Meal Ideas has a history to learn from. */
export const PAST_MEALS: Eaten[] = [
  { day: '2026-03-02', recipeId: 'cucumber-sandwich', feeling: 'love' },
  { day: '2026-03-04', recipeId: 'avocado-toast', feeling: 'good' },
  { day: '2026-03-06', recipeId: 'tomato-soup', feeling: 'disliked' },
  { day: '2026-03-09', recipeId: 'baked-chicken-salad', feeling: 'good' },
  { day: '2026-03-11', recipeId: 'avocado-toast', feeling: 'love' },
  { day: '2026-03-13', recipeId: 'shakshuka', feeling: 'good' },
  { day: '2026-03-16', recipeId: 'granola-yogurt-bowl', feeling: 'love' },
  { day: '2026-03-18', recipeId: 'avocado-toast', feeling: 'good' },
  { day: '2026-03-20', recipeId: 'baked-chicken-salad', feeling: 'good' },
  { day: '2026-03-23', recipeId: 'pesto-pasta', feeling: 'okay' },
  { day: '2026-03-25', recipeId: 'avocado-toast', feeling: 'good' },
  { day: '2026-03-27', recipeId: 'baked-chicken-salad', feeling: 'love' },
];

/** Everything eaten so far: the past meals plus the calendar's completed meals (unrated ones count as enjoyed, Good, as before). */
export function mealHistory(state: PlannerState): Eaten[] {
  const fromPlans = Object.entries(state.plans).flatMap(([day, meals]) =>
    meals.filter((m) => m.done).map((m) => ({ day, recipeId: m.recipeId, feeling: m.feeling ?? 'good' })),
  );
  return [...PAST_MEALS, ...fromPlans].sort((a, b) => a.day.localeCompare(b.day));
}

export type Availability = { kind: 'available' } | { kind: 'needs'; missing: number } | { kind: 'off' };

/** What the pantry covers: everything (Available), some (Needs n), or nothing (Unavailable). */
export function availability(state: PlannerState, recipeId: RecipeId): Availability {
  const ings = RECIPES[recipeId].ingredients;
  const missing = ings.filter((i) => isOut(pantryStock(state.pantry, i.name, i.unit))).length;
  if (missing === 0) return { kind: 'available' };
  if (missing === ings.length) return { kind: 'off' };
  return { kind: 'needs', missing };
}

export interface MealIdeas {
  goTo: RecipeId[];
  enjoyed: RecipeId[];
  backOnIt: RecipeId[];
}

const PER_SECTION = 3;
/** Not eaten for this long = worth coming back to. */
const BACK_ON_IT_DAYS = 14;

/**
 * Meal Ideas from the history. A recipe's latest rating counts; anything last rated Disliked is left out.
 * Go-to: eaten most often (twice or more). Enjoyed: latest rating Good / Love it!, most recent first.
 * Back-on-it: enjoyed, but not eaten for two weeks, longest ago first.
 */
export function mealIdeas(state: PlannerState, perSection = PER_SECTION): MealIdeas {
  const history = mealHistory(state);
  const stats = new Map<RecipeId, { count: number; last: DayKey; feeling: Feeling }>();
  for (const e of history) {
    const s = stats.get(e.recipeId);
    stats.set(e.recipeId, { count: (s?.count ?? 0) + 1, last: e.day, feeling: e.feeling });
  }
  const kept = [...stats.entries()].filter(([, s]) => s.feeling !== 'disliked');
  const liked = kept.filter(([, s]) => s.feeling === 'good' || s.feeling === 'love');
  const cutoff = toKey(addDays(fromKey(TODAY), -BACK_ON_IT_DAYS));

  return {
    goTo: kept
      .filter(([, s]) => s.count >= 2)
      .sort(([, a], [, b]) => b.count - a.count || b.last.localeCompare(a.last))
      .slice(0, perSection)
      .map(([id]) => id),
    enjoyed: liked
      .sort(([, a], [, b]) => b.last.localeCompare(a.last))
      .slice(0, perSection)
      .map(([id]) => id),
    backOnIt: liked
      .filter(([, s]) => s.last < cutoff)
      .sort(([, a], [, b]) => a.last.localeCompare(b.last))
      .slice(0, perSection)
      .map(([id]) => id),
  };
}

/** The recipe page's first tag, from the same rules as Meal Ideas: Go-to, then Back-on-it, then Enjoyed. None = not categorized yet. */
export function recipeCategory(state: PlannerState, id: RecipeId): string | null {
  const all = mealIdeas(state, Infinity);
  if (all.goTo.includes(id)) return 'Go-to meal';
  if (all.backOnIt.includes(id)) return 'Back-on-it meal';
  if (all.enjoyed.includes(id)) return 'Enjoyed meal';
  return null;
}
