import { MEAL_LABEL, type MealTime } from '../data/types';
import styles from './MealTime.module.css';

/**
 * Meal-time shape: circle = breakfast, square = lunch, triangle = dinner.
 * "sm" is the 6px dot under calendar days, "md" is the 12px shape next to labels,
 * "xs" is meal-time scaled to 12px as on the web calendar's meal-card (type=card-cell).
 */
export function MealMarker({ meal, size = 'sm', complete }: { meal: MealTime; size?: 'xs' | 'sm' | 'md'; /** Figma state=complete: Icon/disabled grey. */ complete?: boolean }) {
  return (
    <span className={`${styles.marker} ${styles[size]} ${complete ? styles.complete : ''}`} aria-hidden="true">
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

/** Figma "meal-time" row (Property 1=planned | complete) in a calendar date: the day's markers, 2px in from
 *  each side. Each marker is complete once that meal is eaten. */
export function MealTimeRow({ meals }: { meals: { meal: MealTime; done?: boolean }[] }) {
  // One marker per meal time, even with two dinners; complete once every meal at that time is eaten.
  const times = [...new Set(meals.map((m) => m.meal))].map((meal) => ({
    meal,
    done: meals.filter((m) => m.meal === meal).every((m) => m.done),
  }));
  return (
    <span className={styles.row}>
      {times.map((m) => (
        <MealMarker key={m.meal} meal={m.meal} complete={m.done} />
      ))}
    </span>
  );
}
