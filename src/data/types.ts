export type MealTime = 'breakfast' | 'lunch' | 'dinner';

export const MEAL_TIMES: MealTime[] = ['breakfast', 'lunch', 'dinner'];

export const MEAL_LABEL: Record<MealTime, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
};

export type RecipeId = 'granola-yogurt-bowl' | 'avocado-toast' | 'pineapple-fried-rice' | 'baked-chicken-salad' | 'french-toast'
  | 'grilled-skewers' | 'roasted-veggi-salad' | 'pesto-pasta' | 'cucumber-sandwich'
  | 'bibimbap' | 'butter-chicken-curry' | 'tomato-soup' | 'rainbow-salad' | 'shakshuka'
  | 'banana-oat-pancakes' | 'baked-apple-almond-oats' | 'kale-omelette' | 'honey-roasted-carrots' | 'pumpkin-soup' | 'lemon-butter-prawns';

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
  /** The first tag under the title. */
  difficulty: 'Easy' | 'Medium' | 'Hard';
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
  /** The user said they didn't cook it (Skip on a today or past meal card). Only done meals count as cooked. */
  skipped?: boolean;
  /** Why: what got in the way (No time, Not hungry, Ate out, No ingredients, Other). */
  skipReason?: string;
  /** The day it was put on the calendar. A comeback meal must come from a plan made after the last meal cooked. */
  plannedOn?: DayKey;
  /** How it went, picked on the phone's review slider (Figma "feeling" State). */
  feeling?: Feeling;
  /** The log sheet's note, photo (a small data URL) and whether it was shared to a group. */
  note?: string;
  photo?: string;
  shared?: boolean;
  /** What the review put on the pantry's "used" row, so the reset-button can take it back. */
  used?: UsedIngredient[];
  /** Servings for this meal. Missing = the recipe's saved servings. */
  servings?: number;
  /** Ingredient amounts edited for this meal, one serving's worth, by ingredient id. Missing = the recipe's. */
  amounts?: Record<string, number>;
}

/** One thing the user did to their plan, kept out of sight so the plan can later learn their habits.
 *  The plan only holds how things are now; this remembers how they got there. */
export interface HistoryEntry {
  /** When it happened (ms). */
  at: number;
  kind: 'added' | 'removed' | 'moved' | 'skipped' | 'cooked' | 'rated';
  recipeId: RecipeId;
  /** The day and meal time it was on (for 'moved', where it came from). */
  day: DayKey;
  meal: MealTime;
  /** 'moved': where it went. */
  toDay?: DayKey;
  toMeal?: MealTime;
  /** 'skipped': what got in the way. */
  reason?: string;
  /** 'rated': how it went. */
  feeling?: Feeling;
  /** The suggestion item that made this change (a confirmed suggestion), so the user's own changes can be told apart. */
  suggestionId?: string;
}

/** A place on the plan. */
export interface PlanSlot {
  day: DayKey;
  meal: MealTime;
}

/** One change the assistant proposes to the plan. It only proposes: nothing runs until the user confirms. */
export type SuggestedChange =
  | { kind: 'add'; recipeId: RecipeId; to: PlanSlot; servings?: number }
  | { kind: 'move'; recipeId: RecipeId; from: PlanSlot; to: PlanSlot }
  | { kind: 'swap'; recipeId: RecipeId; at: PlanSlot; toRecipeId: RecipeId }
  | { kind: 'remove'; recipeId: RecipeId; from: PlanSlot };

/** Why it was suggested. The app works `code` out from real data; the model only words `text`. */
export interface SuggestionReason {
  code: 'have-ingredients' | 'cooked-before' | 'rated-well' | 'quick' | 'easier' | 'back-on-it' | 'routine' | 'often-skipped' | 'busy-day' | 'free-day' | 'asked-for';
  /** The sentence shown to the user. */
  text: string;
}

/** What the user did with a suggestion. Only `dismissed` means "no"; `notChosen` (picked another) and `ignored`
 *  (never answered) are weak signals, so they are kept apart. */
export type SuggestionOutcome = 'pending' | 'accepted' | 'changed' | 'dismissed' | 'notChosen' | 'ignored';

export interface SuggestionItem {
  /** A swap: why our pick is the best one, in one sentence. */
  why?: string;
  id: string;
  change: SuggestedChange;
  reasons: SuggestionReason[];
  outcome: SuggestionOutcome;
  /** Only for 'changed': what was saved instead. */
  final?: SuggestedChange;
  /** A swap: other recipes that pass the same test (the next best, up to 3), each with its own reasons. */
  alternatives?: { recipeId: RecipeId; reasons: SuggestionReason[] }[];
}

/** Something the assistant offered: "pickOne" = 2–3 alternatives for one slot, "together" = a plan for several days. */
export interface SuggestionOffer {
  id: string;
  /** When it was shown (ms). */
  at: number;
  answeredAt?: number;
  mode: 'pickOne' | 'together';
  items: SuggestionItem[];
}

/** A group post the user bookmarked: it shows on Profile → Saved. `id` is the feed post's id. */
export interface SavedPost {
  id: string;
  /** When it was saved (ms). */
  at: number;
}

/** A post the user shared to the group from the Log sheet (shown at the top of the group feed). */
export interface GroupPost {
  id: string;
  /** The meal brought into the post (Create a post → Bring meal history); a post can be just a photo or note. */
  recipeId?: RecipeId;
  meal?: MealTime;
  day?: DayKey;
  feeling?: Feeling;
  /** Where it was posted. */
  group?: 'general' | 'home-cooking';
  note?: string;
  photo?: string;
  /** When it was shared (ms). */
  at: number;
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
  /** Shown in red, with the green "New" badge, after the item was just added or its amount changed. */
  highlight?: boolean;
  /** When it was last added or changed (ms); Sort → Recently updated puts these first. */
  updatedAt?: number;
}

export interface UsedIngredient {
  name: string;
  quantity: number;
  /** Missing means whole. */
  unit?: string;
  /** When it was last added to the row (ms); it drops off after USED_FOR_MS. */
  at?: number;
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
