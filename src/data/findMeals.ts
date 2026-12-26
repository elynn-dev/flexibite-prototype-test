import type { PlannerState } from '../state/plannerReducer';
import type { DayKey, MealTime, RecipeId } from './types';
import { prepMinutes, suits } from './avoid';
import { IDEAS_MONTHS, availability, mealHistory } from './history';
import { MOODS, matchMoods, type Mood } from './moods';
import { isDropped, rushedWeekday } from './patterns';
import { isOut, pantryStock } from './pantryUse';
import { RECIPE_MEALS } from './recipeTags';
import { RECIPES } from './recipes';
import { TODAY, WEEKDAY_NAMES, addDays, fromKey, toKey } from '../lib/dates';

/** The assistant's answer to "Find meals for me": one best pick and why, then the next best. */
export interface MealSuggestions {
  best: RecipeId;
  /** One sentence saying why the best pick is on top. */
  why: string;
  more: RecipeId[];
}

/** A recipe judged for one meal: its score, and what the score comes from. */
export interface RankedMeal {
  id: RecipeId;
  score: number;
  /** Ingredients the pantry doesn't have. */
  missing: string[];
  minutes: number | null;
  liked: boolean;
  /** Last rated Love it! */
  loved: boolean;
  /** Times cooked in the last IDEAS_MONTHS months. */
  times: number;
  /** The weekday it's for, when that is one often skipped for "No time" (0 = Sunday). */
  rushed: number | null;
}

/** How many meals follow the best pick: a few, so there's little to scroll (See others has them all). */
const MORE = 2;
/** A meal already planned within this many days of the day it's for (that day included) isn't suggested again. */
const PLANNED_DAYS = 7;
/** Cooked this many times in the last IDEAS_MONTHS months counts as "often". */
const OFTEN = 3;
/** What counts most: the ingredients at home, then how often it's cooked, then time and difficulty. */
const WEIGHT = { have: 4, often: 2, quick: 1, easy: 1 };
export type Weights = typeof WEIGHT;
const EASE = { Easy: 1, Medium: 0.5, Hard: 0 };
/** Each missing ingredient takes this much off "have"; an hour of cooking scores nothing for "quick". */
const PER_MISSING = 0.25;
const SLOW = 60;

const monthsBack = (n: number): DayKey => {
  const today = fromKey(TODAY);
  return toKey(new Date(today.getFullYear(), today.getMonth() - n, today.getDate()));
};
const recent = (state: PlannerState) => mealHistory(state).filter((e) => e.day >= monthsBack(IDEAS_MONTHS));

/**
 * Judges one recipe on four things together: what the pantry has, how often it's cooked (and liked), how fast and how
 * easy it is. `day` = the day it's for: on a weekday often skipped for "No time", fast counts double. `boost`
 * multiplies what the user asked for (Rearrange my plans: easier, quicker, what I have).
 */
export function judgeMeal(state: PlannerState, id: RecipeId, day: DayKey, boost: Partial<Weights> = {}): RankedMeal {
  const eaten = recent(state).filter((e) => e.recipeId === id);
  const feeling = eaten[eaten.length - 1]?.feeling;
  const liked = feeling === 'good' || feeling === 'love';
  const missing = RECIPES[id].ingredients.filter((i) => isOut(pantryStock(state.pantry, i.name, i.unit))).map((i) => i.name.toLowerCase());
  const minutes = prepMinutes(id);
  const rushed = rushedWeekday(state, [day]);
  const weight = (k: keyof Weights) => WEIGHT[k] * (boost[k] ?? 1);
  const score =
    weight('have') * Math.max(0, 1 - missing.length * PER_MISSING) +
    weight('often') * (0.75 * Math.min(1, eaten.length / OFTEN) + (liked ? 0.25 : 0)) +
    weight('quick') * (rushed === null ? 1 : 2) * (minutes === null ? 0 : Math.max(0, 1 - minutes / SLOW)) +
    weight('easy') * EASE[RECIPES[id].difficulty];
  return { id, score, missing, minutes, liked, loved: feeling === 'love', times: eaten.length, rushed };
}

