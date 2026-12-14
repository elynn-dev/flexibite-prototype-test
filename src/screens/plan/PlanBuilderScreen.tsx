import { useState } from 'react';
import { Button } from '../../components/Button';
import { OverlayHeader } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { MealMarker } from '../../components/MealTime';
import { ListItem } from '../../components/ListItem';
import { SearchDropdown } from '../../components/SearchDropdown';
import { suits } from '../../data/avoid';
import { recentMeals } from '../../data/history';
import { RECIPES } from '../../data/recipes';
import type { DayKey, MealTime, RecipeId } from '../../data/types';
import { chipLabel } from '../../lib/dates';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { draftTypes } from '../../state/plannerReducer';
import styles from './Plan.module.css';

interface Choice {
  name: string;
  image: string;
  /** null = can't be added yet (only shown as an example). */
  recipeId: RecipeId | null;
}

const choice = (id: RecipeId): Choice => ({ name: RECIPES[id].name, image: RECIPES[id].thumb, recipeId: id });

/** Create a plan, step 2 (Figma "Choosing dates-10/11"): search for and pick a recipe. */
export function PlanBuilderScreen() {
  const planner = usePlanner();
  const { draft } = planner;
  const dispatch = usePlannerDispatch();
  const [query, setQuery] = useState('');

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
    dispatch({ type: 'updateDraft', draft: { recipeId: id, removedRows: [], removedNeeds: [] } });
    if (RECIPES[id].steps.length) dispatch({ type: 'openRecipe', recipeId: id, returnTo: 'build', mode: 'plan' });
    else dispatch({ type: 'navigate', screen: 'summary' });
  };

  const q = query.toLowerCase();
  const match = (c: Choice) => !q || c.name.toLowerCase().includes(q);
  // Recent: the three latest cooked (nothing disliked or clashing with the profile). A–Z: every recipe that
  // suits the profile, by name, so anything can be found without searching.
  const recent = recentMeals(planner, 3).map(choice).filter(match);
  const all = (Object.keys(RECIPES) as RecipeId[])
    .filter((id) => suits(planner.profile, id))
    .map(choice)
    .sort((a, b) => a.name.localeCompare(b.name))
    .filter(match);

  const item = (c: Choice) => (
    <ListItem key={c.name} label={c.name} image={c.image} link={{ label: 'Add to plan', onClick: () => c.recipeId && choose(c.recipeId) }} />
  );

  return (
    <section className={styles.screen} aria-label="Plan builder">
      <div className={styles.scroll}>
        <OverlayHeader
          onBack={() => dispatch({ type: 'navigate', screen: 'edit' })}
          onClose={() => dispatch({ type: 'navigate', screen: 'home' })}
        />
        <div className={styles.chipRow}>
          <Button
            variant="default"
            className={styles.calendarButton}
            aria-label="Edit dates"
            onClick={() => dispatch({ type: 'navigate', screen: 'edit' })}
          >
            <Icon name="calendar" size={20} />
          </Button>
          <div className={`${styles.chips} hide-scrollbar`}>
            {[...draft.dates].sort().flatMap((day) =>
              draftTypes(draft, day).map((meal) => (
                <span className={styles.dateChip} key={`${day}|${meal}`}>
                  <span className={styles.dateChipLabel}>
                    <MealMarker meal={meal} size="md" />
                    {chipLabel(day)}
                  </span>
                  <button type="button" aria-label={`Remove ${chipLabel(day)} ${meal}`} onClick={() => removeChip(day, meal)}>
                    <Icon name="close" size={20} />
                  </button>
                </span>
              )),
            )}
          </div>
        </div>

        <SearchDropdown
          className={styles.searchArea}
          value={query}
          onChange={setQuery}
          placeholder="Choosing a recipe"
          ariaLabel="Search recipes"
          sections={[
            { title: 'Recent', items: recent.map(item) },
            { title: 'A–Z', items: all.map(item) },
          ]}
        />
      </div>
    </section>
  );
}
