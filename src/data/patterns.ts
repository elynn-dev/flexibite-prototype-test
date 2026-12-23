import type { DayKey, MealTime, RecipeId, SuggestionItem, SuggestionOutcome } from './types';
import type { PlannerState } from '../state/plannerReducer';
import { RECIPES } from './recipes';
import { TODAY, WEEKDAY_NAMES, dayNumber, fromKey } from '../lib/dates';

/**
 * Read functions for how the user plans: what they skip and why, what they move, what they follow through on.
 * They only read (the plans and the hidden history), never change anything. A pattern needs a few examples
 * before it counts (MIN_SEEN), so one odd week doesn't become a "habit".
 */

/** How many times something must happen before it is called a habit. */
export const MIN_SEEN = 3;

const weekday = (day: DayKey) => fromKey(day).getDay();
const countBy = <T,>(items: T[], key: (t: T) => string): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const i of items) out[key(i)] = (out[key(i)] ?? 0) + 1;
  return out;
};
const top = (counts: Record<string, number>): { key: string; count: number } | null => {
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return best ? { key: best[0], count: best[1] } : null;
};
const nameOf = (id: RecipeId) => RECIPES[id]?.name ?? id;

// ——— Suggestion rules ———

/**
 * The weekday (0 = Sunday) among the days being planned often skipped for lack of time: MIN_SEEN or more of its
 * meals skipped for "No time", and more than half of all that were planned on it. Today counts once answered.
 */
export function rushedWeekday(state: Pick<PlannerState, 'plans'>, days: DayKey[]): number | null {
  const meals = Object.entries(state.plans).flatMap(([day, list]) =>
    list.filter((m) => day < TODAY || (day === TODAY && (m.done || m.skipped))).map((m) => ({ ...m, weekday: weekday(day) })),
  );
  const rushed = days.map(weekday).find((d) => {
    const planned = meals.filter((m) => m.weekday === d);
    const noTime = planned.filter((m) => m.skipped && !m.done && m.skipReason === 'No time').length;
    return noTime >= MIN_SEEN && noTime > planned.length / 2;
  });
  return rushed ?? null;
}

/** Taken off the plan MIN_SEEN times or more since it was last cooked: stop suggesting it. */
export function isDropped(state: Pick<PlannerState, 'history'>, recipeId: RecipeId): boolean {
  const own = state.history.filter((e) => e.recipeId === recipeId);
  const cooked = Math.max(0, ...own.filter((e) => e.kind === 'cooked').map((e) => e.at));
  return own.filter((e) => e.kind === 'removed' && e.at > cooked).length >= MIN_SEEN;
}

/** Every planned meal on a day that has passed, flat, with its day. */
function pastMeals(plans: PlannerState['plans']) {
  return Object.entries(plans)
    .filter(([day]) => day < TODAY)
    .flatMap(([day, list]) => list.map((m) => ({ ...m, day })));
}

/** Of the meals planned on days that have passed: how many were cooked, skipped or left unanswered. */
export interface FollowThrough {
  planned: number;
  cooked: number;
  skipped: number;
  /** Neither cooked nor skipped: the day passed and nothing was said. */
  unanswered: number;
  /** cooked / planned, 0 to 1 (0 when nothing was planned). */
  rate: number;
}

function tally(list: { done?: boolean; skipped?: boolean }[]): FollowThrough {
  const cooked = list.filter((m) => m.done).length;
  const skipped = list.filter((m) => m.skipped && !m.done).length;
  const planned = list.length;
  return { planned, cooked, skipped, unanswered: planned - cooked - skipped, rate: planned ? cooked / planned : 0 };
}

/** How much of what was planned got cooked: overall, by meal time and by weekday (0 = Sunday). */
export function followThrough(state: Pick<PlannerState, 'plans'>) {
  const past = pastMeals(state.plans);
  const byMeal: Partial<Record<MealTime, FollowThrough>> = {};
  for (const meal of new Set(past.map((m) => m.meal))) byMeal[meal] = tally(past.filter((m) => m.meal === meal));
  const byWeekday: Record<number, FollowThrough> = {};
  for (const d of new Set(past.map((m) => weekday(m.day)))) byWeekday[d] = tally(past.filter((m) => weekday(m.day) === d));
  return { overall: tally(past), byMeal, byWeekday };
}

