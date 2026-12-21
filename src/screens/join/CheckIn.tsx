import { useState } from 'react';
import { Button } from '../../components/Button';
import { Link } from '../../components/Link';
import { CheckRound } from '../../components/CheckRound';
import { ListItem } from '../../components/ListItem';
import { MealTimeLabel } from '../../components/MealTime';
import { RECIPES } from '../../data/recipes';
import { TODAY } from '../../lib/dates';
import { GOAL, WEEK_RANGE, cookedDays } from './groupWeek';
import { WeekDayChips } from './WeekDayChips';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import styles from './Join.module.css';

/** "Did you cook at home today?" dialog (Figma Check in-1 / Check in-2). Tap outside to close.
 *  Shows today's planned meals; Done marks the checked ones cooked. */
export function CheckIn({
  onDone,
  onClose,
  onPlan,
}: {
  /** Saved; `undo` puts everything back. */
  onDone: (undo: () => void) => void;
  onClose: () => void;
  /** With nothing planned today: go and plan a meal. */
  onPlan?: () => void;
}) {
  const state = usePlanner();
  const dispatch = usePlannerDispatch();
  const meals = state.plans[TODAY] ?? [];
  const [cooked, setCooked] = useState<number[]>(() => meals.flatMap((p, i) => (p.done ? [i] : [])));

  const pastDays = cookedDays(state).filter((d) => d !== TODAY);
  const cookedToday = cooked.length > 0;
  // The goal is only called out once all of today's meals are checked (Figma Check in-2).
  const reached = cookedToday && cooked.length === meals.length && pastDays.length + 1 >= GOAL;

  const toggle = (i: number) => setCooked((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]));
  const done = () => {
    const before = { plans: state.plans, usedIngredients: state.usedIngredients };
    dispatch({ type: 'checkIn', cooked });
    onDone(() => dispatch({ type: 'undoCheckIn', before }));
  };

  return (
    // Tapping the dark area around the dialog closes it.
    <div className={styles.dialogBackdrop} onClick={(e) => e.target === e.currentTarget && onClose()}>
      {/* Check in-1: 36px between blocks; Check in-2 (goal reached): 48px */}
      <div className={`${styles.checkIn} ${reached ? styles.checkInReached : ''}`} role="dialog" aria-label="Check in">
        <div className={styles.checkInHeader}>
          <div className={styles.checkInHead}>
            <h2>Check in</h2>
            <span>{WEEK_RANGE}</span>
          </div>
          <p className={styles.question}>Did you cook at home today?</p>
        </div>

        <div className={styles.checkInMeals}>
        {/* the week's days: today black until it's done, the days done grey with a disabled .checkbox */}
        <WeekDayChips className={styles.checkInDays} pastDays={pastDays} cookedToday={cookedToday} />
        {meals.map((p, i) => (
          <div key={`${p.meal}|${p.recipeId}`} className={styles.checkInMealRow}>
            <MealTimeLabel meal={p.meal} className={styles.checkInMeal} />
            {/* planned-meal (Figma 16863:28466): design-system .list-items, no line, a 16px check-round at the end.
                A meal that's already rated was cooked, so its box stays checked. */}
            <ListItem
              noLine
              image={RECIPES[p.recipeId].thumb}
              label={RECIPES[p.recipeId].name}
              iconButton={
                <button
                  type="button"
                  className={styles.checkRoundButton}
                  role="checkbox"
                  aria-checked={cooked.includes(i)}
                  aria-label={RECIPES[p.recipeId].name}
                  onClick={() => !p.feeling && toggle(i)}
                >
                  <CheckRound checked={cooked.includes(i)} size={16} />
                </button>
              }
            />
          </div>
        ))}
        {!meals.length && <p className={styles.question}>You have nothing planned for today.</p>}
        </div>

        {/* button-container: line on top, 12px in; goal-hint once the goal is reached */}
        <div className={styles.checkInButtons}>
          {reached && <p className={styles.goalHint}>You've reached your goal!</p>}
          {/* Figma check-in-button: design-system button- large, "Done" */}
          {!meals.length && onPlan ? (
            <Link variant="default" size="md" className={styles.planLink} onClick={onPlan}>
              Plan a meal
            </Link>
          ) : (
            <Button variant="default" size="lg" disabled={!cookedToday} onClick={done}>
              Done
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
