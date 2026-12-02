import type { DayKey, RecipeId } from '../data/types';

/** What the right-hand side panel of the web layout shows. */
export type WebPanel =
  | { kind: 'recipe'; recipeId: RecipeId; day: DayKey }
  | { kind: 'day'; day: DayKey }
  /** Create a plan: the draft lives in the shared state (state.draft). */
  | { kind: 'plan' }
  /** Join in (join-in / joining tabs) from the header button. */
  | { kind: 'join' }
  | null;
