import { Button } from '../../components/Button';
import { DataDisplay } from '../../components/DataDisplay';
import { Icon } from '../../components/Icon';
import { MealMarker } from '../../components/MealTime';
import type { DayKey, MealTime } from '../../data/types';
import { chipLabel } from '../../lib/dates';
import styles from './SelectedDates.module.css';

interface SelectedDatesProps {
  dates: { day: DayKey; meal: MealTime }[];
  /** The calendar is in edit mode. */
  editing: boolean;
  onCalendar: () => void;
  /** Shows the × on each date (selected-date icon-right). */
  onRemove?: (day: DayKey, meal: MealTime) => void;
  /** lg = date-button 44 × 44 (create a plan-1 / -2), md = 44 × 42 (card-detail panel). */
  size?: 'md' | 'lg';
}

/** Figma "selected-dates": the calendar button and the picked days. */
export function SelectedDates({ dates, editing, onCalendar, onRemove, size = 'md' }: SelectedDatesProps) {
  return (
    <div className={`${styles.selectedDates} ${styles[size]}`}>
      <Button
        variant="default"
        className={styles.dateButton}
        aria-label={editing ? 'Done picking days' : 'Pick days on the calendar'}
        aria-pressed={editing}
        onClick={onCalendar}
      >
        <Icon name="calendar" size={20} />
      </Button>
      <div className={`${styles.chips} hide-scrollbar`}>
        {dates.map(({ day, meal }) => (
          <DataDisplay
            key={`${day}|${meal}`}
            type="transparent"
            marker={<MealMarker meal={meal} size="md" />}
            label={chipLabel(day)}
            onRemove={onRemove && (() => onRemove(day, meal))}
            removeLabel={`Remove ${chipLabel(day)} ${meal}`}
          />
        ))}
      </div>
    </div>
  );
}
