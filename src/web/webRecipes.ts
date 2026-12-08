import { RECIPES } from '../data/recipes';
import type { DayKey, ImageCrop, PlannedMeal, Recipe, RecipeId, RecipeIngredient } from '../data/types';
import tomatoSoupSquare from '../assets/images/web-similar-2.jpg';
import bibimbapSquare from '../assets/images/web-similar-3.jpg';

/** The "card-detail panel" frames: tags and steps are still placeholders in Figma. */
const INFO = ['Go-to meal', '20min to cook', '234kcal'];
const STEPS = [
  { text: '1. Lorem ipsum dolor sit amet, sed adipiscing elit.' },
  { text: '2. Lorem ipsum dolor' },
  { text: '3. Lorem ipsum sit amet, consectetur' },
  { text: '4. Lorem ipsum sit amet, consectetur adipiscing.' },
];
const ingredients = (...list: [name: string, amount: number, unit: string][]): RecipeIngredient[] =>
  list.map(([name, amount, unit]) => ({ id: name, name, amount, unit }));
const panel = (id: RecipeId, list: RecipeIngredient[]): Recipe => ({
  ...RECIPES[id],
  info: INFO,
  photo: RECIPES[id].wide,
  steps: STEPS,
  ingredients: list,
});

/** Recipes as the web's recipe panels show them (the phone only has Avocado Toast's page). */
export const WEB_RECIPES: Record<RecipeId, Recipe> = {
  'avocado-toast': RECIPES['avocado-toast'],
  'granola-yogurt-bowl': panel(
    'granola-yogurt-bowl',
    ingredients(['Almond', 1, 'whole'], ['Rolled Oats', 1, 'whole'], ['Greek Yogurt', 2, 'whole'], ['Salt', 1, 'ts'], ['Honey', 1, 'tbs']),
  ),
  'pineapple-fried-rice': panel(
    'pineapple-fried-rice',
    ingredients(['Pineapple', 1, 'can'], ['Carrot', 1, 'whole'], ['Onion', 1, 'Half'], ['Prawn', 1, 'Cup'], ['Vegetable Oil', 1, 'tbs']),
  ),
  'baked-chicken-salad': panel(
    'baked-chicken-salad',
    ingredients(['Avocado', 1, 'whole'], ['Chicken Breast', 1, 'whole'], ['Bell Tomato', 2, 'whole'], ['Kale', 1, 'ts'], ['Olive Oil', 1, 'tbs']),
  ),
  'french-toast': panel(
    'french-toast',
    ingredients(['White Bread', 2, 'Pieces'], ['Egg', 1, 'whole'], ['Milk', 1, 'cup'], ['Salt', 1, 'ts'], ['Butter', 1, 'tbs'], ['Sugar', 1, 'ts']),
  ),
  // No recipe panel in Figma yet, so no ingredients.
  'grilled-skewers': panel('grilled-skewers', []),
  'roasted-veggi-salad': panel('roasted-veggi-salad', []),
  'pesto-pasta': panel('pesto-pasta', []),
  'cucumber-sandwich': panel('cucumber-sandwich', []),
  'bibimbap': panel('bibimbap', []),
  'butter-chicken-curry': panel('butter-chicken-curry', []),
  'tomato-soup': panel('tomato-soup', []),
  'rainbow-salad': panel('rainbow-salad', []),
  'shakshuka': panel('shakshuka', []),
};

/** The meals planned on the calendar in Figma "L1 · Home". */
export const WEB_PLANS: Record<DayKey, PlannedMeal[]> = {
  '2026-04-03': [
    { meal: 'breakfast', recipeId: 'granola-yogurt-bowl', done: true },
    { meal: 'dinner', recipeId: 'baked-chicken-salad', done: true },
  ],
  '2026-04-06': [{ meal: 'breakfast', recipeId: 'french-toast' }],
  '2026-04-08': [
    { meal: 'breakfast', recipeId: 'granola-yogurt-bowl' },
    { meal: 'lunch', recipeId: 'avocado-toast' },
    { meal: 'dinner', recipeId: 'pineapple-fried-rice' },
  ],
  '2026-04-14': [{ meal: 'breakfast', recipeId: 'granola-yogurt-bowl' }],
  '2026-04-16': [{ meal: 'dinner', recipeId: 'baked-chicken-salad' }],
  '2026-04-21': [{ meal: 'lunch', recipeId: 'avocado-toast' }],
  '2026-04-23': [{ meal: 'breakfast', recipeId: 'french-toast' }],
};

