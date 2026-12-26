import type { PantryItem, UsedIngredient } from './types';
import { ingredientPhoto } from './ingredients';

const img = (id: string) => ingredientPhoto(id) ?? '';

/**
 * What's in the pantry when the app starts, as it would be on a real kitchen shelf for the seed plan
 * (granola bowls, avocado toast, pineapple fried rice, chicken salad, French toast in the next two weeks):
 * the staples are there, a few fresh things have run short, and some meals need a shop.
 * Short for the plan: Avocado (have 1, need 3), Bread (1 of 2), Bell Tomato (1 of 2), Eggs (4 of 5),
 * Pineapple (none), Chicken Breast (not here). Plus things that aren't for the plan
 * (banana, lemon, apples, pumpkin), as in any kitchen.
 */
export const INITIAL_PANTRY: PantryItem[] = [
  // Storage
  { name: 'Onion', quantity: 2, unit: 'whole', image: img('onion'), location: 'storage', shelf: 'Top' },
  { name: 'Avocado', quantity: 1, unit: 'whole', image: img('avocado'), location: 'storage', shelf: 'Top' },
  { name: 'Banana', quantity: 1, unit: 'bunch', image: img('banana'), location: 'storage', shelf: 'Top' },
  { name: 'Bread', quantity: 1, unit: 'whole', image: img('bread'), location: 'storage', shelf: 'Middle' },
  { name: 'Bell Tomato', quantity: 1, unit: 'whole', image: img('bell-tomato'), location: 'storage', shelf: 'Middle' },
  { name: 'Lemon', quantity: 2, unit: 'whole', image: img('lemon'), location: 'storage', shelf: 'Middle' },
  { name: 'Pineapple', quantity: 0, unit: 'can', image: img('pineapple'), location: 'storage', shelf: 'Middle' },
  { name: 'Olive Oil', quantity: 0, level: 'plenty', unit: 'tbs', image: img('olive-oil'), location: 'storage', shelf: 'Bottom' },
  { name: 'Salt', quantity: 0, level: 'plenty', unit: 'ts', image: img('salt'), location: 'storage', shelf: 'Bottom' },
  { name: 'Sugar', quantity: 0, level: 'plenty', unit: 'ts', image: img('sugar'), location: 'storage', shelf: 'Bottom' },
  { name: 'Rolled Oats', quantity: 0, level: 'plenty', unit: 'cup', image: img('rolled-oats'), location: 'storage', shelf: 'Bottom' },
  { name: 'Honey', quantity: 0, level: 'low', unit: 'tbs', image: img('honey'), location: 'storage', shelf: 'Bottom' },
  { name: 'Almond', quantity: 0, level: 'plenty', unit: 'cup', image: img('almond'), location: 'storage', shelf: 'Bottom' },
  { name: 'Vegetable Oil', quantity: 0, level: 'low', unit: 'tbs', image: img('vegetable-oil'), location: 'storage', shelf: 'Bottom' },
  // Fridge
  { name: 'Eggs', quantity: 4, unit: 'whole', image: img('egg'), location: 'fridge', shelf: 'Top' },
  { name: 'Milk', quantity: 0, level: 'plenty', unit: 'cup', image: img('milk'), location: 'fridge', shelf: 'Top' },
  { name: 'Greek Yogurt', quantity: 0, level: 'low', unit: 'cup', image: img('greek-yogurt'), location: 'fridge', shelf: 'Top' },
  { name: 'Butter', quantity: 0, level: 'plenty', unit: 'tbs', image: img('butter'), location: 'fridge', shelf: 'Middle' },
  { name: 'Carrot', quantity: 3, unit: 'whole', image: img('carrot'), location: 'fridge', shelf: 'Middle' },
  { name: 'Kale', quantity: 0, level: 'low', unit: 'cup', image: img('kale'), location: 'fridge', shelf: 'Middle' },
  { name: 'Apple', quantity: 3, unit: 'whole', image: img('apple'), location: 'fridge', shelf: 'Bottom' },
  { name: 'Pumpkin', quantity: 1, unit: 'whole', image: img('pumpkin'), location: 'fridge', shelf: 'Bottom' },
  // Freezer
  { name: 'Prawn', quantity: 0, level: 'plenty', unit: 'cup', image: img('prawn'), location: 'freezer', shelf: 'Top' },
];

/** Waiting to be taken off the pantry: what the last cooked meal (grilled skewers) used that the pantry counts. */
export const INITIAL_USED: UsedIngredient[] = [{ name: 'Onion', quantity: 1, at: Date.now() }];
