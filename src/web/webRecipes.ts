import { PLANS } from '../data/plans';
import { RECIPES } from '../data/recipes';
import type { DayKey, PlannedMeal, Recipe, RecipeId } from '../data/types';

/** The "card-detail panel" frames: steps, ingredients and tags are the recipe's own (as on the phone). */
const panel = (id: RecipeId): Recipe => ({ ...RECIPES[id], photo: RECIPES[id].wide });

/** Recipes as the web's recipe panels show them. */
export const WEB_RECIPES: Record<RecipeId, Recipe> = {
  'avocado-toast': RECIPES['avocado-toast'],
  'granola-yogurt-bowl': panel('granola-yogurt-bowl'),
  'pineapple-fried-rice': panel('pineapple-fried-rice'),
  'baked-chicken-salad': panel('baked-chicken-salad'),
  'french-toast': panel('french-toast'),
  'grilled-skewers': panel('grilled-skewers'),
  'roasted-veggi-salad': panel('roasted-veggi-salad'),
  'pesto-pasta': panel('pesto-pasta'),
  'cucumber-sandwich': panel('cucumber-sandwich'),
  'bibimbap': panel('bibimbap'),
  'butter-chicken-curry': panel('butter-chicken-curry'),
  'tomato-soup': panel('tomato-soup'),
  'rainbow-salad': panel('rainbow-salad'),
  'shakshuka': panel('shakshuka'),
  'banana-oat-pancakes': panel('banana-oat-pancakes'),
  'baked-apple-almond-oats': panel('baked-apple-almond-oats'),
  'kale-omelette': panel('kale-omelette'),
  'honey-roasted-carrots': panel('honey-roasted-carrots'),
  'pumpkin-soup': panel('pumpkin-soup'),
  'lemon-butter-prawns': panel('lemon-butter-prawns'),
};

/** The calendar's meals: the same plans as the phone. */
export const WEB_PLANS = PLANS;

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
    label: 'Go-to Meals',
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
    label: 'Enjoyed Meals',
    gap: 0,
    openGap: 2,
    inner: { count: 2, gap: 2, openGap: 2 },
    recipes: [
      { recipeId: 'butter-chicken-curry', meal: 'dinner', last: '2026-03-12', color: 'var(--green-200)', tilt: -7, light: true },
      { recipeId: 'tomato-soup', meal: 'lunch', last: '2026-03-18', color: 'var(--blue-300)', light: true },
      { recipeId: 'pesto-pasta', meal: 'dinner', last: '2026-03-05', color: 'var(--error-100)' },
      { recipeId: 'granola-yogurt-bowl', meal: 'breakfast', last: '2026-04-14', color: 'var(--orange-150)' },
    ],
  },
  {
    label: 'Back-on-it Meals',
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

/** The square photos: each recipe's Figma "recipe-1:1" image style, exported square, so no crop. */
export const squareImage = (id: RecipeId) => RECIPES[id].thumb;