/** A recipe on the home shelf (Figma recipe-list): planned at `meal` when dropped (or the day's first
 *  free meal). Its spine shows when it was last had (`last`) and has its own Figma colour and lean. */
export interface ShelfRecipe extends PlannedMeal {
  last: DayKey;
  color: string;
  /** Degrees, clockwise. */
  tilt?: number;
  /** A dark spine: its text is light (Figma: Text/default on the web, Neutral/300 on mobile). */
  light?: boolean;
}

/** Figma "recommendation" → recipe-list: the menu's lists, each an auto layout of spines
 *  (enjoyed-meals-container, back-on-it-meals, go-to-meals) with its Figma gap; `inner` is the nested
 *  "container" holding its first `count` spines. `openGap` is the same gap in L1 · Home-expand, where
 *  every recipe faces out. */
export const RECOMMENDED: {
  label: string;
  recipes: ShelfRecipe[];
  gap: number;
  openGap: number;
  inner?: { count: number; gap: number; openGap: number };
}[] = [
  {
    label: 'Enjoyed Meals',
    gap: 6,
    openGap: 2,
    recipes: [
      { recipeId: 'avocado-toast', meal: 'lunch', last: '2026-04-21', color: 'var(--secondary-warm-light)', tilt: 6 },
      { recipeId: 'roasted-veggi-salad', meal: 'lunch', last: '2026-03-28', color: 'var(--neutral-300)' },
      { recipeId: 'baked-chicken-salad', meal: 'dinner', last: '2026-04-16', color: 'var(--secondary-warm-light)', tilt: -4 },
      { recipeId: 'rainbow-salad', meal: 'lunch', last: '2026-03-30', color: 'var(--green-300)', light: true },
    ],
  },
  {
    label: 'Back-on-it Meals',
    gap: 0,
    openGap: 2,
    inner: { count: 2, gap: 2, openGap: 0 },
    recipes: [
      { recipeId: 'butter-chicken-curry', meal: 'dinner', last: '2026-03-12', color: 'var(--green-200)', tilt: -7, light: true },
      { recipeId: 'tomato-soup', meal: 'lunch', last: '2026-03-18', color: 'var(--blue-300)', light: true },
      { recipeId: 'pesto-pasta', meal: 'dinner', last: '2026-03-05', color: 'var(--error-100)' },
      { recipeId: 'granola-yogurt-bowl', meal: 'breakfast', last: '2026-04-14', color: 'var(--orange-150)' },
    ],
  },
  {
    label: 'Go-to Meals',
    gap: 0,
    openGap: 2,
    inner: { count: 3, gap: 2, openGap: 2 },
    recipes: [
      { recipeId: 'pineapple-fried-rice', meal: 'dinner', last: '2026-04-08', color: 'var(--orange-300)', light: true },
      { recipeId: 'shakshuka', meal: 'breakfast', last: '2026-03-29', color: 'var(--accent-orange-100)', tilt: 5 },
      { recipeId: 'bibimbap', meal: 'dinner', last: '2026-03-25', color: 'var(--green-100)' },
      { recipeId: 'french-toast', meal: 'breakfast', last: '2026-04-23', color: 'var(--secondary-warm-light)' },
    ],
  },
];

/** The square photos, as in the Figma "recipe-1:1" image styles. Bibimbap and Tomato Soup have Figma's
 *  saturation and temperature adjustments, so they're exported from Figma already square, with the
 *  adjustments in. Baked Chicken Salad uses its full photo here. */
const SQUARE: Partial<Record<RecipeId, { image: string; crop?: ImageCrop }>> = {
  'avocado-toast': { image: RECIPES['avocado-toast'].image },
  'bibimbap': { image: bibimbapSquare },
  'tomato-soup': { image: tomatoSoupSquare },
  'baked-chicken-salad': {
    image: RECIPES['baked-chicken-salad'].wide.image,
    crop: { width: 140.1, height: 210.15, left: -24.39, top: -89.76 },
  },
  'rainbow-salad': {
    image: RECIPES['rainbow-salad'].image,
    crop: { width: 175.39, height: 117, left: -37.69, top: -8.5 },
  },
};

/** The photo of a recipe's square card (Avocado Toast is centred there, unlike on its other cards). */
export const squareImage = (id: RecipeId) => SQUARE[id]?.image ?? RECIPES[id].image;
export const squareCrop = (id: RecipeId) => (SQUARE[id] ? SQUARE[id].crop : RECIPES[id].cardCrop);
