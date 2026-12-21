import { RECIPES } from '../../data/recipes';
import type { DayKey, MealTime, RecipeId } from '../../data/types';
import { LogSheet } from '../../overlays/LogSheet';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { mealsOn } from '../../state/plannerReducer';
import { PushPanel } from './PushPanel';
import styles from './SidePanel.module.css';

interface LogPanelProps {
  day: DayKey;
  meal: MealTime;
  recipeId: RecipeId;
  onClose: () => void;
}

/** The phone's Food log (rating, photo or note, Save, then share) in the web's right-hand panel. */
export function LogPanel({ day, meal, recipeId, onClose }: LogPanelProps) {
  const { plans } = usePlanner();
  const dispatch = usePlannerDispatch();
  const plan = mealsOn(plans, day).find((p) => p.meal === meal && p.recipeId === recipeId);
  if (!plan) return null;
  return (
    <PushPanel id="side-440" width={440} onClose={onClose}>
      <aside className={styles.panel} style={{ padding: '0 0 0 0' }} aria-label="Food log">
        <LogSheet
          panel
          name={RECIPES[recipeId].name}
          recipeId={recipeId}
          meal={meal}
          day={day}
          initial={plan.done && plan.feeling ? { feeling: plan.feeling, note: plan.note, photo: plan.photo, shared: plan.shared } : undefined}
          onClose={onClose}
          onGoToLog={() => dispatch({ type: 'openProfileTab', tab: 'log' })}
          onSave={(v) => dispatch({ type: 'reviewMeal', day, meal, recipeId, ...v })}
          onShare={(v) =>
            dispatch({
              type: 'addPost',
              post: { id: String(Date.now()), recipeId, meal, day, feeling: v.feeling, note: v.note, photo: v.photo, at: Date.now() },
            })
          }
        />
      </aside>
    </PushPanel>
  );
}
