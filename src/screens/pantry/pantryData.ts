import type { CSSProperties } from 'react';
import avocadoNoBg from '../../assets/ingredients/no-bg/avocado.png';
import eggNoBg from '../../assets/ingredients/no-bg/egg.png';
import type { PantryLocation, PantryShelf } from '../../data/types';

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

