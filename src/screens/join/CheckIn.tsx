import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { Checkbox, CheckboxMark } from '../../components/Controls';
import { ListItem } from '../../components/ListItem';
import { MealTimeLabel } from '../../components/MealTime';
import { RECIPES } from '../../data/recipes';
import { MONTH_SHORT, TODAY, fromKey, seedDay } from '../../lib/dates';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import styles from './Join.module.css';

const GOAL = 3;
/** The week's check-in days: two done already, then today. */
const chip = (key: string) => {
  const d = fromKey(key);
  return `${MONTH_SHORT[d.getMonth()]}.${String(d.getDate()).padStart(2, '0')}`;
};
const PAST_DAYS = ['2026-04-01', '2026-04-03'].map((d) => chip(seedDay(d)));
const TODAY_CHIP = chip(TODAY);

/** "Did you cook at home today?" dialog (Figma Check in-1 / Check in-2). Tap outside to close.
 *  The week's days are chips over the meals; Done turns on once the goal is reached. */
export function CheckIn({ onDone, onClose }: { onDone: () => void; onClose: () => void }) {
  const { join } = usePlanner();
  const dispatch = usePlannerDispatch();
  // One day done already this week, plus each meal checked today.
  const days = 1 + join.checked.filter(Boolean).length;
  const reached = days >= GOAL;

  const toggle = (i: 0 | 1) => {
    const checked: [boolean, boolean] = [...join.checked];
    checked[i] = !checked[i];
    dispatch({ type: 'updateJoin', join: { checked } });
  };

  const meals = [
    { meal: 'lunch' as const, recipe: RECIPES['avocado-toast'] },
    { meal: 'dinner' as const, recipe: RECIPES['baked-chicken-salad'] },
  ];

  return (
    // Tapping the dark area around the dialog closes it.
    <div className={styles.dialogBackdrop} onClick={(e) => e.target === e.currentTarget && onClose()}>
      {/* Check in-1: 36px between blocks; Check in-2 (goal reached): 48px */}
      <div className={`${styles.checkIn} ${reached ? styles.checkInReached : ''}`} role="dialog" aria-label="Check in">
        <div className={styles.checkInHeader}>
          <div className={styles.checkInHead}>
            <h2>Check in</h2>
            <span>Apr01 - Apr.08</span>
          </div>
          <p className={styles.question}>Did you cook at home today?</p>
        </div>

        <div className={styles.checkInMeals}>
        {/* the week's days: today black until it's done, the days done grey with a disabled .checkbox */}
        <div className={styles.checkInDays}>
          {[TODAY_CHIP, ...PAST_DAYS].map((day, i) => {
            const done = i > 0 || reached;
            return done ? (
              <Chip key={day} type={i === 0 ? 'default' : 'outline'} disabled label={day} rightIcon={<CheckboxMark checked size={16} disabled />} />
            ) : (
              <Chip key={day} label={day} />
            );
          })}
        </div>
        {meals.map(({ meal, recipe }, i) => (
          <div key={meal} className={styles.checkInMealRow}>
            <MealTimeLabel meal={meal} className={styles.checkInMeal} />
            {/* planned-meal: design-system .list-items, no line, icon-button swapped to the .checkbox */}
            <ListItem
              noLine
              image={recipe.thumb}
              label={recipe.name}
              iconButton={<Checkbox size={24} checked={join.checked[i]} label={recipe.name} onChange={() => toggle(i as 0 | 1)} />}
            />
          </div>
        ))}
        </div>

        {/* button-container: line on top, 12px in; goal-hint once the goal is reached */}
        <div className={styles.checkInButtons}>
          {reached && <p className={styles.goalHint}>You've reached your goal!</p>}
          {/* Figma check-in-button: design-system button- large, "Done" */}
          <Button variant="default" size="lg" disabled={!reached} onClick={onDone}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
