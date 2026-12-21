import { FIXED_DAY, TODAY, addDays, fromKey, seedDay, toKey } from '../lib/dates';
import type { DayKey, Feeling, HistoryEntry, MealTime, PlannedMeal, RecipeId } from './types';

/** The meals planned on the calendar, the same on the phone and the web (Figma "L1 · Home").
 *  Written around April 7; on the phone seedDay moves them so they sit the same way around today. */
const SEED: Record<DayKey, PlannedMeal[]> = {
  '2026-04-03': [
    { meal: 'breakfast', recipeId: 'granola-yogurt-bowl', done: true, feeling: 'good', note: 'Added extra honey.' },
    { meal: 'dinner', recipeId: 'baked-chicken-salad', done: true, feeling: 'love', note: 'Kept the avocado for the next day.' },
  ],
  '2026-04-06': [{ meal: 'breakfast', recipeId: 'french-toast' }],
  '2026-04-08': [
    { meal: 'breakfast', recipeId: 'granola-yogurt-bowl' },
    { meal: 'lunch', recipeId: 'avocado-toast' },
    { meal: 'dinner', recipeId: 'pineapple-fried-rice' },
  ],
  '2026-04-14': [{ meal: 'breakfast', recipeId: 'granola-yogurt-bowl' }],
  '2026-04-16': [{ meal: 'dinner', recipeId: 'baked-chicken-salad' }],
  '2026-04-21': [{ meal: 'lunch', recipeId: 'avocado-toast' }],
  '2026-04-23': [{ meal: 'breakfast', recipeId: 'french-toast' }],
};

/**
 * The phone's last three months on the calendar, as someone would really cook: a routine (Sunday breakfast,
 * Tuesday and Thursday dinner, Saturday lunch), each week planned on its Sunday. Four weeks with no cooking
 * (one planned but not cooked); after each, a new plan and a comeback meal. Some meals were planned but
 * never marked done (slips): they don't count as cooked. Weeks back from this week; weekday 0 = Sunday.
 * Meals the user said they skipped carry the reason; Thursday dinners get skipped for "No time" (a pattern).
 * Three Tuesday dinners were moved to Wednesday (the last number: the weekday it was planned on).
 * In Meal Ideas this gives four of each: Go-to (granola, pesto, chicken salad, avocado: cooked 3–4 times),
 * Back-on-it (cucumber sandwich, butter chicken, roasted veggie salad, skewers) and Enjoyed (once, liked).
 */
type How = Feeling | 'not done' | { skipped: string };
const PAST: [weeksBack: number, weekday: number, MealTime, RecipeId, How, movedFrom?: number][] = [
  [12, 0, 'breakfast', 'granola-yogurt-bowl', 'good'],
  [12, 2, 'dinner', 'pesto-pasta', 'good'],
  [12, 4, 'dinner', 'baked-chicken-salad', 'good'],
  [12, 6, 'lunch', 'avocado-toast', 'love'],
  // Planned, then a busy week: nothing cooked (a break)
  [11, 0, 'breakfast', 'granola-yogurt-bowl', 'not done'],
  [11, 2, 'dinner', 'baked-chicken-salad', 'not done'],
  [10, 0, 'lunch', 'cucumber-sandwich', 'love'], // comeback
  [10, 3, 'dinner', 'pineapple-fried-rice', 'good', 2],
  [10, 4, 'dinner', 'pesto-pasta', 'okay'],
  [9, 0, 'breakfast', 'french-toast', 'love'],
  [9, 4, 'dinner', 'tomato-soup', 'disliked'],
  // Week 8: nothing planned
  [7, 0, 'breakfast', 'granola-yogurt-bowl', { skipped: 'Not hungry' }],
  [7, 2, 'dinner', 'butter-chicken-curry', 'love'], // comeback
  [7, 4, 'dinner', 'baked-chicken-salad', 'good'],
  [7, 6, 'lunch', 'avocado-toast', 'good'],
  [6, 0, 'breakfast', 'granola-yogurt-bowl', 'good'],
  [6, 3, 'dinner', 'bibimbap', 'good', 2],
  [6, 4, 'dinner', 'pesto-pasta', { skipped: 'No time' }],
  [5, 0, 'breakfast', 'shakshuka', 'love'],
  [5, 2, 'dinner', 'baked-chicken-salad', 'good'],
  [5, 4, 'dinner', 'pesto-pasta', { skipped: 'No time' }],
  [5, 6, 'lunch', 'avocado-toast', 'good'],
  // Week 4: nothing planned
  [3, 0, 'lunch', 'roasted-veggi-salad', 'good'], // comeback
  [3, 3, 'dinner', 'pesto-pasta', 'good', 2],
  [3, 4, 'dinner', 'baked-chicken-salad', { skipped: 'No time' }],
  // Week 2: away, nothing planned
  [1, 2, 'dinner', 'grilled-skewers', 'good'], // comeback
];

function pastPlans(): Record<DayKey, PlannedMeal[]> {
  const out: Record<DayKey, PlannedMeal[]> = {};
  const sunday = addDays(fromKey(TODAY), -fromKey(TODAY).getDay());
  for (const [weeksBack, weekday, meal, recipeId, how] of PAST) {
    const plannedOn = toKey(addDays(sunday, -7 * weeksBack));
    const day = toKey(addDays(sunday, -7 * weeksBack + weekday));
    const entry: PlannedMeal =
      how === 'not done'
        ? { meal, recipeId, plannedOn }
        : typeof how === 'object'
          ? { meal, recipeId, plannedOn, skipped: true, skipReason: how.skipped }
          : { meal, recipeId, plannedOn, done: true, feeling: how };
    (out[day] ??= []).push(entry);
  }
  return out;
}

export const PLANS: Record<DayKey, PlannedMeal[]> = {
  ...(FIXED_DAY ? {} : pastPlans()),
  ...Object.fromEntries(Object.entries(SEED).map(([day, meals]) => [seedDay(day), meals])),
};

/** What the user did to the seed plans, newest first: the Tuesday dinners moved to Wednesday, and a
 *  tomato soup planned then taken off twice (they didn't like it). Empty on the web's fixed calendar. */
export function seedHistory(): HistoryEntry[] {
  if (FIXED_DAY) return [];
  const sunday = addDays(fromKey(TODAY), -fromKey(TODAY).getDay());
  const dayOf = (weeksBack: number, weekday: number) => addDays(sunday, -7 * weeksBack + weekday);
  const at = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 18).getTime();
  const entries: HistoryEntry[] = [];
  for (const [weeksBack, weekday, meal, recipeId, , movedFrom] of PAST) {
    if (movedFrom == null) continue;
    entries.push({ at: at(dayOf(weeksBack, movedFrom)), kind: 'moved', recipeId, day: toKey(dayOf(weeksBack, movedFrom)), meal, toDay: toKey(dayOf(weeksBack, weekday)), toMeal: meal });
  }
  for (const weeksBack of [8, 4]) {
    const d = dayOf(weeksBack, 2);
    entries.push({ at: at(d), kind: 'removed', recipeId: 'tomato-soup', day: toKey(d), meal: 'dinner' });
  }
  return entries.sort((a, b) => b.at - a.at);
}
