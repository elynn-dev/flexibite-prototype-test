import type { MealTime, RecipeId } from './types';

/** What a meal is like to eat, for "Something I'm in the mood for" (Rearrange my plans). Not shown on the recipe page. */
export type FoodMood = 'sweet' | 'savory' | 'warm' | 'fresh' | 'light' | 'filling';

export const RECIPE_MOODS: Record<RecipeId, FoodMood[]> = {
  'granola-yogurt-bowl': ['sweet', 'fresh'],
  'avocado-toast': ['savory', 'fresh', 'light'],
  'pineapple-fried-rice': ['sweet', 'savory', 'warm', 'filling'],
  'baked-chicken-salad': ['savory', 'fresh'],
  'french-toast': ['sweet', 'warm'],
  'grilled-skewers': ['savory', 'warm'],
  'roasted-veggi-salad': ['savory', 'fresh', 'light'],
  'pesto-pasta': ['savory', 'warm', 'filling'],
  'cucumber-sandwich': ['savory', 'fresh', 'light'],
  bibimbap: ['savory', 'warm', 'filling'],
  'butter-chicken-curry': ['savory', 'warm', 'filling'],
  'tomato-soup': ['savory', 'warm', 'light'],
  'rainbow-salad': ['savory', 'fresh', 'light'],
  shakshuka: ['savory', 'warm'],
  'banana-oat-pancakes': ['sweet', 'warm', 'filling'],
  'baked-apple-almond-oats': ['sweet', 'warm', 'filling'],
  'kale-omelette': ['savory', 'warm'],
  'honey-roasted-carrots': ['sweet', 'savory', 'warm'],
  'pumpkin-soup': ['savory', 'warm'],
  'lemon-butter-prawns': ['savory', 'warm'],
};

/** The meals a recipe suits, for suggestions. A meal the user has cooked it for counts too (see findMeals). */
export const RECIPE_MEALS: Record<RecipeId, MealTime[]> = {
  'granola-yogurt-bowl': ['breakfast'],
  'avocado-toast': ['breakfast', 'lunch'],
  'pineapple-fried-rice': ['lunch', 'dinner'],
  'baked-chicken-salad': ['lunch', 'dinner'],
  'french-toast': ['breakfast'],
  'grilled-skewers': ['dinner'],
  'roasted-veggi-salad': ['lunch', 'dinner'],
  'pesto-pasta': ['lunch', 'dinner'],
  'cucumber-sandwich': ['breakfast', 'lunch'],
  bibimbap: ['lunch', 'dinner'],
  'butter-chicken-curry': ['dinner'],
  'tomato-soup': ['lunch', 'dinner'],
  'rainbow-salad': ['lunch', 'dinner'],
  shakshuka: ['breakfast', 'lunch'],
  'banana-oat-pancakes': ['breakfast'],
  'baked-apple-almond-oats': ['breakfast'],
  'kale-omelette': ['breakfast', 'lunch', 'dinner'],
  'honey-roasted-carrots': ['lunch', 'dinner'],
  'pumpkin-soup': ['lunch', 'dinner'],
  'lemon-butter-prawns': ['dinner'],
};

/** The hashtags under a recipe's name on the For you cards. */
export const RECIPE_TAGS: Record<RecipeId, string[]> = {
  'granola-yogurt-bowl': ['#5mintocook', '#easy'],
  'avocado-toast': ['#easy', '#vegetarian'],
  'pineapple-fried-rice': ['#onepan', '#seafood'],
  'baked-chicken-salad': ['#highprotein', '#salad'],
  'french-toast': ['#easy', '#brunch'],
  'grilled-skewers': ['#grill', '#highprotein'],
  'roasted-veggi-salad': ['#easy', '#vegetarian'],
  'pesto-pasta': ['#batchcooking', '#easy'],
  'cucumber-sandwich': ['#nocook', '#vegetarian'],
  bibimbap: ['#ricebowl', '#batchcooking'],
  'butter-chicken-curry': ['#30mintocook', '#curry'],
  'tomato-soup': ['#batchcooking', '#vegetarian'],
  'rainbow-salad': ['#salad', '#vegetarian'],
  shakshuka: ['#onepan', '#vegetarian'],
  'banana-oat-pancakes': ['#15mintocook', '#brunch'],
  'baked-apple-almond-oats': ['#baked', '#brunch'],
  'kale-omelette': ['#25mintocook', '#vegetarian'],
  'honey-roasted-carrots': ['#roasted', '#vegetarian'],
  'pumpkin-soup': ['#onepan', '#vegetarian'],
  'lemon-butter-prawns': ['#onepan', '#seafood'],
};