/** Why meals get skipped: the reasons given (most common first), and when skipping happens. */
export function skipPatterns(state: Pick<PlannerState, 'plans'>) {
  const skipped = pastMeals(state.plans).filter((m) => m.skipped && !m.done);
  const reasons = countBy(skipped, (m) => m.skipReason ?? 'No reason given');
  return {
    total: skipped.length,
    reasons: Object.entries(reasons)
      .sort((a, b) => b[1] - a[1])
      .map(([reason, count]) => ({ reason, count })),
    byMeal: countBy(skipped, (m) => m.meal) as Partial<Record<MealTime, number>>,
    byWeekday: countBy(skipped, (m) => String(weekday(m.day))),
    byRecipe: countBy(skipped, (m) => m.recipeId) as Record<string, number>,
  };
}

/** What the user does to plans after making them, from the hidden history. */
export function moveHabits(state: Pick<PlannerState, 'history'>) {
  const moves = state.history.filter((e) => e.kind === 'moved' && e.toDay && e.day !== e.toDay);
  const retimed = state.history.filter((e) => e.kind === 'moved' && e.toMeal && e.toMeal !== e.meal && e.day === e.toDay);
  const shifts = moves.map((e) => dayNumber(e.toDay as DayKey) - dayNumber(e.day));
  return {
    moved: moves.length,
    /** Average days a meal moves: negative = earlier, positive = later. */
    averageShift: shifts.length ? shifts.reduce((a, b) => a + b, 0) / shifts.length : 0,
    /** "Monday|Wednesday": from this weekday to that one. */
    byWeekdayPair: countBy(moves, (e) => `${weekday(e.day)}>${weekday(e.toDay as DayKey)}`),
    /** Meal time changes on the same day: "dinner>lunch". */
    byMealChange: countBy(retimed, (e) => `${e.meal}>${e.toMeal}`),
    byRecipe: countBy(moves, (e) => e.recipeId) as Record<string, number>,
  };
}

/** Recipes the user takes off their plan, or skips, over and over. */
export function oftenDropped(state: Pick<PlannerState, 'plans' | 'history'>): { recipeId: RecipeId; removed: number; skipped: number }[] {
  const removed = countBy(
    state.history.filter((e) => e.kind === 'removed'),
    (e) => e.recipeId,
  );
  const skipped = skipPatterns(state).byRecipe;
  const ids = new Set([...Object.keys(removed), ...Object.keys(skipped)]);
  return [...ids]
    .map((recipeId) => ({ recipeId: recipeId as RecipeId, removed: removed[recipeId] ?? 0, skipped: skipped[recipeId] ?? 0 }))
    .filter((r) => r.removed + r.skipped >= 2)
    .sort((a, b) => b.removed + b.skipped - (a.removed + a.skipped));
}

/** The meals the user plans again and again on the same weekday and meal time: their routine. */
export function routines(state: Pick<PlannerState, 'plans'>): { recipeId: RecipeId; meal: MealTime; weekday: number; times: number }[] {
  const seen = countBy(
    Object.entries(state.plans).flatMap(([day, list]) => list.map((m) => ({ day, ...m }))),
    (m) => `${m.recipeId}|${m.meal}|${weekday(m.day)}`,
  );
  return Object.entries(seen)
    .filter(([, times]) => times >= MIN_SEEN)
    .map(([key, times]) => {
      const [recipeId, meal, d] = key.split('|');
      return { recipeId: recipeId as RecipeId, meal: meal as MealTime, weekday: Number(d), times };
    })
    .sort((a, b) => b.times - a.times);
}

/** What the user does with the assistant's suggestions: how many were accepted, changed or dismissed, by recipe,
 *  meal time and reason. Only "dismissed" is a no: notChosen and ignored are weak and counted apart. */
