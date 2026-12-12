import type { RecipeId } from '../../data/types';

/** Figma "Profile – Your month": April, the way it went. */

/** coming-back → timeline: the month on a 345px line, as drawn in Figma. */
export const TIMELINE = {
  start: 'Apr 1',
  end: 'Apr 30',
  /** Days the user came back after a break (orange ring + orange date under the line). */
  cameBack: [
    { label: 'Apr 2', x: 11.5, labelX: 23.5 },
    { label: 'Apr 26', x: 257.5, labelX: 250 },
  ],
  /** Days cooked: x of each 7px dot; the first of each run is orange. */
  cooked: [
    { x: 15.5, first: true },
    { x: 49.5 },
    { x: 95.5 },
    { x: 129.5 },
    { x: 174.5 },
    { x: 261.5, first: true },
    { x: 294.5 },
  ],
};

/** collection → gallery: every dish of the month, with how many times it was cooked. */
export const COLLECTION: { recipeId: RecipeId; name: string; date: string; times?: number }[] = [
  { recipeId: 'pineapple-fried-rice', name: 'Pineapple Fried Rice', date: 'Apr 2' },
  { recipeId: 'avocado-toast', name: 'Avocado Toast', date: 'Apr 5', times: 2 },
  { recipeId: 'granola-yogurt-bowl', name: 'Granola Bowl', date: 'Apr 9' },
  { recipeId: 'baked-chicken-salad', name: 'Chicken Salad', date: 'Apr 9' },
  { recipeId: 'pesto-pasta', name: 'Pesto Pasta', date: 'Apr 12' },
  { recipeId: 'bibimbap', name: 'Bibimbap', date: 'Apr 16' },
  { recipeId: 'french-toast', name: 'French Toast', date: 'Apr 26' },
];

/** comeback-meal → feature */
export const COMEBACK: { recipeId: RecipeId; name: string; last: string } = {
  recipeId: 'pineapple-fried-rice',
  name: 'Pineapple Fried Rice',
  last: 'Apr 2',
};

/** rhythm → week: the usual cooking days, with the weeks cooked on them (of the last 6 cooked). */
export const RHYTHM: { day: string; usual?: string }[] = [
  { day: 'S', usual: '5/6' },
  { day: 'M' },
  { day: 'T' },
  { day: 'W' },
  { day: 'T', usual: '6/6' },
  { day: 'F' },
  { day: 'S' },
];
