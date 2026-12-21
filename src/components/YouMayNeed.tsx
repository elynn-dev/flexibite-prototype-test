import type { ReactNode } from 'react';
import type { DayKey, MealTime, RecipeId } from '../data/types';
import { RECIPES } from '../data/recipes';
import { chipLabel } from '../lib/dates';
import type { ShopNeed } from '../state/plannerReducer';
import { Button } from './Button';
import { Link } from './Link';
import { OverlayHeader } from './Controls';
import { Icon } from './Icon';
import { ListItem } from './ListItem';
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
  emptyText,
  onRemoveNeed,
  onOpenRecipe,
  onRemoveRow,
  header,
  onBack,
  onClose,
  onPlanMore,
  onBackButton,
  onAdd,
  addDisabled,
  addLabel,
}: {
  rows: PlannedRow[];
  needs: ShopNeed[];
  /** Shown under the heading when there is nothing to buy. */
  emptyText: string;
  onRemoveNeed: (name: string) => void;
  /** Left out: the meal's name is plain text (the web panel, where a meal that isn't planned yet has no page). */
  onOpenRecipe?: (row: PlannedRow) => void;
  onRemoveRow: (row: PlannedRow) => void;
  /** The web panel's own header, in place of the phone's back and close. */
  header?: ReactNode;
  onBack?: () => void;
  onClose?: () => void;
  onPlanMore?: () => void;
  /** Web: Back (Figma button-container: outline Back beside the primary button). */
  onBackButton?: () => void;
  onAdd: () => void;
  addDisabled?: boolean;
  /** Button text; default "Add to plan (N)". */
  addLabel?: string;
}) {
  return (
    <section className={styles.screen} aria-label="You may need">
      {header ?? <OverlayHeader onBack={onBack} onClose={onClose ?? (() => undefined)} />}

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
              {/* Figma planned-meal (16018:18352): .list-items with the 16px delete-button, line in neutral/500 */}
              <div className={styles.row}>
                <ListItem
                  className={styles.meal}
                  image={recipe.thumb}
                  label={
                    onOpenRecipe ? (
                      <button type="button" className={styles.open} aria-label={`Open ${recipe.name} on ${chipLabel(row.day)}`} onClick={() => onOpenRecipe(row)}>
                        {recipe.name}
                      </button>
                    ) : (
                      recipe.name
                    )
                  }
                  smallDelete
                  deleteLabel={`Remove ${recipe.name} on ${chipLabel(row.day)}`}
                  onDelete={() => onRemoveRow(row)}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* add-to-plan-container */}
      <div className={styles.bottom}>
        <div className={styles.needs}>
          <SectionHeader title="You may need" />
          <div className={styles.chips}>
              {needs.length === 0 && <p className={`${styles.empty} label-sm-regular`}>{emptyText}</p>}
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
        <div className={`${styles.buttons} ${onBackButton ? styles.withBack : ''}`}>
          {onBackButton && (
            <Button variant="outline" size="md" className={`${styles.action} ${styles.back}`} onClick={onBackButton}>
              Back
            </Button>
          )}
          {onPlanMore && (
            <Link variant="outline-all" size="md" className={`${styles.action} ${styles.outline}`} onClick={onPlanMore}>
              Plan more
            </Link>
          )}
          <Button variant="default" size="md" className={`${styles.action} ${styles.add}`} disabled={addDisabled} onClick={onAdd}>
            {addLabel ?? `Add to plan${rows.length ? ` (${rows.length})` : ''}`}
          </Button>
        </div>
      </div>
    </section>
  );
}
