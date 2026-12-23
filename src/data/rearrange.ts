import type { PlannerState } from '../state/plannerReducer';
import type { DayKey, PlannedMeal, RecipeId, SuggestedChange, SuggestionItem, SuggestionReason } from './types';
import { judgeMeal, rankMeals, type RankedMeal, type Weights } from './findMeals';
import { isOut, pantryStock } from './pantryUse';
import { RECIPES } from './recipes';
import { TODAY, addDays, fromKey, toKey } from '../lib/dates';

/** What the user can ask "Rearrange my plans" to do (they tick any of them). */
export type RearrangeOption = 'move' | 'easier' | 'remove';

export const REARRANGE_OPTIONS: { id: RearrangeOption; label: string }[] = [
  { id: 'move', label: 'Move meals to other days' },
  { id: 'easier', label: 'Swap for easier meals' },
  { id: 'remove', label: 'Remove some meals' },
];

/** What makes a meal easier is different for everyone, so "Swap for easier meals" asks (they tick any of them). */
export type EasierWay = 'time' | 'pantry' | 'ingredients' | 'cooked';

export const EASIER_WAYS: { id: EasierWay; label: string }[] = [
  { id: 'time', label: 'Less time' },
  { id: 'pantry', label: 'Nothing to buy' },
  { id: 'ingredients', label: 'Fewer ingredients' },
  { id: 'cooked', label: 'Something I\u2019ve cooked before' },
];

/** A swapped-in meal needs at most this many ingredients the pantry doesn't have. */
const MAX_TO_BUY = 2;
/** What the user ticked counts this many times more in the ranking. */
const ASKED = 3;
/** A swap also offers up to this many other recipes that pass the same test. */
const ALTERNATIVES = 3;

export interface PlannedSlot {
  day: DayKey;
  plan: PlannedMeal;
}

/** Every day from `from` to `to`, as keys. */
export function daysBetween(from: DayKey, to: DayKey): DayKey[] {
  const out: DayKey[] = [];
  for (let d = from; d <= to; d = toKey(addDays(fromKey(d), 1))) out.push(d);
  return out;
}

/** The days picked that can still change (today on), in order. */
export function upcoming(days: DayKey[]): DayKey[] {
  return [...new Set(days)].filter((d) => d >= TODAY).sort();
}

/** The meals on the picked days that can still change: from today on, not cooked or skipped. */
export function plansOn(state: PlannerState, days: DayKey[]): PlannedSlot[] {
  return upcoming(days).flatMap((day) =>
    (state.plans[day] ?? []).filter((p) => !p.done && !p.skipped).map((plan) => ({ day, plan })),
  );
}

const level = { Easy: 0, Medium: 1, Hard: 2 } as const;

/** One planned meal, as a key (a day can have two dinners, so the recipe is part of it). */
export const slotKey = (s: PlannedSlot) => `${s.day}|${s.plan.meal}|${s.plan.recipeId}`;

/** The meals the user ticked to move, by slotKey: the new day, or null while they haven't chosen one. */
export type Moves = Record<string, DayKey | null>;

/** The days `s` can't move to, as its meal time is taken there: by a meal that stays, or one moving there. A meal
 *  that is moving away leaves its place free. Its own day counts too. */
export function takenDays(state: PlannerState, moves: Moves, s: PlannedSlot): DayKey[] {
  const own = slotKey(s);
  const out = new Set<DayKey>([s.day]);
  for (const [day, list] of Object.entries(state.plans)) {
    if (list.some((plan) => plan.meal === s.plan.meal && !moves[slotKey({ day, plan })])) out.add(day);
  }
  for (const [key, to] of Object.entries(moves)) if (key !== own && to && key.split('|')[1] === s.plan.meal) out.add(to);
  return [...out];
}

/** After a meal is unticked it is back on its day, so a meal that was moving there has to choose again. */
export function settleMoves(state: PlannerState, slots: PlannedSlot[], moves: Moves): Moves {
  let next = moves;
  for (let again = true; again; ) {
    again = false;
    for (const s of slots) {
      const to = next[slotKey(s)];
      if (to && takenDays(state, next, s).includes(to)) {
        next = { ...next, [slotKey(s)]: null };
        again = true;
      }
    }
  }
  return next;
}

/**
 * Swap for easier meals, on the days the user picked (any days, not only a run of them). Moving and removing meals
 * has no rules here: the app can't know which day suits someone, so the user picks the meals and the days.
 * - For every meal (not the ones in `except`, which the user is moving or removing): the ranking of Find meals for me
 *   (rankMeals) for that meal time, with the ways it should be easier (`ways`) counting more. The meal has to do
 *   better on one of them and worse on none. Only when no meal on these days can, the closest matches are offered,
 *   and `why` says what is and isn't better.
 * - Never a meal labelled harder, or one with more than MAX_TO_BUY ingredients to buy.
 * Every reason is worked out from the data; the text only words it.
 */
