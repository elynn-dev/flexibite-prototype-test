import { BREAK_DAYS, comebackMeals, type Eaten } from '../../data/history';
import type { DayKey, RecipeId } from '../../data/types';
import { RECIPES } from '../../data/recipes';
import { MONTH_LONG, TODAY, WEEKDAY_LETTERS, WEEKDAY_NAMES, addDays, dayNumber, fromKey, shortLabel, toKey } from '../../lib/dates';

/** Figma "Profile – Your month", worked out from what was actually eaten. */

/** "Your rhythm" looks at this many weeks up to the month's end (or today). */
const RHYTHM_WEEKS = 8;
/** Usual days show once cooking goes back this far (four weeks); before, Your rhythm is empty. */
const RHYTHM_MIN_DAYS = 28;

/** Shorter names in the collection, as in Figma. */
const SHORT_NAME: Partial<Record<RecipeId, string>> = {
  'granola-yogurt-bowl': 'Granola Bowl',
  'baked-chicken-salad': 'Chicken Salad',
};

/** coming-back → timeline: the month on a line, as drawn in Figma (day 1 at x 9, the last day at x 298). */
const LINE_START = 9;
const LINE_END = 298;

export interface Timeline {
  start: string;
  end: string;
  /** x of each day's centre. */
  x: (day: number) => number;
  /** x of the last day's centre, where the end date's right edge sits. */
  endX: number;
  /** Line pieces: solid while cooking, dashed over a break (and before the first meal). */
  lines: { from: number; to: number; cooking: boolean }[];
  /** Days cooked; `back` = came back after a break (orange ring, orange dot, orange date under the line). */
  cooked: { day: number; back: boolean; label: string }[];
}

export interface YourMonth {
  /** Planned meals this month (day passed) and how many of them were cooked. */
  plans: { cooked: number; planned: number };
  /** "April" */
  name: string;
  meals: number;
  dishes: number;
  /** How many times the user came back after a break this month. */
  comebacks: number;
  timeline: Timeline;
  collection: { recipeId: RecipeId; name: string; date: string; times: number }[];
  /** This month's comeback meal: cooked to come back after a break most often this month; null = none this month. */
  comeback: { recipeId: RecipeId; name: string; times: number; last: string } | null;
  /** Per weekday (Sun … Sat): weeks with cooking on that day, of the weeks cooked; `usual` = half or more. */
  rhythm: { letter: string; name: string; weeks: number; usual: boolean }[];
  cookedWeeks: number;
  /** Enough history for usual days (RHYTHM_MIN_DAYS since the first meal, and a usual day found); if not,
   *  Your rhythm shows its empty state. */
  rhythmReady: boolean;
}

/** The months to choose from: the current one back to the first month with a meal, newest first. */
export function monthsWithHistory(history: Eaten[]): DayKey[] {
  const first = history[0]?.day ?? TODAY;
  const out: DayKey[] = [];
  const d = fromKey(TODAY);
  for (let m = new Date(d.getFullYear(), d.getMonth(), 1); toKey(m) >= first.slice(0, 8) + '01'; m = new Date(m.getFullYear(), m.getMonth() - 1, 1)) {
    out.push(toKey(m));
  }
  return out;
}

