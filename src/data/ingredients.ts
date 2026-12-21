// Figma Components → Ingredients: one photo per ingredient (1024px). Each sits on its
// ingredient colour style (#D1C0BB, var(--ingredient-bg)).
import apple from '../assets/ingredients/photos/apple.jpg';
import avocado from '../assets/ingredients/photos/avocado.jpg';
import banana from '../assets/ingredients/photos/banana.jpg';
import bread from '../assets/ingredients/photos/bread.jpg';
import carrot from '../assets/ingredients/photos/carrot.jpg';
import egg from '../assets/ingredients/photos/egg.jpg';
import eggplant from '../assets/ingredients/photos/eggplant.jpg';
import lemon from '../assets/ingredients/photos/lemon.jpg';
import oliveOil from '../assets/ingredients/photos/olive-oil.jpg';
import onion from '../assets/ingredients/photos/onion.jpg';
import pumpkin from '../assets/ingredients/photos/pumpkin.jpg';
import salt from '../assets/ingredients/photos/salt.jpg';
import tomato from '../assets/ingredients/photos/tomato.jpg';

// Photos for the newer ingredients, keyed by the recipe ingredient id (file name).
const PHOTOS = import.meta.glob<string>('../assets/ingredients/photos/*.jpg', { eager: true, import: 'default' });

/** Photo for a recipe ingredient id, e.g. 'olive-oil' or 'chicken-breast'. */
export function ingredientPhoto(id: string): string | undefined {
  return PHOTOS[`../assets/ingredients/photos/${id}.jpg`];
}

/** Photo for a pantry name ("Eggs", "Olive Oil"). */
export function usedPhoto(name: string): string | undefined {
  const id = name.trim().toLowerCase().replace(/\s+/g, '-');
  return ingredientPhoto(id) ?? ingredientPhoto(id.replace(/s$/, ''));
}

/** Units of things you can count (eggs, apples, a can of pineapple). Anything measured by the spoon or cup
 *  (honey, oil, salt, rice…) is a staple instead: the pantry keeps a level, not a count. */
const COUNTED_UNITS = ['', 'whole', 'bunch', 'tray', 'can', 'loaf', 'half', 'pieces'];
export const isCountedUnit = (unit: string) => COUNTED_UNITS.includes(unit.trim().toLowerCase());

export interface CatalogIngredient {
  name: string;
  image: string;
  unit: string;
}

/** Everything that can be added to the pantry, A–Z: one entry per photo in Figma's Ingredients section. */
const CATALOG: [id: string, name: string, unit: string][] = [
  ['almond', 'Almond', 'cup'],
  ['apple', 'Apple', 'whole'],
  ['avocado', 'Avocado', 'whole'],
  ['banana', 'Banana', 'bunch'],
  ['basil', 'Basil', 'cup'],
  ['bell-pepper', 'Bell Pepper', 'whole'],
  ['bell-tomato', 'Bell Tomato', 'whole'],
  ['bread', 'Bread', 'whole'],
  ['broccoli', 'Broccoli', 'whole'],
  ['butter', 'Butter', 'tbs'],
  ['carrot', 'Carrot', 'whole'],
  ['chicken-breast', 'Chicken Breast', 'whole'],
  ['cream', 'Cream', 'cup'],
  ['cream-cheese', 'Cream Cheese', 'tbs'],
  ['cucumber', 'Cucumber', 'whole'],
  ['cumin', 'Cumin', 'ts'],
  ['curry-powder', 'Curry Powder', 'tbs'],
  ['egg', 'Egg', 'whole'],
  ['eggplant', 'Eggplant', 'whole'],
  ['gochujang', 'Gochujang', 'tbs'],
  ['greek-yogurt', 'Greek Yogurt', 'cup'],
  ['honey', 'Honey', 'tbs'],
  ['kale', 'Kale', 'cup'],
  ['lemon', 'Lemon', 'whole'],
  ['milk', 'Milk', 'cup'],
  ['mushroom', 'Mushroom', 'cup'],
  ['olive-oil', 'Olive Oil', 'tbs'],
  ['onion', 'Onion', 'whole'],
  ['parmesan', 'Parmesan', 'tbs'],
  ['parsley', 'Parsley', 'cup'],
  ['pasta', 'Pasta', 'cup'],
  ['pineapple', 'Pineapple', 'can'],
  ['prawn', 'Prawn', 'cup'],
  ['pumpkin', 'Pumpkin', 'whole'],
  ['red-cabbage', 'Red Cabbage', 'cup'],
  ['rice', 'Rice', 'cup'],
  ['rolled-oats', 'Rolled Oats', 'cup'],
  ['salt', 'Salt', 'ts'],
  ['sesame-seeds', 'Sesame Seeds', 'ts'],
  ['spinach', 'Spinach', 'cup'],
  ['sugar', 'Sugar', 'ts'],
  ['tomato', 'Tomato', 'whole'],
  ['vegetable-oil', 'Vegetable Oil', 'tbs'],
  ['white-bread', 'White Bread', 'whole'],
];

export const INGREDIENT_CATALOG: CatalogIngredient[] = CATALOG.map(([id, name, unit]) => ({
  name,
  unit,
  image: ingredientPhoto(id) ?? '',
}));

/** A catalog ingredient by its id ('olive-oil'): what a recipe's meal can add. */
export const catalogById = (id: string): { id: string; name: string; unit: string } | undefined => {
  const c = CATALOG.find(([cid]) => cid === id);
  return c && { id: c[0], name: c[1], unit: c[2] };
};

export const INGREDIENT_PHOTO = { apple, avocado, banana, bread, carrot, egg, eggplant, lemon, oliveOil, onion, pumpkin, salt, tomato };
