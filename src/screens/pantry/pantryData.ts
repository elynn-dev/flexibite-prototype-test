import type { CSSProperties } from 'react';
import avocadoNoBg from '../../assets/ingredients/no-bg/avocado.png';
import eggNoBg from '../../assets/ingredients/no-bg/egg.png';
import { isCountedUnit, type CatalogIngredient } from '../../data/ingredients';
import type { PantryItem, PantryLocation, PantryShelf } from '../../data/types';

export const PANTRY_TABS: [PantryLocation, string][] = [
  ['storage', 'Storage'],
  ['fridge', 'Fridge'],
  ['freezer', 'Freezer'],
];

/** Each shelf is one row of cards (Figma Pantry-default: Top 3, Middle 2, Bottom 2). */
export const SHELVES: PantryShelf[] = ['Top', 'Middle', 'Bottom'];

/** Used-ingredient pictures as placed in Figma Pantry-default (image style "…-no-background" and its crop). */
export const USED_IMAGE: Record<string, { src: string; crop: CSSProperties }> = {
  Onion: { src: avocadoNoBg, crop: { left: '-18.6%', top: '-18.53%', width: '137.14%', height: '137.14%' } },
  Eggs: { src: eggNoBg, crop: { left: '-18.88%', top: '-14.11%', width: '137.74%', height: '137.74%' } },
};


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