/**
 * The recipes that can be suggested for a meal, best first (judgeMeal). Used by Find meals for me and by the swaps of
 * Rearrange my plans, so both suggest by the same rules.
 * Left out: recipes that don't suit the meal (RECIPE_MEALS, or cooked for it before), meals planned within
 * PLANNED_DAYS days of it, last rated Disliked, dropped again and again, against the profile, or with nothing at home for
 * them and never cooked.
 */
export function rankMeals(state: PlannerState, meal: MealTime, day: DayKey, boost?: Partial<Weights>): RankedMeal[] {
  const near = (n: number) => toKey(addDays(fromKey(day), n * (PLANNED_DAYS - 1)));
  const [first, last] = [near(-1), near(1)];
  const planned = new Set(
    Object.entries(state.plans)
      .filter(([d]) => d >= TODAY && d >= first && d <= last)
      .flatMap(([, list]) => list.filter((m) => !m.skipped).map((m) => m.recipeId)),
  );
  const history = recent(state);
  return (Object.keys(RECIPES) as RecipeId[])
    .filter((id) => {
      const eaten = history.filter((e) => e.recipeId === id);
      if (!RECIPE_MEALS[id].includes(meal) && !eaten.some((e) => e.meal === meal)) return false;
      if (planned.has(id) || eaten[eaten.length - 1]?.feeling === 'disliked' || !suits(state.profile, id) || isDropped(state, id)) return false;
      return eaten.length > 0 || availability(state, id).kind !== 'off';
    })
    .map((id) => judgeMeal(state, id, day, boost))
    .sort((a, b) => b.score - a.score);
}

/** Why a meal is on top, in one sentence. The card already shows the time and difficulty: this says what it can't.
 *  The mood asked for isn't repeated: they just picked it. */
export function whyMeal({ missing, times, rushed, minutes, liked }: RankedMeal): string {
  const have =
    missing.length === 0
      ? 'You have everything for it'
      : missing.length <= 2
        ? `You only need ${missing.join(' and ')}`
        : `You need ${missing.length} ingredients`;
  const quick = minutes !== null && minutes <= 20;
  const also =
    times >= OFTEN
      ? 'you cook it often'
      : rushed !== null && quick
        ? `it's quick for ${WEEKDAY_NAMES[rushed]}s, which you often skip for time`
        : liked
          ? 'you liked it last time'
          : quick
            ? "it's quick to make"
            : null;
  return `${have}${also ? `, and ${also}` : ''}.`;
}

/** Find meals for me: the best pick for a meal, why, and the next best. In the mood for something (`moods`): only meals
 *  that are at least one of them: those that are more of them first, then those not among the ideas just shown (they
 *  didn't fit, or a mood wouldn't be asked), then the usual order. */
export function findMeals(state: PlannerState, meal: MealTime, moods: Mood[] = []): MealSuggestions | null {
  const fits = (m: RankedMeal) => matchMoods(m, moods);
  const all = rankMeals(state, meal, TODAY);
  const shown = all.slice(0, 1 + MORE);
  // The sort keeps the ranking for equal ones.
  const [best, ...rest] = moods.length
    ? all.filter((m) => fits(m).length > 0).sort((a, b) => fits(b).length - fits(a).length || Number(shown.includes(a)) - Number(shown.includes(b)))
    : all;
  return best ? { best: best.id, why: whyMeal(best), more: rest.slice(0, MORE).map((r) => r.id) } : null;
}

/** The moods at least one suggestable meal is, for this meal time; only those are offered. */
export function mealMoods(state: PlannerState, meal: MealTime): Mood[] {
  const ranked = rankMeals(state, meal, TODAY);
  return MOODS.map((m) => m.id).filter((m) => ranked.some((r) => matchMoods(r, [m]).length > 0));
}

/** The line under a suggested meal's name (Figma meal-card: "Easy to cook · 20min"). */
export function mealNote(id: RecipeId): string {
  const { difficulty } = RECIPES[id];
  const minutes = prepMinutes(id);
  return [difficulty === 'Medium' ? difficulty : `${difficulty} to cook`, ...(minutes === null ? [] : [`${minutes}min`])].join(' · ');
}

/** Plans "Rearrange my plans" can change: meals planned from today on, not yet cooked or skipped. */
export function hasPlansToChange(state: PlannerState): boolean {
  return Object.entries(state.plans).some(([day, list]) => day >= TODAY && list.some((m) => !m.done && !m.skipped));
}
