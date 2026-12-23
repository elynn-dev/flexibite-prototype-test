import type { DayKey, Feeling, MealTime, RecipeId } from './types';
import type { PlannerState } from '../state/plannerReducer';
import { suits } from './avoid';
import { isDropped } from './patterns';
import { RECIPES } from './recipes';
import { isOut, pantryStock } from './pantryUse';
import { FIXED_DAY, TODAY, dayNumber, fromKey, seedDay, toKey } from '../lib/dates';

/** One eaten meal and how it went. */
export interface Eaten {
  day: DayKey;
  recipeId: RecipeId;
  feeling: Feeling;
  /** When it was put on the calendar (see comebackMeals). */
  plannedOn?: DayKey;
  /** The meal time it was cooked at (the calendar's meals). */
  meal?: MealTime;
}

/** Meals eaten before the plan starts, for the web's fixed April (written as March). */
const MARCH_MEALS: Eaten[] = [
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

/** Meals eaten before the plan starts, kept off the calendar (the web's March). The phone's past meals
 *  are on the calendar itself, as cooked plans (see plans.ts), so going back a month shows them. */
export const PAST_MEALS: Eaten[] = FIXED_DAY ? MARCH_MEALS.map((e) => ({ ...e, day: seedDay(e.day), plannedOn: seedDay(e.day) })) : [];

/**
 * Everything cooked so far: the past meals plus the calendar's meals marked done (reviewed or ticked off).
 * A planned meal whose day passed without that doesn't count: it may never have been cooked, and a week
 * planned but not cooked is a real break. A done meal without a rating counts as Okay.
 */
export function mealHistory(state: PlannerState): Eaten[] {
  const fromPlans = Object.entries(state.plans).flatMap(([day, meals]) =>
    meals.filter((m) => m.done).map((m) => ({ day, recipeId: m.recipeId, feeling: m.feeling ?? 'okay', plannedOn: m.plannedOn, meal: m.meal })),
  );
  return [...PAST_MEALS, ...fromPlans].sort((a, b) => a.day.localeCompare(b.day));
}

/** Every time this recipe was cooked. */
export function cookedLog(plans: PlannerState['plans'], recipeId: RecipeId): (PlannerState['plans'][string][number] & { day: DayKey })[] {
  return Object.entries(plans)
    .filter(([day]) => day <= TODAY)
    .flatMap(([day, meals]) => meals.filter((m) => m.done && m.recipeId === recipeId).map((m) => ({ ...m, day })));
}

/** A break: this many days or more without cooking. The next meal cooked is a comeback (a Back-on-it meal). */
export const BREAK_DAYS = 8;

/**
 * Comeback (Back-on-it) meals: after a break (BREAK_DAYS or more with nothing cooked), the meals cooked first
 * from a new plan, one planned after the last meal cooked. A meal planned before the break isn't a comeback:
 * cooking it is just carrying on (a slip, counted in "cooked of planned"). The very first meal doesn't count.
 */
export function comebackMeals(history: Eaten[]): Eaten[] {
  const days = [...new Set(history.map((e) => e.day))].sort();
  const before = new Map(days.map((d, i) => [d, days[i - 1]]));
  return history.filter((e) => {
    const prev = before.get(e.day);
    return !!prev && dayNumber(e.day) - dayNumber(prev) >= BREAK_DAYS && !!e.plannedOn && e.plannedOn > prev;
  });
}

/** Nothing cooked for BREAK_DAYS or more: the user is coming back. */
export function onBreak(state: PlannerState): boolean {
  const days = mealHistory(state).map((e) => e.day).sort();
  const last = days[days.length - 1];
  return !!last && dayNumber(TODAY) - dayNumber(last) >= BREAK_DAYS;
}

export type Availability = { kind: 'available' } | { kind: 'needs'; missing: number } | { kind: 'off' };

/** Spoken form of an Availability, for screen readers. */
export const availabilityLabel = (a: Availability) =>
  a.kind === 'available' ? 'available' : a.kind === 'needs' ? `needs ${a.missing} ingredient${a.missing === 1 ? '' : 's'}` : 'unavailable';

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

/** Meal Ideas (and the shelves and plan builder built from them) look at this many months back from today. */
export const IDEAS_MONTHS = 3;
function ideasSince(): DayKey {
  const d = fromKey(TODAY);
  return toKey(new Date(d.getFullYear(), d.getMonth() - IDEAS_MONTHS, d.getDate()));
}

const PER_SECTION = 3;

/**
 * Meal Ideas from the history. A recipe's latest rating counts; anything last rated Disliked is left out.
 * Go-to: eaten most often (twice or more). Enjoyed: latest rating Good / Love it!, most recent first.
 * Back-on-it: the meals cooked to come back after a break (BREAK_DAYS off), the most comebacks first.
 */
export function mealIdeas(state: PlannerState, perSection = PER_SECTION): MealIdeas {
  // Only the last IDEAS_MONTHS months count. Comebacks are found in the whole history (a comeback needs
  // the meal before its break), then kept if they're in that window too.
  const all = mealHistory(state);
  const from = ideasSince();
  const history = all.filter((e) => e.day >= from);
  const stats = new Map<RecipeId, { count: number; last: DayKey; feeling: Feeling }>();
  for (const e of history) {
    const s = stats.get(e.recipeId);
    stats.set(e.recipeId, { count: (s?.count ?? 0) + 1, last: e.day, feeling: e.feeling });
  }
  const comebacks = new Map<RecipeId, { count: number; last: DayKey }>();
  for (const e of comebackMeals(all).filter((c) => c.day >= from)) {
    comebacks.set(e.recipeId, { count: (comebacks.get(e.recipeId)?.count ?? 0) + 1, last: e.day });
  }
  // Never suggest something the user is allergic to or dislikes, whatever the history says.
  const keep = (id: RecipeId) => stats.get(id)?.feeling !== 'disliked' && suits(state.profile, id) && !isDropped(state, id);
  const kept = [...stats.entries()].filter(([id]) => keep(id));
  const liked = kept.filter(([, s]) => s.feeling === 'good' || s.feeling === 'love');

  // Within each group, what you can make comes first: Available, then the fewest missing, Unavailable last.
  // The sort is stable, so the group's own order (most often, most recent, most comebacks) breaks ties.
  const canMake = (list: [RecipeId, unknown][]) =>
    list.map(([id]) => id).sort((a, b) => makeRank(state, a) - makeRank(state, b));

  // Each recipe sits in one group only, the first it fits: Go-to, then Back-on-it, then Enjoyed
  // (the same label its recipe page shows, see recipeCategory).
  const goTo = canMake(
    kept.filter(([, s]) => s.count >= 2).sort(([, a], [, b]) => b.count - a.count || b.last.localeCompare(a.last)),
  );
  const backOnIt = canMake(
    [...comebacks.entries()].filter(([id]) => keep(id)).sort(([, a], [, b]) => b.count - a.count || b.last.localeCompare(a.last)),
  ).filter((id) => !goTo.includes(id));
  const enjoyed = canMake(liked.sort(([, a], [, b]) => b.last.localeCompare(a.last))).filter(
    (id) => !goTo.includes(id) && !backOnIt.includes(id),
  );

  return { goTo: goTo.slice(0, perSection), enjoyed: enjoyed.slice(0, perSection), backOnIt: backOnIt.slice(0, perSection) };
}

/**
 * Pantry "Recipes from your staples": what the pantry can make, Available first, then the fewest missing;
 * ties go to the recipe that uses more of what you have. Nothing that clashes with the profile.
 */
export function fromYourStaples(state: PlannerState, count = 3): RecipeId[] {
  const have = (id: RecipeId) => RECIPES[id].ingredients.filter((i) => !isOut(pantryStock(state.pantry, i.name, i.unit))).length;
  return (Object.keys(RECIPES) as RecipeId[])
    .filter((id) => suits(state.profile, id) && !isDropped(state, id) && availability(state, id).kind !== 'off')
    .sort((a, b) => makeRank(state, a) - makeRank(state, b) || have(b) - have(a))
    .slice(0, count);
}

/** The pantry ingredients a recipe uses ("Uses your onion, eggs and butter"). */
export function usesFromPantry(state: PlannerState, id: RecipeId, max = 3): string {
  const names = RECIPES[id].ingredients
    .filter((i) => !isOut(pantryStock(state.pantry, i.name, i.unit)))
    .map((i) => i.name.toLowerCase())
    .slice(0, max);
  if (!names.length) return '';
  return `Uses your ${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]}`;
}

/** 0 = Available, n = n ingredients missing, Unavailable after all of those. */
function makeRank(state: PlannerState, id: RecipeId): number {
  const a = availability(state, id);
  return a.kind === 'available' ? 0 : a.kind === 'needs' ? a.missing : 1000;
}

/** The recipe page's first tag, from the same rules as Meal Ideas: Go-to, then Back-on-it, then Enjoyed. None = not categorized yet. */
/** When and at which meal each recipe was last cooked. */
export function lastCooked(state: PlannerState): Map<RecipeId, { day: DayKey; meal?: MealTime }> {
  return new Map(mealHistory(state).map((e) => [e.recipeId, { day: e.day, meal: e.meal }]));
}

/** The recipes cooked most recently, newest first, each once; nothing disliked or that clashes with the profile. */
export function recentMeals(state: PlannerState, count: number): RecipeId[] {
  const last = [...lastCooked(state).entries()]
    .filter(([, l]) => l.day >= ideasSince())
    .sort(([, a], [, b]) => b.day.localeCompare(a.day));
  const feeling = new Map(mealHistory(state).map((e) => [e.recipeId, e.feeling]));
  return last
    .map(([id]) => id)
    .filter((id) => feeling.get(id) !== 'disliked' && suits(state.profile, id))
    .slice(0, count);
}

export function recipeCategory(state: PlannerState, id: RecipeId): string | null {
  const all = mealIdeas(state, Infinity);
  if (all.goTo.includes(id)) return 'Go-to meal';
  if (all.backOnIt.includes(id)) return 'Back-on-it meal';
  if (all.enjoyed.includes(id)) return 'Enjoyed meal';
  return null;
}
