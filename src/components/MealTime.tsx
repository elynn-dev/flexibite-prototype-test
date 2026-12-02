import { MEAL_LABEL, type MealTime } from '../data/types';
import styles from './MealTime.module.css';

/**
 * Meal-time shape: circle = breakfast, square = lunch, triangle = dinner.
 * "sm" is the 6px dot under calendar days, "md" is the 12px shape next to labels,
 * "xs" is meal-time scaled to 12px as on the web calendar's meal-card (type=card-cell).
 */
export function MealMarker({ meal, size = 'sm' }: { meal: MealTime; size?: 'xs' | 'sm' | 'md' }) {
  return (
    <span className={`${styles.marker} ${styles[size]}`} aria-hidden="true">
      <i className={styles[meal]} />
    </span>
  );
}

/**
 * Figma "meal-time": shape + "Breakfast" / "Lunch" / "Dinner".
 * size "sm" is the "Meal time" label on the web planned-meals panel (Label/Sm/Regular).
 */
export function MealTimeLabel({ meal, text, size = 'md', className }: { meal: MealTime; text?: string; size?: 'sm' | 'md'; className?: string }) {
  return (
    <div className={`${styles.label} ${size === 'sm' ? 'label-sm-regular' : 'label-md-regular'} ${className ?? ''}`}>
      <MealMarker meal={meal} size="md" />
      {text ?? MEAL_LABEL[meal]}
    </div>
  );
}
