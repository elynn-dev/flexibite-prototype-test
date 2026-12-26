import { useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { PanelHeader } from '../../components/PanelHeader';
import type { DayKey, MealTime, RecipeId } from '../../data/types';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { draftRows, draftTypes } from '../../state/plannerReducer';
import { ChooseRecipe } from '../../screens/plan/ChooseRecipe';
import { RecipeBody } from '../../screens/recipe/RecipeBody';
import { WEB_RECIPES } from '../webRecipes';
import { SelectedDates } from './SelectedDates';
import { SidePanel } from './SidePanel';
import styles from './CreatePlanPanel.module.css';

/**
 * Figma "create a plan-1 / -2" (440 wide): the picked days and a recipe search; the chosen recipe opens in
 * the card-detail panel layout with Done. The calendar button puts the calendar in edit mode beside the
 * panel (like L1 · Home(edit)-3), where days are added or removed by clicking them. Opened from the pantry's
 * recipes it starts on the recipe, as "card-detail panel (no date yet)".
 */
export function CreatePlanPanel({ onClose, calendarEdit, onCalendar, onReview, replacing, onReplaced }: { onClose: () => void; /** A planned meal being swapped: the recipe step offers Replace the recipe. */ replacing?: { recipeId: RecipeId; day: DayKey; meal: MealTime }; /** After the swap: the new recipe, on the same day. */ onReplaced: (recipeId: RecipeId, day: DayKey) => void; calendarEdit: boolean; onCalendar: () => void; /** Done: on to "You may need". */ onReview: () => void }) {
  const { draft, servings: saved, notes } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [note, setNote] = useState(draft.recipeId ? (notes[draft.recipeId] ?? '') : '');
  const recipe = draft.recipeId ? WEB_RECIPES[draft.recipeId] : null;
  const [servings, setServings] = useState(recipe ? (saved[recipe.id] ?? 1) : 1);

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
    setNote(notes[id] ?? '');
    dispatch({ type: 'updateDraft', draft: { recipeId: id, removedRows: [] } });
  };

  // Amounts edited on the ingredient cards (one serving's worth, by ingredient id); the draft keeps them.
  const amounts = draft.amounts ?? {};
  const setAmount = (id: string, perServing: number | undefined) => {
    const next = { ...amounts };
    if (perServing === undefined) delete next[id];
    else next[id] = perServing;
    dispatch({ type: 'updateDraft', draft: { amounts: next } });
  };

  // Done is the phone's "Check what you need": the meals join the plan from "You may need", so they aren't added yet.
  const done = () => {
    if (!recipe) return;
    if (note !== (notes[recipe.id] ?? '')) dispatch({ type: 'saveNote', recipeId: recipe.id, note });
    const entries = draftRows(draft).map((r) => ({ ...r, recipeId: recipe.id, servings, amounts: Object.keys(amounts).length ? amounts : undefined }));
    if (!entries.length) return;
    dispatch({
      type: 'reviewNeeds',
      entries,
      days: [...new Set(entries.map((e) => e.day))],
      text: 'Plans added!',
      back: { screen: 'recipe', recipeId: recipe.id, returnTo: 'home', plan: true },
      pending: true,
    });
    onReview();
  };

  const replace = () => {
    if (!replacing || !recipe) return;
    dispatch({ type: 'replaceMeal', day: replacing.day, meal: replacing.meal, from: replacing.recipeId, to: recipe.id });
    onReplaced(recipe.id, replacing.day);
  };

  const chips = (
    <SelectedDates
      size={recipe ? 'md' : 'lg'}
      noButton={!recipe && draft.dates.length === 0}
      pending={
        draft.pendingDay
          ? {
              day: draft.pendingDay,
              onPick: (meal) =>
                dispatch({
                  type: 'updateDraft',
                  draft: {
                    pendingDay: undefined,
                    dates: draft.dates.includes(draft.pendingDay!) ? draft.dates : [...draft.dates, draft.pendingDay!],
                    types: { ...draft.types, [draft.pendingDay!]: [meal] },
                  },
                }),
              onRemove: () => dispatch({ type: 'updateDraft', draft: { pendingDay: undefined } }),
            }
          : undefined
      }
      dates={[...draft.dates].sort().flatMap((day) => draftTypes(draft, day).map((meal) => ({ day, meal })))}
      editing={calendarEdit}
      onCalendar={onCalendar}
      onRemove={removeChip}
      onChangeMeal={(day, from, to) =>
        dispatch({ type: 'updateDraft', draft: { types: { ...draft.types, [day]: [...new Set(draftTypes(draft, day).map((t) => (t === from ? to : t)))] } } })
      }
    />
  );

  return (
    <SidePanel
      onClose={onClose}
      label="Create a plan"
      // Search steps: Figma create a plan-1/-2 (440, 40px sides). Recipe step: the card-detail panel.
      padLeft={recipe ? 44 : 40}
      padRight={recipe ? 48 : 40}
      footer={
        // Figma "card-detail panel (no date yet)" has no button until a day is picked.
        recipe && (
          <div className={styles.footerRow}>
            <Button variant="outline" size="lg" onClick={() => dispatch({ type: 'updateDraft', draft: { recipeId: null } })}>
              Back
            </Button>
            {replacing && recipe && recipe.id !== replacing.recipeId && (
              <Button variant="default" size="lg" onClick={replace}>
                Replace the recipe
              </Button>
            )}
            {draft.dates.length > 0 && (
              <Button variant="default" size="lg" onClick={done}>
                Check what you need
              </Button>
            )}
          </div>
        )
      }
    >
      <PanelHeader
        onCollapse={onClose}
        actions={
          recipe
            ? [
                { icon: 'share', label: 'Share', onClick: hint('Sharing isn’t built yet') },
                { icon: 'bookmark', label: 'Bookmark', onClick: hint('Bookmarks aren’t built yet') },
              ]
            : undefined
        }
      />
      {recipe ? (
        <div className={styles.detail}>
          {chips}
          <RecipeBody
            perRow={4}
            stockOrientation="vertical"
            recipe={recipe}
            titleAction={
              <Link variant="outline-all" aria-label="Choose another recipe" onClick={() => dispatch({ type: 'updateDraft', draft: { recipeId: null } })}>
                <Icon name="search" size={16} />
              </Link>
            }
            servings={servings}
            onServings={setServings}
            amounts={amounts}
            onAmount={setAmount}
            note={note}
            onNote={setNote}
            onAddIngredient={hint('Adding ingredients isn’t built yet')}
          />
        </div>
      ) : (
        <div className={styles.search}>
          {(draft.dates.length > 0 || draft.pendingDay) && chips}
          {/* The phone's "Choosing a recipe": search with the filter, then For you / Use what you have / Saved */}
          <ChooseRecipe flush showAll listHeight={477} onChoose={choose} />
        </div>
      )}
    </SidePanel>
  );
}