export function suggestionStats(state: Pick<PlannerState, 'offers'>) {
  const items: (SuggestionItem & { recipe: RecipeId; meal: MealTime })[] = state.offers.flatMap((o) =>
    o.items.map((i) => {
      const c = i.change;
      return { ...i, recipe: c.kind === 'swap' ? c.toRecipeId : c.recipeId, meal: 'to' in c ? c.to.meal : 'at' in c ? c.at.meal : c.from.meal };
    }),
  );
  const answered = items.filter((i) => i.outcome !== 'pending');
  const tally = (key: (i: (typeof items)[number]) => string[]) => {
    const out: Record<string, Partial<Record<SuggestionOutcome, number>>> = {};
    for (const i of answered) for (const k of key(i)) out[k] = { ...out[k], [i.outcome]: (out[k]?.[i.outcome] ?? 0) + 1 };
    return out;
  };
  return {
    offers: state.offers.length,
    byOutcome: countBy(answered, (i) => i.outcome) as Partial<Record<SuggestionOutcome, number>>,
    byRecipe: tally((i) => [i.recipe]),
    byMeal: tally((i) => [i.meal]),
    byReason: tally((i) => i.reasons.map((r) => r.code)),
  };
}

/** The meal times the user really cooks, by weekday (0 = Sunday): where cooking actually happens. */
export function cookedByWeekday(state: Pick<PlannerState, 'plans'>): Record<number, Partial<Record<MealTime, number>>> {
  const out: Record<number, Partial<Record<MealTime, number>>> = {};
  for (const m of pastMeals(state.plans).filter((x) => x.done)) {
    const d = weekday(m.day);
    out[d] = { ...out[d], [m.meal]: (out[d]?.[m.meal] ?? 0) + 1 };
  }
  return out;
}

const dayName = (n: number) => WEEKDAY_NAMES[n];

/**
 * The habits that are clear enough to say out loud, as short sentences (an empty list while there is too
 * little to go on). This is what a planner or an assistant can read to adapt.
 */
export function habitNotes(state: Pick<PlannerState, 'plans' | 'history'> & Partial<Pick<PlannerState, 'offers'>>): string[] {
  const notes: string[] = [];
  const skips = skipPatterns(state);
  const reason = skips.reasons[0];
  if (reason && reason.count >= MIN_SEEN && reason.reason !== 'No reason given') notes.push(`Skips most often because of "${reason.reason}" (${reason.count} times).`);

  const ft = followThrough(state);
  for (const [meal, t] of Object.entries(ft.byMeal) as [MealTime, FollowThrough][]) {
    if (t.planned >= MIN_SEEN && t.rate <= 0.4) notes.push(`Cooks only ${t.cooked} of ${t.planned} planned ${meal}s.`);
  }
  for (const [d, t] of Object.entries(ft.byWeekday)) {
    if (t.planned >= MIN_SEEN && t.rate <= 0.4) notes.push(`Often doesn't cook on ${dayName(Number(d))}s (${t.cooked} of ${t.planned}).`);
  }

  const moves = moveHabits(state);
  const pair = top(moves.byWeekdayPair);
  if (pair && pair.count >= MIN_SEEN) {
    const [from, to] = pair.key.split('>').map(Number);
    notes.push(`Often moves meals from ${dayName(from)} to ${dayName(to)} (${pair.count} times).`);
  }
  const retime = top(moves.byMealChange);
  if (retime && retime.count >= MIN_SEEN) {
    const [from, to] = retime.key.split('>');
    notes.push(`Often switches a ${from} to ${to}.`);
  }

  const routine = routines(state)[0];
  if (routine) notes.push(`Often plans ${nameOf(routine.recipeId)} for ${routine.meal} on ${dayName(routine.weekday)}s (${routine.times} times).`);

  if (state.offers) {
    const sg = suggestionStats({ offers: state.offers });
    for (const [recipeId, t] of Object.entries(sg.byRecipe)) {
      if ((t.dismissed ?? 0) >= MIN_SEEN) notes.push(`Keeps saying no to ${nameOf(recipeId as RecipeId)} when it's suggested (${t.dismissed} times).`);
      else if ((t.accepted ?? 0) + (t.changed ?? 0) >= MIN_SEEN) notes.push(`Usually takes ${nameOf(recipeId as RecipeId)} when it's suggested.`);
    }
  }

  const dropped = oftenDropped(state)[0];
  if (dropped && dropped.removed + dropped.skipped >= MIN_SEEN) notes.push(`Keeps dropping ${nameOf(dropped.recipeId)} (${dropped.removed} removed, ${dropped.skipped} skipped).`);
  return notes;
}