/** Everything on Your month for the month starting on `month` (a "YYYY-MM-01" key); `planned` = every meal on the calendar. */
export function yourMonth(history: Eaten[], month: DayKey, planned: { day: DayKey; done: boolean }[] = []): YourMonth {
  const first = fromKey(month);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const last = toKey(new Date(first.getFullYear(), first.getMonth(), length));
  const upTo = last < TODAY ? last : TODAY;
  const inMonth = history.filter((e) => e.day >= month && e.day <= upTo);

  // Coming back: the first day of cooking after BREAK_DAYS or more off (the same rule as Back-on-it meals).
  const cookedDays = [...new Set(history.map((e) => e.day))].sort();
  const comebacks = comebackMeals(history);
  const isBack = (day: DayKey) => comebacks.some((e) => e.day === day);
  const monthDays = cookedDays.filter((d) => d >= month && d <= upTo);
  const cooked = monthDays.map((d) => ({ day: fromKey(d).getDate(), back: isBack(d), label: shortLabel(d) }));

  const x = (day: number) => LINE_START + ((day - 1) * (LINE_END - LINE_START)) / (length - 1);
  const lines: Timeline['lines'] = [];
  // From the 1st to the first meal: dashed only when that meal ends a break (or nothing was cooked before it).
  // A dashed line is a break (BREAK_DAYS or more with nothing cooked); the orange ring marks a comeback.
  const gap = (d: DayKey) => {
    const i = cookedDays.indexOf(d);
    return i > 0 ? dayNumber(d) - dayNumber(cookedDays[i - 1]) : Infinity;
  };
  if (cooked.length) lines.push({ from: 1, to: cooked[0].day, cooking: gap(monthDays[0]) < BREAK_DAYS });
  for (let i = 1; i < cooked.length; i++) lines.push({ from: cooked[i - 1].day, to: cooked[i].day, cooking: gap(monthDays[i]) < BREAK_DAYS });

  // Your plans: of the meals planned this month whose day has passed (or already done), how many were cooked.
  const due = planned.filter((p) => p.day >= month && p.day <= upTo && (p.day < TODAY || p.done));
  const plans = { cooked: due.filter((p) => p.done).length, planned: due.length };

  // Collection: each dish once, at the first time it was eaten this month, with how many times.
  const collection: YourMonth['collection'] = [];
  for (const e of inMonth) {
    const c = collection.find((p) => p.recipeId === e.recipeId);
    if (c) c.times += 1;
    else collection.push({ recipeId: e.recipeId, name: SHORT_NAME[e.recipeId] ?? RECIPES[e.recipeId].name, date: shortLabel(e.day), times: 1 });
  }

  // Comeback meal: of this month's comebacks, the meal cooked to come back most often (then the latest).
  // None this month = no data. Rhythm is as it stood at the month's end (today, for this month).
  const counts = new Map<RecipeId, { times: number; last: DayKey }>();
  for (const e of comebacks.filter((h) => h.day >= month && h.day <= upTo)) {
    const c = counts.get(e.recipeId);
    counts.set(e.recipeId, { times: (c?.times ?? 0) + 1, last: e.day });
  }
  const best = [...counts.entries()].sort(([, a], [, b]) => b.times - a.times || b.last.localeCompare(a.last))[0];
  const eatenBest = best ? history.filter((h) => h.recipeId === best[0] && h.day <= upTo) : [];
  const lastEaten = eatenBest[eatenBest.length - 1]?.day;

  // Rhythm: the last RHYTHM_WEEKS weeks (Sunday to Saturday) up to the month's end (or today).
  const endWeek = addDays(fromKey(upTo), -fromKey(upTo).getDay());
  const weeks = Array.from({ length: RHYTHM_WEEKS }, (_, i) => toKey(addDays(endWeek, -7 * i)));
  const weekOf = (day: DayKey) => toKey(addDays(fromKey(day), -fromKey(day).getDay()));
  const recent = history.filter((e) => e.day <= upTo && weeks.includes(weekOf(e.day)));
  const cookedWeeks = new Set(recent.map((e) => weekOf(e.day))).size;
  const rhythm = WEEKDAY_NAMES.map((name, wd) => {
    const n = new Set(recent.filter((e) => fromKey(e.day).getDay() === wd).map((e) => weekOf(e.day))).size;
    return { letter: WEEKDAY_LETTERS[wd], name, weeks: n, usual: cookedWeeks >= 2 && n >= 2 && n * 2 >= cookedWeeks };
  });

  return {
    plans,
    name: MONTH_LONG[first.getMonth()],
    meals: inMonth.length,
    dishes: collection.length,
    comebacks: cooked.filter((c) => c.back).length,
    timeline: {
      start: shortLabel(month),
      end: shortLabel(last),
      x,
      endX: LINE_END,
      lines,
      cooked,
    },
    collection,
    comeback: best
      ? { recipeId: best[0], name: RECIPES[best[0]].name, times: best[1].times, last: shortLabel(lastEaten) }
      : null,
    rhythm,
    cookedWeeks,
    rhythmReady: !!history[0] && dayNumber(upTo) - dayNumber(history[0].day) >= RHYTHM_MIN_DAYS && rhythm.some((d) => d.usual),
  };
}

/** once, twice, 3 times */
export function timesWord(n: number): string {
  return n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;
}
