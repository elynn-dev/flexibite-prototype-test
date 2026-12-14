export type MealTime = 'breakfast' | 'lunch' | 'dinner';

export const MEAL_TIMES: MealTime[] = ['breakfast', 'lunch', 'dinner'];

export const MEAL_LABEL: Record<MealTime, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
};

export type RecipeId = 'granola-yogurt-bowl' | 'avocado-toast' | 'pineapple-fried-rice' | 'baked-chicken-salad' | 'french-toast'
  | 'grilled-skewers' | 'roasted-veggi-salad' | 'pesto-pasta' | 'cucumber-sandwich'
  | 'bibimbap' | 'butter-chicken-curry' | 'tomato-soup' | 'rainbow-salad' | 'shakshuka';

export type IngredientId = 'avocado' | 'bread' | 'egg' | 'olive-oil' | 'salt';

export interface RecipeIngredient {
  /** An IngredientId has its photo; any other id shows the plain ingredient colour. */
  id: string;
  name: string;
  /** Amount needed for one serving. */
  amount: number;
  unit: string;
}

export interface RecipeStep {
  text: string;
  /** Missing = the plain ingredient colour. */
  image?: string;
}

export interface ImageCrop {
  width: number;
  height: number;
  left: number;
  top: number;
}

export interface Recipe {
  id: RecipeId;
  name: string;
  /** Cooking time and calories under the title, e.g. "20min to cook", "234kcal". The meal-history tag ("Go-to meal") is added in front when it applies. */
  info: string[];
  /** Photo used on the horizontal meal card and the recipe page. */
  image: string;
  /** How Figma crops the photo inside square meal cards (percent of the card). */
  cardCrop?: ImageCrop;
  /** How Figma crops the photo inside the tall 124 × 164 cards. None = the photo just fills the card. */
  tallCrop?: ImageCrop;
  /** Figma "recipe 4:3" image style: the photo in calendar cells (percent of the box; no crop = centred). */
  wide: { image: string; crop?: ImageCrop };
  /** The photo on the recipe page, when it isn't just `image` filling its box. */
  photo?: { image: string; crop?: ImageCrop };
  /** Small square photo used in lists (meal ideas, plan builder, edit cards). */
  thumb: string;
  steps: RecipeStep[];
  ingredients: RecipeIngredient[];
}

/** A date written as YYYY-MM-DD. */
export type DayKey = string;

export interface PlannedMeal {
  meal: MealTime;
  recipeId: RecipeId;
  /** Ticked off on the web calendar (days that have passed). */
  done?: boolean;
  /** The user said they didn't cook it (no control for it yet: it needs a design). Only done meals count as cooked. */
  skipped?: boolean;
  /** The day it was put on the calendar. A comeback meal must come from a plan made after the last meal cooked. */
  plannedOn?: DayKey;
  /** How it went, picked on the phone's review slider (Figma "feeling" State). */
  feeling?: Feeling;
  /** What the review put on the pantry's "used" row, so the reset-button can take it back. */
  used?: UsedIngredient[];
}

/** Figma "rating-label" state, from the review slider's five stops (rate-1 … rate-5): Disliked, Meh, Okay, Good, Love it!. */
export type Feeling = 'disliked' | 'meh' | 'okay' | 'good' | 'love';

export interface PlanEntry extends PlannedMeal {
  day: DayKey;
}

export interface CartItem {
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
}

export type PantryLocation = 'storage' | 'fridge' | 'freezer';

/** The shelf an ingredient sits on; each shelf is one row of cards in the pantry. */
export type PantryShelf = 'Top' | 'Middle' | 'Bottom';

/** How much is left of a staple that isn't counted (honey, oil, salt, rice…). */
export type StockLevel = 'plenty' | 'low' | 'out';

export interface PantryItem {
  name: string;
  /** How many, for things that are counted. Unused (0) when level is set. */
  quantity: number;
  /** Set for staples: no count is kept, only Plenty / Low / Out. */
  level?: StockLevel;
  unit: string;
  image: string;
  location: PantryLocation;
  /** Missing means Top. */
  shelf?: PantryShelf;
  /** Shown in red after the amount was just changed. */
  highlight?: boolean;
}

export interface UsedIngredient {
  name: string;
  quantity: number;
  /** Missing means whole. */
  unit?: string;
}

export type ToastKind = 'hint' | 'ok' | 'fail';

export interface Toast {
  kind: ToastKind;
  text: string;
  /** Shows an undo button that restores the last deleted plan. */
  undo?: boolean;
  /** Hide the toast after this many milliseconds. */
  durationMs?: number;
  /** Days just changed (Edit plans → Done): their calendar cells show Figma "dates" mode=succeed while it's up. */
  days?: DayKey[];
}
