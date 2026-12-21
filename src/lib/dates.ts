import type { DayKey } from '../data/types';

export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const WEEKDAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const pad = (n: number) => String(n).padStart(2, '0');

/** The day the seed data (plans, past meals) was written around: Tuesday, April 7, 2026. */
const SEED_TODAY = '2026-04-07';

/** Today. The phone uses the real date; the web page sets its own fixed day (web.html: April 8,
 *  as Figma's web calendar underlines it). */
const FIXED_TODAY = document.documentElement.dataset.today;
/** The web page runs on a fixed day; the phone on the real date. */
export const FIXED_DAY = FIXED_TODAY != null;
const now = new Date();
export const TODAY: DayKey =
  FIXED_TODAY ?? `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

/** Moves a seed date by as many days as today is from SEED_TODAY, so the seed plans and history sit
 *  around today the way they sat around April 7. With a fixed day (web) nothing moves. */
export function seedDay(key: DayKey): DayKey {
  if (FIXED_TODAY) return key;
  return fromDayNumber(dayNumber(key) + dayNumber(TODAY) - dayNumber(SEED_TODAY));
}

/** The calendar shows today's month, starting on the Sunday on or before the 1st. */
const todayDate = new Date(Number(TODAY.slice(0, 4)), Number(TODAY.slice(5, 7)) - 1, Number(TODAY.slice(8, 10)));
export const CALENDAR_MONTH = todayDate.getMonth(); // 0-based
const firstOfMonth = new Date(todayDate.getFullYear(), CALENDAR_MONTH, 1);
export const CALENDAR_START = new Date(firstOfMonth.getFullYear(), CALENDAR_MONTH, 1 - firstOfMonth.getDay());
/** As many weeks as the month needs (5, or 6 when it starts late in the week). */
export const CALENDAR_WEEKS = Math.ceil(
  (firstOfMonth.getDay() + new Date(todayDate.getFullYear(), CALENDAR_MONTH + 1, 0).getDate()) / 7,
);

export function toKey(d: Date): DayKey {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromKey(key: DayKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** Whole days since 1970 — handy for "every N days" maths. */
export function dayNumber(key: DayKey): number {
  const d = fromKey(key);
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
}

export function fromDayNumber(n: number): DayKey {
  const d = new Date(n * 864e5);
  return toKey(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/** All days shown in the month grid, grouped into weeks. */
export function calendarWeeks(weeks = CALENDAR_WEEKS): Date[][] {
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => addDays(CALENDAR_START, w * 7 + i)),
  );
}

/** The weeks (Sunday to Saturday) of the month that `key` is in: as many as the month needs. */
export function monthWeeks(key: DayKey): Date[][] {
  const d = fromKey(key);
  const first = new Date(d.getFullYear(), d.getMonth(), 1);
  const start = addDays(first, -first.getDay());
  const count = Math.ceil((first.getDay() + new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()) / 7);
  return Array.from({ length: count }, (_, w) => Array.from({ length: 7 }, (_, i) => addDays(start, w * 7 + i)));
}

/** The week (Sunday to Saturday) that `key` is in. */
export function weekOf(key: DayKey): Date[] {
  const d = fromKey(key);
  return Array.from({ length: 7 }, (_, i) => addDays(d, i - d.getDay()));
}

/** The 1st of the month `n` months after the one `key` is in (n can be negative). */
export function monthStart(key: DayKey, n = 0): DayKey {
  const d = fromKey(key);
  return toKey(new Date(d.getFullYear(), d.getMonth() + n, 1));
}

/** Every day in the 5-week grid, as keys. */
export function calendarDays(): DayKey[] {
  return calendarWeeks().flat().map(toKey);
}

export function weekIndexOf(key: DayKey): number {
  const weeks = calendarWeeks();
  const i = weeks.findIndex((week) => week.some((d) => toKey(d) === key));
  return Math.max(0, i);
}

export function weekdayName(key: DayKey): string {
  return WEEKDAY_NAMES[fromKey(key).getDay()];
}

/** "Apr 8" */
export function shortLabel(key: DayKey): string {
  const d = fromKey(key);
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
}

/** "04.08 Wed" — used on date chips. */
export function chipLabel(key: DayKey): string {
  const d = fromKey(key);
  return `${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${WEEKDAY_NAMES[d.getDay()].slice(0, 3)}`;
}

/** "Apr. 08" — used on the weekly calendar column headers. */
export function weeklyHeader(key: DayKey): string {
  const d = fromKey(key);
  return `${MONTH_SHORT[d.getMonth()]}. ${pad(d.getDate())}`;
}

/** "Apr 8, Wednesday" */
export function longLabel(key: DayKey): string {
  return `${shortLabel(key)}, ${weekdayName(key)}`;
}

/** "14th", "1st", "22nd": the day of the month as an ordinal. */
export function ordinalDay(day: DayKey): string {
  const n = fromKey(day).getDate();
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
  return `${n}${suffix}`;
}
