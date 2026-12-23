import { useEffect, useRef, useState } from 'react';
import { Calendar } from '../../components/Calendar';
import { Button } from '../../components/Button';
import { SelectOptions } from '../../components/Select';
import { usePlanner } from '../../state/PlannerContext';
import { MEAL_LABEL, MEAL_TIMES, type DayKey, type MealTime } from '../../data/types';
import { TODAY } from '../../lib/dates';
import styles from './DatePicker.module.css';

interface DatePickerProps {
  /** A day and meal time were picked. */
  onPick?: (day: DayKey, meal: MealTime) => void;
  /** The meal time is already known: tapping a day picks it, without the Breakfast / Lunch / Dinner menu. */
  meal?: MealTime;
  /** Days mode (Rearrange my plans): tap any days on and off, then Next; no meal time. Days before today can't be picked. */
  onPickDays?: (days: DayKey[]) => void;
  /** Days mode: the days already picked. */
  days?: DayKey[];
  /** With `meal`: days that can't be picked (its meal time is taken there). They and the days before today are faded. */
  blocked?: DayKey[];
  onClose: () => void;
  /** The date being moved: the calendar opens on its month with it marked. */
  current?: DayKey;
  /** On the backdrop (the web panel covers the whole page). */
  className?: string;
}

/** Figma "AI-agent-8-calendar-2" (16236:21727): calendar-base in a card. Tap a day, then choose Breakfast / Lunch / Dinner;
 *  or, in range mode, tap the first and the last day. */
export function DatePicker({ onPick, meal, onPickDays, days: initialDays = [], blocked, onClose, current, className }: DatePickerProps) {
  const { plans } = usePlanner();
  /** A day in the month being shown (the chevrons move it). */
  const [shown, setShown] = useState<DayKey>(current ?? TODAY);
  const [chosen, setChosen] = useState<DayKey | null>(null);
  const [days, setDays] = useState<DayKey[]>(initialDays);
  const [menuPos, setMenuPos] = useState<{ left: number; top: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const choose = (day: DayKey) => {
    if (onPickDays) {
      if (day < TODAY) return;
      setDays((list) => (list.includes(day) ? list.filter((d) => d !== day) : [...list, day]));
      return;
    }
    if (blocked && (day < TODAY || blocked.includes(day))) return;
    if (meal) return onPick?.(day, meal);
    const card = cardRef.current;
    const el = card?.querySelector<HTMLElement>(`[data-day="${day}"]`);
    if (!card || !el) return;
    setChosen(day);
    const c = card.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    // The menu goes to the right of the day, or to the left if it would run off the card.
    let left = r.right - c.left + 4;
    if (left + 95 > c.width) left = r.left - c.left - 95 - 4;
    setMenuPos({ left, top: r.top - c.top });
  };

  return (
    <div className={`${styles.backdrop} ${className ?? ''}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.card} role="dialog" aria-label={onPickDays ? 'Choose the days' : 'Choose a date'} ref={cardRef}>
        <Calendar
          inline
          expanded
          weeklyView={false}
          selectedDay={shown}
          showSelection={false}
          isSelected={(day) => (onPickDays ? days.includes(day) : day === (chosen ?? current))}
          mealsOn={(day) => plans[day] ?? []}
          cellClassName={onPickDays || blocked ? (day) => (day < TODAY || blocked?.includes(day) ? styles.past : undefined) : undefined}
          plainOutside={!!blocked}
          onSelectDay={choose}
          onToggleExpanded={() => {}}
          onToggleWeeklyView={() => {}}
          onShowMonth={(day) => {
            // (days mode keeps its days across months)
            setShown(day);
            setChosen(null);
          }}
        />
        {onPickDays && (
          <div className={styles.daysFoot}>
            <p className={styles.rangeHint}>You can choose multiple days</p>
            <Button variant="default" disabled={!days.length} onClick={() => onPickDays(days)}>
              Next
            </Button>
          </div>
        )}
        {blocked && meal && (
          <p className={`${styles.rangeHint} ${styles.blockedHint}`}>Faded days have passed or already have a {MEAL_LABEL[meal].toLowerCase()}</p>
        )}
        {chosen && menuPos && !onPickDays && (
          <div className={styles.menu} style={menuPos}>
            <SelectOptions<MealTime>
              value={null}
              options={MEAL_TIMES.map((m) => ({ value: m, label: MEAL_LABEL[m] }))}
              ariaLabel="Meal time"
              onChange={(m) => onPick?.(chosen, m)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
