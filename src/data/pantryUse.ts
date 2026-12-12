import { RECIPES } from './recipes';
import { isCountedUnit } from './ingredients';
import type { PantryItem, RecipeId, StockLevel, UsedIngredient } from './types';

/** Pantry and recipe names differ a little ("Eggs" / "Egg"): compare without case or a plural s. */
const key = (name: string) => name.trim().toLowerCase().replace(/s$/, '');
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

/** None left: a count of 0, or a staple that's Out. */
export const isOut = (s: Stock) => s === 0 || s === 'out';

/** What eating a meal takes from the pantry: the recipe's ingredients the pantry has a count of
 *  (staples kept by level are left alone: nobody measures what's left in a honey jar). */
export function mealUse(pantry: PantryItem[], recipeId: RecipeId, servings: number): UsedIngredient[] {
  return RECIPES[recipeId].ingredients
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

/** Add to the pantry's "used" row, joining amounts of the same ingredient. */
export function addUsed(list: UsedIngredient[], add: UsedIngredient[]): UsedIngredient[] {
  const next = list.map((u) => ({ ...u }));
  for (const a of add) {
    const same = next.find((u) => sameIngredient(u.name, a.name));
    if (same) same.quantity = Math.round((same.quantity + a.quantity) * 100) / 100;
    else next.push({ ...a });
  }
  return next;
}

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
  return pantry.map((p) =>
    sameIngredient(p.name, used.name) && p.quantity > 0 && p.unit.toLowerCase() === unit
      ? { ...p, quantity: Math.max(0, Math.round((p.quantity - used.quantity) * 100) / 100), highlight: true }
      : { ...p, highlight: false },
  );
}
