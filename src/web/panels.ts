import type { DayKey, RecipeId } from '../data/types';

/** What the right-hand side panel of the web layout shows. */
export type WebPanel =
  /** newDay: the day picked on the calendar to move the meal to (applied by Save). */
  | { kind: 'recipe'; recipeId: RecipeId; day: DayKey; newDay?: DayKey }
  | { kind: 'day'; day: DayKey }
  /** Create a plan: the draft lives in the shared state (state.draft). */
  | { kind: 'plan' }
  /** Join in (join-in / joining tabs) from the header button. */
  | { kind: 'join' }
  | null;
