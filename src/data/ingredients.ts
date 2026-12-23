import type { CSSProperties } from 'react';
// Figma Components → Ingredients: one photo per ingredient (1024px). Each sits on its
// ingredient colour style (#D1C0BB, var(--ingredient-bg)).
// Keyed by the recipe ingredient id (file name).
const PHOTOS = import.meta.glob<string>('../assets/ingredients/photos/*.jpg', { eager: true, import: 'default' });

/** Photo for a recipe ingredient id, e.g. 'olive-oil' or 'chicken-breast'. */
export function ingredientPhoto(id: string): string | undefined {
  return PHOTOS[`../assets/ingredients/photos/${id}.jpg`];
}

// The same ingredients with no background (Figma colour styles ingredients-no-background), for the chips.
// The styles cover 13 of them; the rest are cut out of the photos above.
const CUTOUTS = import.meta.glob<string>('../assets/ingredients/no-bg/*.png', { eager: true, import: 'default' });

/** These seven files are the styles' source pictures, so each takes its Figma crop; the others fill the box as they are. */
const zoom = (width: string, left: string, top: string): CSSProperties => ({ width, height: width, left, top });
const CROPS: Record<string, CSSProperties> = {
  avocado: zoom('137.14%', '-18.6%', '-18.53%'),
  bread: zoom('117.79%', '-5.49%', '-8.89%'),
  carrot: zoom('121.77%', '-6.12%', '-7.48%'),
  egg: zoom('137.74%', '-18.88%', '-14.11%'),
  lemon: { top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' },
  onion: zoom('131.56%', '-15.81%', '-11.7%'),
  tomato: zoom('134.01%', '-17%', '-12.24%'),
};

/** No-background picture and its crop for a pantry or recipe name ("Eggs", "Olive Oil"). */
export function ingredientCutout(name: string): { src?: string; crop?: CSSProperties } {
  const full = name.trim().toLowerCase().replace(/\s+/g, '-');
  const id = [full, full.replace(/s$/, '')].find((i) => CUTOUTS[`../assets/ingredients/no-bg/${i}.png`]);
  return id ? { src: CUTOUTS[`../assets/ingredients/no-bg/${id}.png`], crop: CROPS[id] ?? zoom('100%', '0', '0') } : {};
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

