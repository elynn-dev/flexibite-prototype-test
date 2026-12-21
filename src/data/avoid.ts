import type { UserProfile } from '../state/plannerReducer';
import { RECIPES } from './recipes';
import type { RecipeId } from './types';

/**
 * What each allergy or dislike on the Profile screens rules out, as words looked for in a recipe's
 * ingredient names and its own name (lower case, whole words, a trailing s optional).
 * Anything the user typed in themselves is looked for as it is.
 */
const MATCHES: Record<string, string[]> = {
  // Allergies
  peanuts: ['peanut', 'peanut butter', 'satay'],
  'tree nuts': ['almond', 'walnut', 'cashew', 'pecan', 'hazelnut', 'pistachio', 'macadamia', 'pine nut', 'pesto'],
  milk: ['milk', 'cream', 'cream cheese', 'butter', 'cheese', 'parmesan', 'yogurt', 'greek yogurt'],
  eggs: ['egg', 'mayonnaise', 'french toast', 'shakshuka'],
  soy: ['soy', 'soy sauce', 'tofu', 'edamame', 'gochujang', 'miso'],
  wheat: ['wheat', 'flour', 'bread', 'white bread', 'pasta', 'noodle', 'couscous', 'gochujang'],
  fish: ['fish', 'salmon', 'tuna', 'cod', 'anchovy', 'sardine', 'fish sauce'],
  shellfish: ['prawn', 'shrimp', 'crab', 'lobster', 'mussel', 'clam', 'oyster', 'scallop'],
  sesame: ['sesame', 'sesame seeds', 'tahini'],
  // Dislikes
  mushrooms: ['mushroom'],
  olives: ['olive'], // whole word, so Olive Oil (an oil) is not "olive"
  cilantro: ['cilantro', 'coriander'],
  onions: ['onion'],
  eggplant: ['eggplant', 'aubergine'],
  seafood: ['fish', 'salmon', 'tuna', 'prawn', 'shrimp', 'crab', 'lobster', 'mussel', 'clam', 'squid'],
  'spicy food': ['chili', 'chilli', 'gochujang', 'jalapeno', 'sriracha', 'curry powder'],
  'bitter foods': ['kale', 'radicchio', 'endive', 'bitter melon'],
  liver: ['liver'],
  tofu: ['tofu'],
};

const words = (term: string) => MATCHES[term.toLowerCase().trim()] ?? [term.toLowerCase().trim()];

/** A word as a whole word, with or without a trailing s ("egg" finds "Eggs" but not "Eggplant"). */
const has = (text: string, word: string) =>
  new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/s$/, '')}s?\\b`).test(text);

/** "olive" must not catch "olive oil". */
const OILS = /\b(olive|vegetable|sesame) oil\b/g;

/** The allergies and dislikes this recipe runs into, empty when it's fine to suggest. */
export function conflicts(profile: Pick<UserProfile, 'allergies' | 'dislikes'>, id: RecipeId): string[] {
  const r = RECIPES[id];
  const text = [r.name, ...r.ingredients.map((i) => i.name)].join(' | ').toLowerCase();
  const olivesText = text.replace(OILS, '');
  return [...profile.allergies, ...profile.dislikes].filter((term) =>
    words(term).some((w) => has(term.toLowerCase() === 'olives' ? olivesText : text, w)),
  );
}

/** What each diet leaves out, as words looked for in a recipe's ingredients. A diet not listed rules nothing out. */
const MEAT = ['chicken', 'beef', 'pork', 'lamb', 'bacon', 'sausage', 'ham', 'turkey', 'duck', 'steak', 'meat'];
const SEA = ['fish', 'salmon', 'tuna', 'cod', 'prawn', 'shrimp', 'crab', 'lobster', 'squid'];
const ANIMAL = ['milk', 'cream', 'cream cheese', 'butter', 'cheese', 'parmesan', 'yogurt', 'egg', 'honey'];
const CARBS = ['bread', 'white bread', 'rice', 'pasta', 'noodle', 'oats', 'rolled oats', 'sugar', 'flour', 'pineapple', 'banana'];
const DIETS: Record<string, string[]> = {
  vegetarian: [...MEAT, ...SEA],
  vegan: [...MEAT, ...SEA, ...ANIMAL],
  pescatarian: MEAT,
  keto: CARBS,
  'low-carb': CARBS,
};

/** Whether a recipe fits a diet (the ingredient names are checked, as for allergies). */
export function fitsDiet(diet: string | undefined, id: RecipeId): boolean {
  const out = DIETS[(diet ?? '').toLowerCase().trim()];
  if (!out) return true;
  const text = RECIPES[id].ingredients.map((i) => i.name).join(' | ').toLowerCase();
  return !out.some((w) => has(text, w));
}

/** Minutes to cook, from the recipe's "20min to cook" tag (none = unknown). */
export function prepMinutes(id: RecipeId): number | null {
  const m = RECIPES[id].info.join(' ').match(/(\d+)\s*min/i);
  return m ? Number(m[1]) : null;
}

/** Safe to suggest: no allergy, nothing the user dislikes, and it fits their diet. */
export function suits(profile: Pick<UserProfile, 'allergies' | 'dislikes'> & { diet?: string }, id: RecipeId): boolean {
  return conflicts(profile, id).length === 0 && fitsDiet(profile.diet, id);
}
