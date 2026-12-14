import type { DayKey, MealTime } from '../data/types';
import { chipLabel, longLabel } from '../lib/dates';
import { Icon } from './Icon';
import { MealMarker } from './MealTime';
import styles from './SelectedDate.module.css';

/**
 * Figma "selected-date" (recipe page, drag-0-1): a date the recipe is on.
 * new = being planned right now (outlined); planned = already on the plan before (grey, with a check).
 */
export function SelectedDate({
  day,
  meal,
  state,
  onRemove,
}: {
  day: DayKey;
  meal: MealTime;
  state: 'new' | 'planned';
  onRemove: () => void;
}) {
  return (
    <div className={`${styles.chip} ${styles[state]}`}>
      <span className={styles.label}>
        <MealMarker meal={meal} size="md" />
        {chipLabel(day)}
      </span>
      <span className={styles.buttons}>
        {state === 'planned' && (
          <span className={styles.check} role="img" aria-label="Already planned">
            <Icon name="checkRound" size={20.667} />
          </span>
        )}
        <button type="button" aria-label={`Remove ${longLabel(day)}`} onClick={onRemove}>
          <Icon name="close20" size={20} />
        </button>
      </span>
    </div>
  );
}
