import { RECIPE_MOODS, type FoodMood } from './recipeTags';
import type { RecipeId } from './types';

/** What they're in the mood for (they pick any). It describes the food, not the feeling, as comfort is different for
 *  everyone: "A meal I love" is their own Love it! ratings, the rest are the recipes' tags (RECIPE_MOODS). */
export type Mood = FoodMood | 'love';

export const MOODS: { id: Mood; label: string }[] = [
  { id: 'sweet', label: 'Sweet' },
  { id: 'savory', label: 'Savory' },
  { id: 'warm', label: 'Warm' },
  { id: 'fresh', label: 'Fresh' },
  { id: 'light', label: 'Light' },
  { id: 'filling', label: 'Filling' },
  { id: 'love', label: 'A meal I love' },
];

/** The moods picked that this meal is. */
export const matchMoods = (meal: { id: RecipeId; loved: boolean }, moods: Mood[]): Mood[] =>
  moods.filter((x) => (x === 'love' ? meal.loved : RECIPE_MOODS[meal.id].includes(x)));
