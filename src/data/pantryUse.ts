import { RECIPES } from './recipes';
import { catalogById, isCountedUnit } from './ingredients';
import { convertCount } from './units';
import type { PantryItem, RecipeId, RecipeIngredient, StockLevel, UsedIngredient } from './types';

/** Kinds of the same thing: any bread will do for French toast. */
const SAME: Record<string, string> = { 'white bread': 'bread' };
/** Pantry and recipe names differ a little ("Eggs" / "Egg"): compare without case or a plural s. */
const key = (name: string) => {
  const k = name.trim().toLowerCase().replace(/s$/, '');
  return SAME[k] ?? k;
};
export const sameIngredient = (a: string, b: string) => key(a) === key(b);

/** What the pantry holds of an ingredient: a count, or a level for a staple. */
export type Stock = number | StockLevel;

export const LEVEL_LABEL: Record<StockLevel, string> = { plenty: 'Plenty', low: 'Low', out: 'Out' };
const LEVEL_RANK: Record<StockLevel, number> = { out: 0, low: 1, plenty: 2 };

/** How much of an ingredient the pantry holds. A staple (kept by level, or measured by the spoon or cup when
 *  it isn't in the pantry at all) gives its level; anything else its count. */
export function pantryStock(pantry: PantryItem[], name: string, unit = ''): Stock {
  const items = pantry.filter((p) => sameIngredient(p.name, name));
  const levels = items.flatMap((p) => (p.level ? [p.level] : []));
  if (levels.length) return levels.reduce((a, b) => (LEVEL_RANK[b] > LEVEL_RANK[a] ? b : a));
  if (!items.length && !isCountedUnit(unit)) return 'out';
  return items.reduce((sum, p) => sum + p.quantity, 0);
}

/** How many of an ingredient the pantry holds, counted in `unit` (a half and a whole are added up as one count).
 *  Null when something is held in a unit that can't be compared (so the caller leaves it alone). */
export function countIn(pantry: PantryItem[], name: string, unit: string): number | null {
  let sum = 0;
  for (const p of pantry.filter((x) => sameIngredient(x.name, name))) {
    const c = convertCount(name, p.quantity, p.unit, unit);
    if (c === null) return null;
    sum += c;
  }
  return Math.round(sum * 100) / 100;
}

/** None left: a count of 0, or a staple that's Out. */
export const isOut = (s: Stock) => s === 0 || s === 'out';

/**
 * A meal's ingredients: the recipe's, each at the amount edited for this meal (one serving's worth). An
 * amount of 0 means it was taken out; an id that isn't in the recipe is an ingredient added to this meal.
 */
export function mealIngredients(recipeId: RecipeId, amounts?: Record<string, number>): RecipeIngredient[] {
  const recipe = RECIPES[recipeId].ingredients;
  const own = recipe.filter((i) => amounts?.[i.id] !== 0).map((i) => ({ ...i, amount: amounts?.[i.id] ?? i.amount }));
  const added = Object.entries(amounts ?? {}).flatMap(([id, amount]) => {
    const c = amount > 0 && !recipe.some((i) => i.id === id) ? catalogById(id) : undefined;
    return c ? [{ ...c, amount }] : [];
  });
  return [...own, ...added];
}

/** What eating a meal takes from the pantry: the recipe's ingredients the pantry has a count of
 *  (staples kept by level are left alone: nobody measures what's left in a honey jar). */
export function mealUse(pantry: PantryItem[], recipeId: RecipeId, servings: number, amounts?: Record<string, number>): UsedIngredient[] {
  return mealIngredients(recipeId, amounts)
    .filter((i) => {
      const s = pantryStock(pantry, i.name, i.unit);
      return typeof s === 'number' && s > 0;
    })
    .map((i) => ({
      name: pantry.find((p) => sameIngredient(p.name, i.name))!.name,
      quantity: Math.round(i.amount * servings * 100) / 100,
      unit: i.unit,
    }));
}

/** A planned meal's servings: its own, else the recipe's saved servings. */
export const mealServings = (saved: Partial<Record<RecipeId, number>>, p: { recipeId: RecipeId; servings?: number }) =>
  p.servings ?? saved[p.recipeId] ?? 1;

/** What a meal needs of one ingredient: the amount (edited for this meal or the recipe's) × servings. */
export const mealAmount = (p: { amounts?: Record<string, number> }, i: { id: string; amount: number }, servings: number) =>
  Math.round((p.amounts?.[i.id] ?? i.amount) * servings * 100) / 100;

