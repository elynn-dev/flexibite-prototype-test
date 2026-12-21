import { useEffect, useRef, useState } from 'react';
import { Calendar } from '../../components/Calendar';
import { SelectOptions } from '../../components/Select';
import { usePlanner } from '../../state/PlannerContext';
import { MEAL_LABEL, MEAL_TIMES, type DayKey, type MealTime } from '../../data/types';
import { TODAY } from '../../lib/dates';
import styles from './DatePicker.module.css';

/** Figma "AI-agent-8-calendar-2" (16236:21727): calendar-base in a card. Tap a day, then choose Breakfast / Lunch / Dinner. */
export function DatePicker({ onPick, onClose, current }: { onPick: (day: DayKey, meal: MealTime) => void; onClose: () => void; /** The date being moved: the calendar opens on its month with it marked. */ current?: DayKey }) {
  const { plans } = usePlanner();
  /** A day in the month being shown (the chevrons move it). */
  const [shown, setShown] = useState<DayKey>(current ?? TODAY);
  const [chosen, setChosen] = useState<DayKey | null>(null);
  const [menuPos, setMenuPos] = useState<{ left: number; top: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const choose = (day: DayKey) => {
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
    <div className={styles.backdrop} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.card} role="dialog" aria-label="Choose a date" ref={cardRef}>
        <Calendar
          inline
          expanded
          weeklyView={false}
          selectedDay={shown}
          showSelection={false}
          isSelected={(day) => day === (chosen ?? current)}
          mealsOn={(day) => plans[day] ?? []}
          onSelectDay={choose}
          onToggleExpanded={() => {}}
          onToggleWeeklyView={() => {}}
          onShowMonth={(day) => {
            setShown(day);
            setChosen(null);
          }}
        />
        {chosen && menuPos && (
          <div className={styles.menu} style={menuPos}>
            <SelectOptions<MealTime>
              value={null}
              options={MEAL_TIMES.map((m) => ({ value: m, label: MEAL_LABEL[m] }))}
              ariaLabel="Meal time"
              onChange={(m) => onPick(chosen, m)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
