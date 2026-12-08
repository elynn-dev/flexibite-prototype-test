import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { PanelHeader } from '../../components/PanelHeader';
import type { DayKey, MealTime, RecipeId } from '../../data/types';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { RecipeBody } from '../../screens/recipe/RecipeBody';
import { WEB_RECIPES } from '../webRecipes';
import { SelectedDates } from './SelectedDates';
import { SidePanel } from './SidePanel';
import styles from './RecipePanel.module.css';

interface RecipePanelProps {
  recipeId: RecipeId;
  /** The day the meal is planned on. */
  day: DayKey;
  /** The day and meal picked on the calendar to move it to. */
  move?: { day: DayKey; meal: MealTime };
  calendarEdit: boolean;
  onCalendar: () => void;
  onClose: () => void;
}

/** Figma "L2 · Home(open recipe)": the recipe in the side panel. Save stays disabled until something changes. */
export function RecipePanel({ recipeId, day, move, calendarEdit, onCalendar, onClose }: RecipePanelProps) {
  const { plans, servings: saved } = usePlanner();
  const dispatch = usePlannerDispatch();
  const recipe = WEB_RECIPES[recipeId];
  const [servings, setServings] = useState(saved[recipeId] ?? 1);
  const [note, setNote] = useState('');
  const [dirty, setDirty] = useState(false);
  const planned = plans[day]?.find((p) => p.recipeId === recipeId);
  const moved = !!move && (move.day !== day || move.meal !== planned?.meal);

  const notBuilt = (what: string) => () =>
    dispatch({ type: 'showToast', toast: { kind: 'hint', text: `${what} isn't built yet`, durationMs: 2200 } });

  return (
    <SidePanel
      onClose={onClose}
      label="Recipe"
      footer={
        <Button
          variant="default"
          size="lg"
          disabled={!dirty && !moved}
          onClick={() => {
            dispatch({ type: 'saveRecipe', recipeId, servings, move: moved ? { from: day, to: move } : undefined });
            onClose();
          }}
        >
          Save
        </Button>
      }
    >
      <PanelHeader
        onCollapse={onClose}
        actions={[
          { icon: 'share', label: 'Share', onClick: notBuilt('Sharing') },
          { icon: 'bookmark', label: 'Bookmark', onClick: notBuilt('Bookmarks') },
        ]}
      />
      <div className={styles.detail}>
        <SelectedDates
          dates={move ? [move] : planned ? [{ day, meal: planned.meal }] : []}
          editing={calendarEdit}
          onCalendar={onCalendar}
        />
        <RecipeBody
          recipe={recipe}
          perRow={4}
          stockOrientation="vertical"
          titleAction={
            <Link variant="outline-all" aria-label="Search recipes" onClick={notBuilt('Search')}>
              <Icon name="search" size={16} />
            </Link>
          }
          servings={servings}
          onServings={(n) => {
            if (n !== servings) setDirty(true);
            setServings(n);
          }}
          note={note}
          onNote={(v) => {
            setNote(v);
            setDirty(true);
          }}
          onAddIngredient={notBuilt('Adding ingredients')}
        />
      </div>
    </SidePanel>
  );
}
