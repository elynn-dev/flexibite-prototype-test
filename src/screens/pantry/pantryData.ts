import { isCountedUnit, type CatalogIngredient } from '../../data/ingredients';
import type { PantryItem, PantryLocation, PantryShelf } from '../../data/types';

export const PANTRY_TABS: [PantryLocation, string][] = [
  ['storage', 'Storage'],
  ['fridge', 'Fridge'],
  ['freezer', 'Freezer'],
];

/** Each shelf is one row of cards (Figma Pantry-default: Top 3, Middle 2, Bottom 2). */
/** Sort → Recently updated: within a shelf, what was added or changed last comes first. Items never touched keep their order. */
export const byRecent = (items: PantryItem[], on: boolean): PantryItem[] =>
  on ? [...items].sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0)) : items;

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
