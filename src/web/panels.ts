import type { DayKey, MealTime, RecipeId } from '../data/types';

/** What the right-hand side panel of the web layout shows. */
export type WebPanel =
  /** move: the day and meal picked on the calendar to move it to (applied by Save). */
  | { kind: 'recipe'; recipeId: RecipeId; day: DayKey; move?: { day: DayKey; meal: MealTime }; /** From a note on the Notes list: the page opens on its note. */ note?: boolean }
  | { kind: 'day'; day: DayKey }
  /** Create a plan: the draft lives in the shared state (state.draft). */
  /** replacing: a planned meal whose recipe is being swapped (opened from its search button). */
  | { kind: 'plan'; replacing?: { recipeId: RecipeId; day: DayKey; meal: MealTime } }
  /** "You may need" for the plan being made (state.shopReview), after Create a plan's Check what you need. */
  | { kind: 'needs' }
  /** Join in (join-in / joining tabs) from the header button. */
  | { kind: 'join'; /** Straight to the joined group's check-in. */ checkIn?: boolean; /** Opens on the joined group (a post was opened from a notification, or after sharing a log). */ group?: boolean }
  /** Shopping list, from the grocery basket. */
  | { kind: 'cart' }
  /** Food log of a past meal, from its LOG chip. */
  | { kind: 'log'; day: DayKey; meal: MealTime; recipeId: RecipeId }
  | null;

/** The screens that belong to the profile (the phone's own screen names). */
export const PROFILE_SCREENS = ['profile', 'profileSettings', 'profileDiet', 'profileAllergies'];
