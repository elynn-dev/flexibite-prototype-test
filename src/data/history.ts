import type { DayKey, Feeling, RecipeId } from './types';
import type { PlannerState } from '../state/plannerReducer';
import { suits } from './avoid';
import { RECIPES } from './recipes';
import { isOut, pantryStock } from './pantryUse';
import { TODAY, addDays, fromKey, seedDay, toKey } from '../lib/dates';

/** One eaten meal and how it went. */
export interface Eaten {
  day: DayKey;
  recipeId: RecipeId;
  feeling: Feeling;
}

/** Meals eaten before the plan starts (written as March; on the phone moved to the weeks before today),
 *  so Meal Ideas has a history to learn from. */
export const PAST_MEALS: Eaten[] = (
  [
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
  ] as Eaten[]
).map((e) => ({ ...e, day: seedDay(e.day) }));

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
  // Never suggest something the user is allergic to or dislikes, whatever the history says.
  const kept = [...stats.entries()].filter(([id, s]) => s.feeling !== 'disliked' && suits(state.profile, id));
  const liked = kept.filter(([, s]) => s.feeling === 'good' || s.feeling === 'love');
  const cutoff = toKey(addDays(fromKey(TODAY), -BACK_ON_IT_DAYS));

  // Within each group, what you can make comes first: Available, then the fewest missing, Unavailable last.
  // The sort is stable, so the group's own order (most often, most recent, longest ago) breaks ties.
  const canMake = (list: [RecipeId, unknown][]) =>
    list
      .map(([id]) => id)
      .sort((a, b) => makeRank(state, a) - makeRank(state, b))
      .slice(0, perSection);

  return {
    goTo: canMake(
      kept.filter(([, s]) => s.count >= 2).sort(([, a], [, b]) => b.count - a.count || b.last.localeCompare(a.last)),
    ),
    enjoyed: canMake(liked.sort(([, a], [, b]) => b.last.localeCompare(a.last))),
    backOnIt: canMake(liked.filter(([, s]) => s.last < cutoff).sort(([, a], [, b]) => a.last.localeCompare(b.last))),
  };
}

/** 0 = Available, n = n ingredients missing, Unavailable after all of those. */
function makeRank(state: PlannerState, id: RecipeId): number {
  const a = availability(state, id);
  return a.kind === 'available' ? 0 : a.kind === 'needs' ? a.missing : 1000;
}

/** The recipe page's first tag, from the same rules as Meal Ideas: Go-to, then Back-on-it, then Enjoyed. None = not categorized yet. */
export function recipeCategory(state: PlannerState, id: RecipeId): string | null {
  const all = mealIdeas(state, Infinity);
  if (all.goTo.includes(id)) return 'Go-to meal';
  if (all.backOnIt.includes(id)) return 'Back-on-it meal';
  if (all.enjoyed.includes(id)) return 'Enjoyed meal';
  return null;
}
