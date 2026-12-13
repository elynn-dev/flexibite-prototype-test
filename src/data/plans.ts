import { seedDay } from '../lib/dates';
import type { DayKey, PlannedMeal } from './types';

/** The meals planned on the calendar, the same on the phone and the web (Figma "L1 · Home").
 *  Written around April 7; on the phone seedDay moves them so they sit the same way around today. */
const SEED: Record<DayKey, PlannedMeal[]> = {
  '2026-04-03': [
    { meal: 'breakfast', recipeId: 'granola-yogurt-bowl', done: true },
    { meal: 'dinner', recipeId: 'baked-chicken-salad', done: true },
  ],
  '2026-04-06': [{ meal: 'breakfast', recipeId: 'french-toast' }],
  '2026-04-08': [
    { meal: 'breakfast', recipeId: 'granola-yogurt-bowl' },
    { meal: 'lunch', recipeId: 'avocado-toast' },
    { meal: 'dinner', recipeId: 'pineapple-fried-rice' },
  ],
  '2026-04-14': [{ meal: 'breakfast', recipeId: 'granola-yogurt-bowl' }],
  '2026-04-16': [{ meal: 'dinner', recipeId: 'baked-chicken-salad' }],
  '2026-04-21': [{ meal: 'lunch', recipeId: 'avocado-toast' }],
  '2026-04-23': [{ meal: 'breakfast', recipeId: 'french-toast' }],
};

export const PLANS: Record<DayKey, PlannedMeal[]> = Object.fromEntries(
  Object.entries(SEED).map(([day, meals]) => [seedDay(day), meals]),
);