export function suggestSwaps(state: PlannerState, picked: DayKey[], ways: EasierWay[], except: string[] = []): SuggestionItem[] {
  const slots = plansOn(state, picked).filter((s) => !except.includes(slotKey(s)));
  const changes: { change: SuggestedChange; reasons: SuggestionReason[]; why?: string; alternatives?: SuggestionItem['alternatives'] }[] = [];
  const handled = new Set<PlannedSlot>();

  if (ways.length) {
    const boost: Partial<Weights> = {
      ...(ways.includes('time') ? { quick: ASKED } : {}),
      ...(ways.includes('pantry') ? { have: ASKED } : {}),
      ...(ways.includes('cooked') ? { often: ASKED } : {}),
    };
    const count = (id: RecipeId) => RECIPES[id].ingredients.length;
    /** How much better `m` is than `cur` on one way: above 0 = better, below 0 = worse. */
    const gain = (way: EasierWay, cur: RankedMeal, m: RankedMeal): number => {
      if (way === 'time') return (cur.minutes ?? 0) - (m.minutes ?? 0);
      if (way === 'ingredients') return count(cur.id) - count(m.id);
      if (way === 'cooked') return m.times - cur.times;
      // "Nothing to buy" means nothing: a meal that still needs something is never better.
      return m.missing.length === 0 ? cur.missing.length : Math.min(-1, cur.missing.length - m.missing.length);
    };
    const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
    /** What is better about it, and for a closest match what isn't, in one sentence. */
    const whyEasier = (cur: RankedMeal, m: RankedMeal): string => {
      const say: Record<EasierWay, [better: string, worse: string]> = {
        time: [`it takes ${m.minutes} min instead of ${cur.minutes}`, `it takes ${m.minutes} min, not ${cur.minutes}`],
        pantry: ['you have everything for it', `you need to buy ${m.missing.join(' and ')}`],
        ingredients: [`it uses ${plural(count(m.id), 'ingredient')} instead of ${count(cur.id)}`, `it uses ${plural(count(m.id), 'ingredient')}, not ${count(cur.id)}`],
        cooked: [`you\u2019ve cooked it ${plural(m.times, 'time')}`, m.times ? 'you\u2019ve cooked it less often' : 'you haven\u2019t cooked it yet'],
      };
      const better = ways.filter((w) => gain(w, cur, m) > 0).map((w) => say[w][0]);
      const worse = ways.filter((w) => gain(w, cur, m) < 0).map((w) => say[w][1]);
      const list = better.length > 1 ? `${better.slice(0, -1).join(', ')} and ${better[better.length - 1]}` : better[0];
      return `${list}${worse.length ? `, but ${worse.join(' and ')}` : ''}.`;
    };

    const brought = new Set<RecipeId>();
    /** `passes` = how good a match has to be, from what it's better and worse at. */
    const swapFor = (s: PlannedSlot, passes: (better: number, worse: number) => boolean) => {
      const cur = judgeMeal(state, s.plan.recipeId, s.day);
      const rated = rankMeals(state, s.plan.meal, s.day, boost)
        .filter((m) => m.id !== cur.id && m.missing.length <= MAX_TO_BUY && level[RECIPES[m.id].difficulty] <= level[RECIPES[cur.id].difficulty])
        .map((m) => {
          const gains = ways.map((w) => gain(w, cur, m));
          return { m, better: gains.filter((g) => g > 0).length, worse: gains.filter((g) => g < 0).length };
        })
        .filter((r) => r.better > 0 && passes(r.better, r.worse));
      // Closest first; the sort keeps the ranking for equal ones.
      const fits = rated.sort((a, b) => a.worse - b.worse || b.better - a.better).map((r) => r.m);
      // Our pick is one no other swap here brings in; the others may be another swap's pick (the page keeps a meal
      // from being brought in twice).
      const pick = fits.find((m) => !brought.has(m.id));
      if (!pick) return;
      brought.add(pick.id);
      handled.add(s);
      const reasonsFor = (m: RankedMeal): SuggestionReason[] => [{ code: 'easier', text: whyEasier(cur, m) }];
      // The next best that pass the same test, so the user can take another one instead (no list of everything).
      const alternatives = fits
        .filter((m) => m !== pick)
        .slice(0, ALTERNATIVES)
        .map((m) => ({ recipeId: m.id, reasons: reasonsFor(m) }));
      changes.push({
        change: { kind: 'swap', recipeId: cur.id, at: { day: s.day, meal: s.plan.meal }, toRecipeId: pick.id },
        why: whyEasier(cur, pick),
        reasons: reasonsFor(pick),
        ...(alternatives.length ? { alternatives } : {}),
      });
    };
    const left = () => slots.filter((s) => !handled.has(s));
    for (const s of left()) swapFor(s, (_, worse) => worse === 0);
    // No meal does it all: the closest matches, better on at least as much as they're worse on.
    if (!changes.length) for (const s of left()) swapFor(s, (better, worse) => better >= worse);
    // Not even that, and nothing else to show: one meal that is better on something, and `why` says what isn't.
    for (const s of left()) if (!changes.length) swapFor(s, () => true);
  }

  const at = Date.now();
  return changes.map((c, i) => ({ id: `r${at}-${i}`, ...c, outcome: 'pending' }));
}

/** The ways to be easier that change at least one of these meals; only those are offered. */
export function swapWays(state: PlannerState, picked: DayKey[], except: string[] = []): EasierWay[] {
  return EASIER_WAYS.map((w) => w.id).filter((w) => suggestSwaps(state, picked, [w], except).length > 0);
}

/** A recipe's ingredients and whether the pantry has each (for "what you'd need"). */
export function ingredientCheck(state: PlannerState, id: RecipeId): { name: string; have: boolean }[] {
  return RECIPES[id].ingredients.map((i) => ({ name: i.name, have: !isOut(pantryStock(state.pantry, i.name, i.unit)) }));
}
