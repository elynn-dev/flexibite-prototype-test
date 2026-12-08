import type { DayKey, MealTime, RecipeId } from '../data/types';

/** What the right-hand side panel of the web layout shows. */
export type WebPanel =
  /** move: the day and meal picked on the calendar to move it to (applied by Save). */
  | { kind: 'recipe'; recipeId: RecipeId; day: DayKey; move?: { day: DayKey; meal: MealTime } }
  | { kind: 'day'; day: DayKey }
  /** Create a plan: the draft lives in the shared state (state.draft). */
  | { kind: 'plan' }
  /** Join in (join-in / joining tabs) from the header button. */
  | { kind: 'join'; /** Straight to the joined group's check-in. */ checkIn?: boolean }
  /** Shopping list, from the grocery basket. */
  | { kind: 'cart' }
  | null;
