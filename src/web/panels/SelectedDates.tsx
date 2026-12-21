import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { DataDisplay } from '../../components/DataDisplay';
import { SelectOptions } from '../../components/Select';
import { SelectedDate } from '../../components/SelectedDate';
import { MEAL_LABEL, MEAL_TIMES, type DayKey, type MealTime } from '../../data/types';
import { chipLabel, longLabel } from '../../lib/dates';
import styles from './SelectedDates.module.css';

interface SelectedDatesProps {
  dates: { day: DayKey; meal: MealTime }[];
  /** The calendar is in edit mode. */
  editing: boolean;
  onCalendar: () => void;
  /** The ×: takes the date out. */
  onRemove: (day: DayKey, meal: MealTime) => void;
  /** Tapping a date's meal shape switches it to the next meal time. */
  onChangeMeal: (day: DayKey, from: MealTime, to: MealTime) => void;
  /** Several dates: the one being edited has a dark line round it, and a date picks itself when pressed. */
  selected?: { day: DayKey; meal: MealTime };
  onSelect?: (day: DayKey, meal: MealTime) => void;
  /** A date being planned now is outlined; one already on the plan is filled with a check. Default: all new. */
  isNew?: (day: DayKey, meal: MealTime) => boolean;
  /** lg = date-button 44 × 44 (create a plan-1 / -2), md = 44 × 42 (card-detail panel). */
  size?: 'md' | 'lg';
  /** Leaves the calendar button out (the search step, before any day is picked). */
  noButton?: boolean;
  /** A day picked whose meal time isn't chosen yet (Figma selected-date-1 with "Meal time"). */
  pending?: { day: DayKey; onPick: (meal: MealTime) => void; onRemove: () => void };
}

/** The phone recipe page's selected dates (calendar button, then a SelectedDate chip per day), in the panel. */
export function SelectedDates({ dates, editing, onCalendar, onRemove, onChangeMeal, selected, onSelect, isNew = () => true, size = 'md', noButton, pending }: SelectedDatesProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`${styles.selectedDates} ${styles[size]}`}>
      {!noButton && (
        <Button
          variant="default"
          className={styles.dateButton}
          aria-label={editing ? 'Done picking days' : 'Pick days on the calendar'}
          aria-pressed={editing}
          onClick={onCalendar}
        >
          <Icon name="calendar" size={20} />
        </Button>
      )}
      <div className={`${styles.chips} hide-scrollbar`}>
        {dates.map(({ day, meal }) => (
          <SelectedDate
            key={`${day}|${meal}`}
            day={day}
            meal={meal}
            state={isNew(day, meal) ? 'new' : 'planned'}
            taken={dates.filter((d) => d.day === day && d.meal !== meal).map((d) => d.meal)}
            selected={selected ? selected.day === day && selected.meal === meal : undefined}
            onSelect={onSelect && (() => onSelect(day, meal))}
            onRemove={() => onRemove(day, meal)}
            onChangeMeal={(to) => onChangeMeal(day, meal, to)}
          />
        ))}
        {pending && (
          <DataDisplay
            type="outline"
            marker={<span className={styles.placeholder}>Meal time</span>}
            label={chipLabel(pending.day)}
            markerLabel={`Choose a meal time for ${longLabel(pending.day)}`}
            onMarkerClick={() => setOpen((o) => !o)}
            onRemove={pending.onRemove}
            removeLabel={`Remove ${longLabel(pending.day)}`}
          />
        )}
      </div>
      {pending && open && (
        <div className={styles.pendingSelect}>
          <SelectOptions<MealTime>
            value={null}
            ariaLabel={`Meal on ${longLabel(pending.day)}`}
            options={MEAL_TIMES.map((m) => ({ value: m, label: MEAL_LABEL[m] }))}
            onChange={(meal) => {
              setOpen(false);
              pending.onPick(meal);
            }}
          />
        </div>
      )}
    </div>
  );
}
