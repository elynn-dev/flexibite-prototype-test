import { mealHistory } from '../../data/history';
import { MONTH_SHORT, TODAY, addDays, fromKey, monthStart, toKey } from '../../lib/dates';
import type { DayKey } from '../../data/types';
import type { PlannerState } from '../../state/plannerReducer';

/** "DEC.13" */
export const dayLabel = (key: DayKey) => {
  const d = fromKey(key);
  return `${MONTH_SHORT[d.getMonth()].toUpperCase()}.${String(d.getDate()).padStart(2, '0')}`;
};

const today = fromKey(TODAY);
const sunday = addDays(today, -today.getDay());

/** This week, Sunday to Saturday. */
export const WEEK_RANGE = `${dayLabel(toKey(sunday))} - ${dayLabel(toKey(addDays(sunday, 6)))}`;

/** How long the group runs: this month, 1st to 1st. */
export const GROUP_RANGE = `${dayLabel(monthStart(TODAY))}-${dayLabel(monthStart(TODAY, 1))}`;

export const GOAL = 3;

/** The days this week, up to today, with at least one meal cooked. A day counts once, however many meals. */
export function cookedDays(state: PlannerState): DayKey[] {
  const from = toKey(sunday);
  return [...new Set(mealHistory(state).map((m) => m.day))].filter((d) => d >= from && d <= TODAY);
}
