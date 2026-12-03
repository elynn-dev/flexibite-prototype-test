import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { PanelHeader } from '../../components/PanelHeader';
import { RECIPES } from '../../data/recipes';
import type { RecipeId } from '../../data/types';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { RecipeBody } from '../../screens/recipe/RecipeBody';
import { SidePanel } from './SidePanel';
import styles from './RecipePanel.module.css';

/** Figma "L2 · Home(open recipe)": the recipe in the side panel. Save stays disabled until something changes. */
export function RecipePanel({ recipeId, onClose }: { recipeId: RecipeId; onClose: () => void }) {
  const { servings: saved } = usePlanner();
  const dispatch = usePlannerDispatch();
  const recipe = RECIPES[recipeId];
  const [servings, setServings] = useState(saved[recipeId] ?? 1);
  const [note, setNote] = useState('');
  const [dirty, setDirty] = useState(false);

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
          disabled={!dirty}
          onClick={() => {
            dispatch({ type: 'saveRecipe', recipeId, servings });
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
