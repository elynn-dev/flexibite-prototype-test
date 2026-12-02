import { useState } from 'react';
import { Button } from '../../components/Button';
import { Switch } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { ListItem } from '../../components/ListItem';
import { MealCard } from '../../components/MealCard';
import { MealTimeLabel } from '../../components/MealTime';
import { PanelHeader } from '../../components/PanelHeader';
import { RECIPES } from '../../data/recipes';
import type { DayKey, RecipeId } from '../../data/types';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { mealsOn } from '../../state/plannerReducer';
import { SidePanel } from './SidePanel';
import styles from './DayPanel.module.css';

interface DayPanelProps {
  day: DayKey;
  onClose: () => void;
  onOpenRecipe: (recipeId: RecipeId) => void;
}

/** Figma "L3 · Home(open cell)": the meals planned on a day and what to prepare for them. */
export function DayPanel({ day, onClose, onOpenRecipe }: DayPanelProps) {
  const { plans } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [keep, setKeep] = useState(true);
  const meals = mealsOn(plans, day);
  // Recipes with steps have something to prepare; the row names the first ingredient.
  const prep = [...new Set(meals.map((m) => m.recipeId))].map((id) => RECIPES[id]).filter((r) => r.steps.length > 0);

  const notBuilt = (what: string) => () =>
    dispatch({ type: 'showToast', toast: { kind: 'hint', text: `${what} isn't built yet`, durationMs: 2200 } });

  return (
    <SidePanel
      label="Planned meals"
      gap={24}
      footer={
        <div className={styles.footer}>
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
              onClick={() => meals.forEach((m) => dispatch({ type: 'removePlan', day, meal: m.meal }))}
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
          {meals.map((m) => {
            const recipe = RECIPES[m.recipeId];
            return (
              <div className={styles.meal} key={m.meal}>
                <MealTimeLabel meal={m.meal} size="sm" />
                <MealCard type="card-panel" name={recipe.name} image={recipe.thumb} crop={recipe.cardCrop} onClick={() => onOpenRecipe(m.recipeId)} />
              </div>
            );
          })}
        </div>
        {prep.length > 0 && (
          <div className={styles.prepare}>
            <h2 className="heading-h6">Here’s what to prepare</h2>
            {prep.map((r) => (
              <ListItem
                key={r.id}
                label={r.ingredients[0]?.name ?? r.name}
                image={r.image}
                iconButton={<Icon name="chevronRight" size={24} />}
                onClick={() => onOpenRecipe(r.id)}
              />
            ))}
          </div>
        )}
      </div>
    </SidePanel>
  );
}
