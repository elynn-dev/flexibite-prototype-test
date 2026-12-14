import type { DayKey, MealTime, RecipeId } from '../data/types';
import { RECIPES } from '../data/recipes';
import { chipLabel } from '../lib/dates';
import type { ShopNeed } from '../state/plannerReducer';
import { Button } from './Button';
import { OverlayHeader } from './Controls';
import { Icon } from './Icon';
import { MealMarker } from './MealTime';
import { SectionHeader } from './SectionHeader';
import styles from './YouMayNeed.module.css';

export interface PlannedRow {
  day: DayKey;
  meal: MealTime;
  recipeId: RecipeId;
}

/**
 * Figma "You may need" (9623:8981): the planned meals scroll; the needs list and the button-container stay
 * pinned to the bottom (the chips scroll on their own when there are many).
 * Used after Create a plan, after Edit plans → Done, and after the recipe page's Done.
 */
export function YouMayNeed({
  rows,
  needs,
  onRemoveNeed,
  onOpenRecipe,
  onBack,
  onClose,
  onPlanMore,
  onAdd,
  addDisabled,
  addLabel,
}: {
  rows: PlannedRow[];
  needs: ShopNeed[];
  onRemoveNeed: (name: string) => void;
  onOpenRecipe: (row: PlannedRow) => void;
  onBack: () => void;
  onClose: () => void;
  onPlanMore: () => void;
  onAdd: () => void;
  addDisabled?: boolean;
  /** Button text; default "Add to plan (N)". */
  addLabel?: string;
}) {
  return (
    <section className={styles.screen} aria-label="You may need">
      <OverlayHeader onBack={onBack} onClose={onClose} />

      {/* planned-meal-list */}
      <div className={styles.list}>
        {rows.map((row) => {
          const recipe = RECIPES[row.recipeId];
          return (
            <div key={`${row.day}|${row.meal}|${row.recipeId}`} className={styles.item}>
              <div className={styles.date}>
                <MealMarker meal={row.meal} size="md" />
                {chipLabel(row.day)}
              </div>
              <div className={styles.row}>
                <span className={styles.picture}>
                  <img src={recipe.thumb} alt="" />
                </span>
                <span className={styles.label}>
                  {recipe.name}
                  {/* icon-button size=sm: arrow-right */}
                  <button
                    type="button"
                    className={styles.open}
                    aria-label={`Open ${recipe.name} on ${chipLabel(row.day)}`}
                    onClick={() => onOpenRecipe(row)}
                  >
                    <Icon name="arrowRight16" size={16} />
                  </button>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* add-to-plan-container */}
      <div className={styles.bottom}>
        {needs.length > 0 && (
          <div className={styles.needs}>
            <SectionHeader title="You may need" />
            <div className={styles.chips}>
              {needs.map((n) => (
                <span className={styles.chip} key={n.name}>
                  {n.name}
                  <span className={styles.qty}>
                    <em>{n.amount}</em>
                    <small>{n.unit.toLowerCase()}</small>
                  </span>
                  <button type="button" aria-label={`Remove ${n.name}`} onClick={() => onRemoveNeed(n.name)}>
                    <Icon name="close" size={20} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
        <div className={styles.buttons}>
          <Button variant="outline" size="lg" className={`${styles.action} ${styles.outline}`} onClick={onPlanMore}>
            Plan more
          </Button>
          <Button variant="default" size="lg" className={styles.action} disabled={addDisabled} onClick={onAdd}>
            {addLabel ?? `Add to plan${rows.length ? ` (${rows.length})` : ''}`}
          </Button>
        </div>
      </div>
    </section>
  );
}
