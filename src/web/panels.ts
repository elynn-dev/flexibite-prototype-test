import type { DayKey, RecipeId } from '../data/types';

/** What the right-hand side panel of the web layout shows. */
export type WebPanel =
  | { kind: 'recipe'; recipeId: RecipeId; day: DayKey }
  | { kind: 'day'; day: DayKey }
  | null;