/** Add to the pantry's "used" row, joining amounts of the same ingredient. */
export function addUsed(list: UsedIngredient[], add: UsedIngredient[]): UsedIngredient[] {
  const now = Date.now();
  const next = list.filter(isFreshUsed).map((u) => ({ ...u }));
  for (const a of add) {
    const same = next.find((u) => sameIngredient(u.name, a.name));
    if (same) {
      same.quantity = Math.round((same.quantity + a.quantity) * 100) / 100;
      same.at = now;
    } else next.push({ ...a, at: now });
  }
  return next;
}

/** How long a used ingredient waits on the pantry's row to be checked off: 48 hours. */
export const USED_FOR_MS = 48 * 60 * 60 * 1000;
/** Still waiting on the row (one with no time was saved before this and starts counting from now). */
export const isFreshUsed = (u: UsedIngredient) => !u.at || Date.now() - u.at < USED_FOR_MS;

/** Take amounts back out of the "used" row (a meal's review was reset). */
export function removeUsed(list: UsedIngredient[], sub: UsedIngredient[]): UsedIngredient[] {
  return list
    .map((u) => {
      const s = sub.find((x) => sameIngredient(x.name, u.name));
      return s ? { ...u, quantity: Math.round((u.quantity - s.quantity) * 100) / 100 } : u;
    })
    .filter((u) => u.quantity > 0);
}

/** Apply a used ingredient: the pantry count goes down when the units agree (a tray of eggs isn't counted in eggs). */
export function applyToPantry(pantry: PantryItem[], used: UsedIngredient): PantryItem[] {
  const unit = (used.unit ?? 'whole').toLowerCase();
  return pantry.map((p) => {
    // Half an onion used from a pantry that counts onions by the whole takes 0.5 off.
    const amount = sameIngredient(p.name, used.name) && p.quantity > 0 ? convertCount(p.name, used.quantity, unit, p.unit) : null;
    return amount === null ? { ...p, highlight: false } : { ...p, quantity: Math.max(0, Math.round((p.quantity - amount) * 100) / 100), highlight: true, updatedAt: Date.now() };
  });
}

/** Where a bought ingredient goes when it's new to the pantry: chilled things in the fridge, seafood in the
 *  freezer, the rest in storage. */
const FRIDGE = ['milk', 'butter', 'cream', 'cream cheese', 'greek yogurt', 'parmesan', 'chicken breast', 'egg', 'kale',
  'spinach', 'basil', 'parsley', 'broccoli', 'bell pepper', 'cucumber', 'mushroom', 'red cabbage', 'carrot', 'eggplant',
  'gochujang', 'pumpkin', 'apple'];
const FREEZER = ['prawn'];
export function storeIn(name: string): PantryItem['location'] {
  const k = key(name);
  if (FREEZER.includes(k)) return 'freezer';
  return FRIDGE.includes(k) ? 'fridge' : 'storage';
}

/**
 * "Items to pantry": bought items join the pantry. A counted item (whole, bunch, tray, loaf…) adds to the count;
 * a packaged staple (a bag of rice, a carton of milk) means there's plenty. New items get their photo and a
 * place, and are highlighted so they're easy to spot.
 */
export function stockFromCart(
  pantry: PantryItem[],
  bought: { name: string; quantity: number; unit: string }[],
  photo: (name: string) => string | undefined,
  stapleUnit: (name: string) => string | undefined,
): PantryItem[] {
  const next = pantry.map((p) => ({ ...p, highlight: false }));
  for (const b of bought) {
    const unit = b.unit.toLowerCase();
    const counted = isCountedUnit(unit);
    const held = next.find((p) => sameIngredient(p.name, b.name));
    if (held) {
      if (held.level) held.level = 'plenty';
      else held.quantity = Math.round((held.quantity + (counted ? (convertCount(b.name, b.quantity, unit, held.unit) ?? b.quantity) : 1)) * 100) / 100;
      held.highlight = true;
      held.updatedAt = Date.now();
      continue;
    }
    next.push({
      name: b.name,
      quantity: counted ? b.quantity : 0,
      ...(counted ? {} : { level: 'plenty' as const }),
      unit: counted ? unit : (stapleUnit(b.name) ?? unit),
      image: photo(b.name) ?? '',
      location: storeIn(b.name),
      highlight: true,
      updatedAt: Date.now(),
    });
  }
  return next;
}
