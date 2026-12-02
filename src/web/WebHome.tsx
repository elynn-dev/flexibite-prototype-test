import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import type { DayKey } from '../data/types';
import { MonthGrid } from './MonthGrid';
import { WebHeader } from './WebHeader';
import type { WebPanel } from './panels';
import styles from './WebHome.module.css';

interface WebHomeProps {
  panel: WebPanel;
  onPanel: (panel: WebPanel) => void;
}

/** Figma "L1 · Home": header and the month calendar. */
export function WebHome({ panel, onPanel }: WebHomeProps) {
  const { draft } = usePlanner();
  const dispatch = usePlannerDispatch();
  const planning = panel?.kind === 'plan';

  // While Create a plan is open, clicking a day adds it to (or takes it out of) the plan.
  const toggleDraftDay = (day: DayKey) =>
    dispatch({
      type: 'updateDraft',
      draft: { dates: draft.dates.includes(day) ? draft.dates.filter((d) => d !== day) : [...draft.dates, day] },
    });

  const startPlan = (day: DayKey) => {
    dispatch({ type: 'startDraft', day });
    onPanel({ kind: 'plan' });
  };

  return (
    <main className={styles.main}>
      <WebHeader />
      <MonthGrid
        selectedDays={planning ? draft.dates : panel?.kind === 'day' ? [panel.day] : []}
        openMeal={panel?.kind === 'recipe' ? { day: panel.day, recipeId: panel.recipeId } : null}
        onOpenDay={(day) => (planning ? toggleDraftDay(day) : onPanel({ kind: 'day', day }))}
        onOpenMeal={(day, recipeId) => onPanel({ kind: 'recipe', day, recipeId })}
        onAdd={(day) => (planning ? toggleDraftDay(day) : startPlan(day))}
      />
    </main>
  );
}
