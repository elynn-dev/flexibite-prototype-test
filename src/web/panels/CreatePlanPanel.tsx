import { useState } from 'react';
import { Button } from '../../components/Button';
import { DataDisplay } from '../../components/DataDisplay';
import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { ListItem } from '../../components/ListItem';
import { MealMarker } from '../../components/MealTime';
import { PanelHeader } from '../../components/PanelHeader';
import { SearchDropdown } from '../../components/SearchDropdown';
import { RECIPES } from '../../data/recipes';
import type { DayKey, MealTime, RecipeId } from '../../data/types';
import { chipLabel } from '../../lib/dates';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { draftTypes } from '../../state/plannerReducer';
import { RecipeBody } from '../../screens/recipe/RecipeBody';
import tomatoSoup from '../../assets/images/tomato-soup.jpg';
import { SidePanel } from './SidePanel';
import styles from './CreatePlanPanel.module.css';

interface Choice {
  name: string;
  image: string;
  recipeId: RecipeId | null;
}

const RECENT: Choice[] = [{ name: 'Tomato soup', image: tomatoSoup, recipeId: null }];
const GO_TO: Choice[] = (['avocado-toast', 'granola-yogurt-bowl', 'baked-chicken-salad'] as RecipeId[]).map((id) => ({
  name: RECIPES[id].name,
  image: RECIPES[id].thumb,
  recipeId: id,
}));

/**
 * Figma "create a plan-1 / -2 / -3" (661 wide): the picked days, a recipe search, then the chosen
 * recipe with Done. Days are added or removed by clicking them on the calendar.
 */
export function CreatePlanPanel({ onClose }: { onClose: () => void }) {
  const { draft, servings: saved } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [query, setQuery] = useState('');
  const [note, setNote] = useState('');
  const recipe = draft.recipeId ? RECIPES[draft.recipeId] : null;
  const [servings, setServings] = useState(1);

  const hint = (text: string) => () => dispatch({ type: 'showToast', toast: { kind: 'hint', text, durationMs: 2200 } });

  const removeChip = (day: DayKey, meal: MealTime) => {
    const types = draftTypes(draft, day);
    if (types.length > 1) {
      dispatch({ type: 'updateDraft', draft: { types: { ...draft.types, [day]: types.filter((t) => t !== meal) } } });
    } else {
      const nextTypes = { ...draft.types };
      delete nextTypes[day];
      dispatch({ type: 'updateDraft', draft: { dates: draft.dates.filter((d) => d !== day), types: nextTypes } });
    }
  };

  const choose = (id: RecipeId) => {
    setServings(saved[id] ?? 1);
    dispatch({ type: 'updateDraft', draft: { recipeId: id, removedRows: [], removedNeeds: [] } });
  };

  const q = query.toLowerCase();
  const match = (c: Choice) => !q || c.name.toLowerCase().includes(q);
  const item = (c: Choice) => (
    <ListItem
      key={c.name}
      label={c.name}
      image={c.image}
      link={{ label: 'Add to plan', onClick: c.recipeId ? () => choose(c.recipeId!) : hint(`${c.name} isn't in the recipes yet`) }}
    />
  );

  const done = () => {
    if (!recipe) return;
    if (servings !== (saved[recipe.id] ?? 1)) dispatch({ type: 'saveRecipe', recipeId: recipe.id, servings });
    dispatch({ type: 'commitDraft' });
    onClose();
  };

  const chips = (
    <div className={styles.selectedDates}>
      <Button variant="default" className={styles.dateButton} aria-label="Pick days" onClick={hint('Click days on the calendar to add or remove them')}>
        <Icon name="calendar" size={20} />
      </Button>
      <div className={`${styles.chips} hide-scrollbar`}>
        {[...draft.dates].sort().flatMap((day) =>
          draftTypes(draft, day).map((meal) => (
            <DataDisplay
              key={`${day}|${meal}`}
              type="transparent"
              marker={<MealMarker meal={meal} size="md" />}
              label={chipLabel(day)}
              onRemove={() => removeChip(day, meal)}
              removeLabel={`Remove ${chipLabel(day)} ${meal}`}
            />
          )),
        )}
      </div>
    </div>
  );

  return (
    <SidePanel
      label="Create a plan"
      width={661}
      padLeft={40}
      padRight={40}
      footerLeft={0}
      footerPadding="24px 40px 32px"
      footer={
        recipe && (
          <Button variant="default" size="lg" disabled={draft.dates.length === 0} onClick={done}>
            Done
          </Button>
        )
      }
    >
      <PanelHeader
        onExpand={hint('A full-screen plan view isn’t built yet')}
        actions={[
          { icon: 'share', label: 'Share', onClick: hint('Sharing isn’t built yet') },
          { icon: 'bookmark', label: 'Bookmark', onClick: hint('Bookmarks aren’t built yet') },
        ]}
      />
      {recipe ? (
        <div className={styles.detail}>
          {chips}
          <RecipeBody
            size="lg"
            perRow={4}
            recipe={recipe}
            titleAction={
              <Link variant="outline-all" size="md" aria-label="Choose another recipe" onClick={() => dispatch({ type: 'updateDraft', draft: { recipeId: null } })}>
                <Icon name="search" size={20} />
              </Link>
            }
            servings={servings}
            onServings={setServings}
            note={note}
            onNote={setNote}
            onAddIngredient={hint('Adding ingredients isn’t built yet')}
          />
        </div>
      ) : (
        <div className={styles.search}>
          {chips}
          <SearchDropdown
            className={styles.dropdown}
            value={query}
            onChange={setQuery}
            placeholder="Placeholder"
            ariaLabel="Search recipes"
            sections={[
              { title: 'Recent', items: RECENT.filter(match).map(item) },
              { title: 'Go-to meal', items: GO_TO.filter(match).map(item) },
            ]}
          />
        </div>
      )}
    </SidePanel>
  );
}
