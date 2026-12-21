import { useEffect, type CSSProperties } from 'react';
import { PanelHeader } from '../../components/PanelHeader';
import { YouMayNeed } from '../../components/YouMayNeed';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { planNeeds } from '../../state/plannerReducer';
import { PushPanel } from './PushPanel';
import styles from './SidePanel.module.css';

interface NeedsPanelProps {
  /** Back: to the recipe step, with the plan as it was. */
  onBack: () => void;
  /** Add to plan: the meals join the plan and what is short goes on the shopping list. */
  onDone: () => void;
  /** Plan more: back to the plan with the same recipe, to pick another date. Nothing is added yet. */
  onPlanMore: () => void;
}

/** The phone's "You may need" in the web's right-hand panel: the meals about to be planned and what they need. */
export function NeedsPanel({ onBack, onDone, onPlanMore }: NeedsPanelProps) {
  const state = usePlanner();
  const dispatch = usePlannerDispatch();
  const review = state.shopReview;
  // Every meal taken off the list: nothing left to review, back to the recipe.
  useEffect(() => {
    if (!review) onBack();
  }, [review, onBack]);
  if (!review) return null;
  const needs = planNeeds(state, review.entries, review.removed);

  return (
    <PushPanel id="side-440" width={440} onClose={onBack}>
      <aside className={styles.panel} style={{ padding: 0, '--space-page': '40px' } as CSSProperties} aria-label="You may need">
        <YouMayNeed
          header={
            <div style={{ padding: '40px 40px 0' }}>
              <PanelHeader onCollapse={onBack} />
            </div>
          }
          rows={review.entries}
          needs={needs}
          emptyText={planNeeds(state, review.entries).length ? 'Nothing left on this list.' : 'You already have everything for this.'}
          onRemoveNeed={(name) => dispatch({ type: 'removeReviewNeed', name })}
          onRemoveRow={(row) => dispatch({ type: 'removeReviewMeal', entry: row })}
          onBackButton={onBack}
          onPlanMore={onPlanMore}
          onAdd={() => {
            dispatch({ type: 'finishShopReview', addToBasket: true });
            onDone();
          }}
        />
      </aside>
    </PushPanel>
  );
}
