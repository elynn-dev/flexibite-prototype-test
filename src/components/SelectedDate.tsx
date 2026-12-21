import { MEAL_LABEL, MEAL_TIMES, type DayKey, type MealTime } from '../data/types';
import { chipLabel, longLabel } from '../lib/dates';
import { DataDisplay } from './DataDisplay';
import { MealMarker } from './MealTime';

/**
 * Figma "selected-date" (recipe page, drag-0-1): a date the recipe is on, made of the data display.
 * new = being planned right now (type=outline); planned = already on the plan before (type=fill with the check-round).
 * Tapping the meal shape switches to the next meal time (Breakfast → Lunch → Dinner → Breakfast), skipping the
 * times in `taken`. Tapping the date picks it, when there are several (`onSelect`).
 */
export function SelectedDate({
  day,
  meal,
  state,
  taken = [],
  selected,
  onSelect,
  onRemove,
  onChangeMeal,
}: {
  day: DayKey;
  meal: MealTime;
  state: 'new' | 'planned';
  /** Times this recipe already has on this day. */
  taken?: MealTime[];
  /** Several dates: the one whose servings and ingredients the page shows. */
  selected?: boolean;
  onSelect?: () => void;
  onRemove: () => void;
  onChangeMeal: (to: MealTime) => void;
}) {
  const at = MEAL_TIMES.indexOf(meal);
  const next = [...MEAL_TIMES.slice(at + 1), ...MEAL_TIMES.slice(0, at)].find((m) => !taken.includes(m));
  return (
    <DataDisplay
      type={state === 'new' ? 'outline' : 'fill'}
      marker={<MealMarker meal={meal} size="md" />}
      label={chipLabel(day)}
      checkRound={state === 'planned'}
      selected={selected}
      markerLabel={next && `${MEAL_LABEL[meal]}. Change to ${MEAL_LABEL[next].toLowerCase()}`}
      onMarkerClick={next && (() => onChangeMeal(next))}
      labelButtonLabel={onSelect ? `${longLabel(day)}, ${MEAL_LABEL[meal].toLowerCase()}. Show it in the calendar` : next && `${MEAL_LABEL[meal]}, ${longLabel(day)}. Change to ${MEAL_LABEL[next].toLowerCase()}`}
      labelPressed={onSelect ? !!selected : undefined}
      onLabelClick={onSelect ?? (next && (() => onChangeMeal(next)))}
      onRemove={onRemove}
      removeLabel={`Remove ${longLabel(day)}`}
    />
  );
}
