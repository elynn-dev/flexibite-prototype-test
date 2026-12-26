import { isCountedUnit, type CatalogIngredient } from '../../data/ingredients';
import type { PantryItem, PantryLocation, PantryShelf } from '../../data/types';

export const PANTRY_TABS: [PantryLocation, string][] = [
  ['storage', 'Storage'],
  ['fridge', 'Fridge'],
  ['freezer', 'Freezer'],
];

/** Each shelf is one row of cards (Figma Pantry-default: Top 3, Middle 2, Bottom 2). */
/** Figma order-button: descending (default) puts what was added or changed last first, ascending the oldest first.
 *  Items nobody has touched keep their order. */
export const byRecent = (items: PantryItem[], ascending: boolean): PantryItem[] =>
  [...items].sort((a, b) => (ascending ? 1 : -1) * ((a.updatedAt ?? 0) - (b.updatedAt ?? 0)));

export const SHELVES: PantryShelf[] = ['Top', 'Middle', 'Bottom'];



/** The picked ingredient's pantry item: the one already there, or a new one. */
export const pantryItemFor = (c: CatalogIngredient, pantry: PantryItem[], location: PantryLocation): PantryItem =>
  pantry.find((p) => p.name === c.name || p.image === c.image) ?? {
    name: c.name,
    quantity: 0,
    // A staple (honey, oil, rice…) is kept by level: adding it means there's plenty.
    ...(isCountedUnit(c.unit) ? {} : { level: 'plenty' as const }),
    unit: c.unit,
    image: c.image,
    location,
  };
