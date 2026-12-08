import { useState } from 'react';
import { Button } from '../../components/Button';
import { Switch } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { MealCard } from '../../components/MealCard';
import { MealTimeLabel } from '../../components/MealTime';
import { PanelHeader } from '../../components/PanelHeader';
import { RECIPES } from '../../data/recipes';
import type { DayKey, RecipeId } from '../../data/types';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { dayNeeds, mealsOn } from '../../state/plannerReducer';
import { Checklist } from '../Checklist';
import { SidePanel } from './SidePanel';
import styles from './DayPanel.module.css';

interface DayPanelProps {
  day: DayKey;
  onClose: () => void;
  onOpenRecipe: (recipeId: RecipeId) => void;
}

/** Figma "L3 · Home(open cell)": the meals planned on a day and, above the buttons, what they need. */
export function DayPanel({ day, onClose, onOpenRecipe }: DayPanelProps) {
  const planner = usePlanner();
  const dispatch = usePlannerDispatch();
  const [keep, setKeep] = useState(true);
  const meals = mealsOn(planner.plans, day);
  const needs = dayNeeds(planner, day);

  const notBuilt = (what: string) => () =>
    dispatch({ type: 'showToast', toast: { kind: 'hint', text: `${what} isn't built yet`, durationMs: 2200 } });

  return (
    <SidePanel
      onClose={onClose}
      label="Planned meals"
      gap={24}
      footerPadding={needs.length > 0 ? '0 24px 32px' : undefined}
      footer={
        <div className={styles.footer}>
          {needs.length > 0 && (
            <div className={styles.needs}>
              <Checklist
                wide
                icon="basketCart"
                title="You need"
                items={needs.map((n) => [n.name, String(n.amount), n.unit[0].toUpperCase() + n.unit.slice(1)])}
              />
            </div>
          )}
          <div className={styles.keep}>
            <div className={styles.keepText}>
              <div className="label-md-medium">Keep on current day</div>
              <div className={`${styles.hint} label-sm-regular`}>
                {keep ? 'Plan stays and is copied to the new days' : 'Plan moves to the new days'}
              </div>
            </div>
            <Switch checked={keep} onChange={setKeep} label="Keep on current day" />
          </div>
          <div className={styles.buttons}>
            <Button
              variant="outline"
              aria-label="Delete the plans on this day"
              disabled={meals.length === 0}
              onClick={() => dispatch({ type: 'clearDay', day })}
            >
              <Icon name="delete" size={20} />
            </Button>
            <Button variant="default" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      }
    >
      <PanelHeader
        onCollapse={onClose}
        actions={[
          { icon: 'share', label: 'Share', onClick: notBuilt('Sharing') },
          { icon: 'moreMenu', label: 'More', onClick: notBuilt('More options') },
        ]}
      />
      <div className={styles.info}>
        <div className={styles.planned}>
          <h2 className="heading-h6">Planned meals</h2>
          {meals.length === 0 && <p className="label-sm-regular">Nothing planned on this day yet.</p>}
          {meals.length > 0 && (
            <div className={styles.daily}>
              {meals.map((m) => {
                const recipe = RECIPES[m.recipeId];
                return (
                  <div className={styles.meal} key={m.meal}>
                    <MealTimeLabel meal={m.meal} size="sm" />
                    <MealCard name={recipe.name} image={recipe.thumb} crop={recipe.cardCrop} onClick={() => onOpenRecipe(m.recipeId)} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </SidePanel>
  );
}
