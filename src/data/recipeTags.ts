import type { RecipeId } from './types';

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
};
