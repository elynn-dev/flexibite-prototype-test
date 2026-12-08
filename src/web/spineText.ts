import type { DayKey, MealTime } from '../data/types';
import type { SpineText } from './Bookshelf';

/** Figma meal-card position=spine text: when the recipe was last had, e.g. "A", "20", "L" for lunch on April 20. */
export function spineText(last: DayKey, meal: MealTime): SpineText {
  const day = new Date(`${last}T12:00`);
  return { month: day.toLocaleString('en', { month: 'short' })[0], date: String(day.getDate()), mealTime: meal[0].toUpperCase() };
}
