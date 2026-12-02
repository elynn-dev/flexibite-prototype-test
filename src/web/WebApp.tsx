import { useCallback, useState } from 'react';
import { ToastMessage } from '../components/ToastMessage';
import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import { CreatePlanPanel } from './panels/CreatePlanPanel';
import { DayPanel } from './panels/DayPanel';
import { RecipePanel } from './panels/RecipePanel';
import { WebHome } from './WebHome';
import type { WebPanel } from './panels';
import styles from './WebApp.module.css';

/** Desktop layout from the Figma "Web" page: main area + an optional side panel on the right. */
export function WebApp() {
  const { toast } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [panel, setPanel] = useState<WebPanel>(null);
  const close = () => setPanel(null);
  const dismissToast = useCallback(() => dispatch({ type: 'clearToast' }), [dispatch]);

  return (
    <div className={styles.app}>
      <WebHome panel={panel} onPanel={setPanel} />

      {panel?.kind === 'recipe' && <RecipePanel key={panel.recipeId} recipeId={panel.recipeId} onClose={close} />}
      {panel?.kind === 'day' && (
        <DayPanel
          key={panel.day}
          day={panel.day}
          onClose={close}
          onOpenRecipe={(recipeId) => setPanel({ kind: 'recipe', recipeId, day: panel.day })}
        />
      )}

      {panel?.kind === 'plan' && <CreatePlanPanel onClose={close} />}

      {toast && (
        <div className={styles.toast}>
          <ToastMessage toast={toast} onDismiss={dismissToast} />
        </div>
      )}
    </div>
  );
}
