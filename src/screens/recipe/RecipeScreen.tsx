import { useCallback, useState } from 'react';
import { Button } from '../../components/Button';
import { OverlayHeader } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { SelectedDate } from '../../components/SelectedDate';
import { DatePicker } from '../../overlays/assistant/DatePicker';
import { ToastMessage } from '../../components/ToastMessage';
import { RECIPES } from '../../data/recipes';
import type { DayKey, MealTime, RecipeId } from '../../data/types';
import { TODAY, chipLabel } from '../../lib/dates';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { draftTypes } from '../../state/plannerReducer';
import { RecipeBody } from './RecipeBody';
import { openingRows, type RecipeRow } from './recipeRows';
import styles from './RecipeScreen.module.css';

/** Recipe page (Figma drag-0-1). */
export function RecipeScreen({ recipeId }: { recipeId: RecipeId }) {
  const { plans, servings: savedServings, notes: savedNotes, toast, recipeMode, recipeReturnTo, recipeSlot, draft, editBase } = usePlanner();
  const dispatch = usePlannerDispatch();
  const dismissToast = useCallback(() => dispatch({ type: 'clearToast' }), [dispatch]);
  const recipe = RECIPES[recipeId];
  // In the Create-a-plan flow the chips show the plan being made, and the button says Save.
  const planMode = recipeMode === 'plan';

  // Opened from a meal's card: that meal's date. Then what's still coming: from today on and not cooked yet.
  // Each date keeps its own servings and amounts, so the page edits one date at a time.
  const [opening] = useState<RecipeRow[]>(() => (planMode ? [] : openingRows(plans, recipeId, recipeSlot, savedServings)));
  // Nothing here is saved until Done: the dates (removed, moved to another meal time, added) and each date's
  // servings and amounts. Closing the page with × leaves all of it as it was.
  const [rows, setRows] = useState<RecipeRow[]>(opening);
  const [activeId, setActiveId] = useState<string | null>(opening[0]?.id ?? null);
  // Planning (and a recipe with no dates): one set of servings and amounts for what is added.
  const [freeServings, setFreeServings] = useState(savedServings[recipeId] ?? 1);
  const [freeAmounts, setFreeAmounts] = useState<Record<string, number>>(() => (planMode ? (draft.amounts ?? {}) : {}));
  const [note, setNote] = useState(savedNotes[recipeId] ?? '');
  // Something on the page changed: Done saves it.
  const [dirty, setDirty] = useState(false);
  // Choose a date: the calendar.
  const [picking, setPicking] = useState(false);
  // Tapping a date: the calendar opens on it, to move it.
  const [moving, setMoving] = useState<RecipeRow | null>(null);
  const needsDate = planMode && !draft.dates.length;
  // Planning from Home, the pantry or the profile: the shopping is checked before the meal joins the plan. Edit plans does its own.
  // A recipe picked in the recipe list after Home's or the Pantry's See more (draft.from) counts as planned from there too.
  const planFrom = recipeReturnTo === 'build' ? draft.from : recipeReturnTo;
  const checkFirst = planMode && (planFrom === 'home' || planFrom === 'pantry' || planFrom === 'profile');

  const chips: RecipeRow[] = planMode
    ? [...draft.dates].sort().map((day) => ({ id: day, day, meal: draftTypes(draft, day)[0], servings: freeServings, amounts: freeAmounts }))
    : rows;
  const active = planMode ? null : (rows.find((r) => r.id === activeId) ?? null);
  const servings = active ? active.servings : freeServings;
  const amounts = active ? active.amounts : freeAmounts;
  const several = !planMode && rows.length > 1;

  const setServings = (n: number) => {
    if (n !== servings) setDirty(true);
    if (active) setRows((rs) => rs.map((r) => (r.id === active.id ? { ...r, servings: n } : r)));
    else setFreeServings(n);
  };
  const setAmount = (id: string, perServing: number | undefined) => {
    setDirty(true);
    const apply = (m: Record<string, number>) => {
      const next = { ...m };
      if (perServing === undefined) delete next[id];
      else next[id] = perServing;
      return next;
    };
    if (active) setRows((rs) => rs.map((r) => (r.id === active.id ? { ...r, amounts: apply(r.amounts) } : r)));
    else {
      const next = apply(freeAmounts);
      setFreeAmounts(next);
      // Planning: the draft carries the edits, so "You may need" counts the ingredients as they are now.
      if (planMode) dispatch({ type: 'updateDraft', draft: { amounts: next } });
    }
  };

  // New = being planned now: the Create-a-plan dates, or (opened from Edit plans) a meal that wasn't on the
  // plan when Edit plans opened. Everything else was already planned.
  const fromEdit = recipeReturnTo === 'edit' && !!editBase;
  const isNew = (day: DayKey, meal: MealTime) =>
    planMode || (fromEdit && !(editBase?.[day] ?? []).some((p) => p.recipeId === recipeId && p.meal === meal));

  // A date added or moved on this page isn't saved yet: it shows as a new date (outline, no check) until Done.
  const changed = (c: RecipeRow) => !planMode && (!c.from || c.from.day !== c.day || c.from.meal !== c.meal);

  const removeChip = (chip: RecipeRow) => {
    if (planMode) {
      dispatch({ type: 'updateDraft', draft: { dates: draft.dates.filter((d) => d !== chip.day) } });
      return;
    }
    const rest = rows.filter((r) => r.id !== chip.id);
    setRows(rest);
    if (activeId === chip.id) setActiveId(rest[0]?.id ?? null);
    setDirty(true);
  };

  const changeMeal = (chip: RecipeRow, to: MealTime) => {
    if (planMode) dispatch({ type: 'updateDraft', draft: { types: { ...draft.types, [chip.day]: [to] } } });
    else {
      setRows((rs) => rs.map((r) => (r.id === chip.id ? { ...r, meal: to } : r)));
      setDirty(true);
    }
  };

  const addDate = (day: DayKey, meal: MealTime) => {
    setPicking(false);
    if (moving) {
      const from = moving;
      setMoving(null);
      if (planMode) {
        dispatch({
          type: 'updateDraft',
          draft: { dates: [...new Set([...draft.dates.filter((d) => d !== from.day), day])], types: { ...draft.types, [day]: [meal] } },
        });
        return;
      }
      // Moved here; anything already on that day and meal time is the same plan, so it folds into this one.
      setRows((rs) => rs.filter((r) => r.id === from.id || !(r.day === day && r.meal === meal)).map((r) => (r.id === from.id ? { ...r, day, meal } : r)));
      setActiveId(from.id);
      setDirty(true);
      dispatch({ type: 'showToast', toast: { kind: 'hint', text: `Moved to ${chipLabel(day)}. Done to save`, durationMs: 2600 } });
      return;
    }
    if (planMode) {
      dispatch({ type: 'updateDraft', draft: { dates: [...new Set([...draft.dates, day])], types: { ...draft.types, [day]: [meal] } } });
      return;
    }
    if (rows.some((r) => r.day === day && r.meal === meal)) return;
    const row: RecipeRow = { id: `new|${day}|${meal}`, day, meal, servings: freeServings, amounts: { ...freeAmounts } };
    setRows([...rows, row]);
    setActiveId(row.id);
    setDirty(true);
  };

  // Done: save any change, then "You may need" for this recipe's upcoming meals (from the You-may-need page
  // itself, or with nothing coming up, it just goes back).
  const done = () => {
    if (dirty) dispatch({ type: 'saveNote', recipeId, note });
    if (planMode && checkFirst) {
      // Check what you need: the meals join the plan from You may need, so they aren't added yet.
      const entries = [...draft.dates].sort().map((day) => ({
        day,
        meal: draftTypes(draft, day)[0],
        recipeId,
        servings,
        amounts: Object.keys(amounts).length ? amounts : undefined,
      }));
      dispatch({
        type: 'reviewNeeds',
        entries,
        days: entries.map((e) => e.day),
        text: 'Plans added!',
        back: { screen: 'recipe', recipeId, returnTo: recipeReturnTo, plan: true },
        pending: true,
      });
      return;
    }
    if (planMode) {
      dispatch({ type: 'saveRecipe', recipeId, servings, amounts: Object.keys(amounts).length ? amounts : undefined });
      return;
    }
    if (dirty) {
      dispatch({
        type: 'saveRecipeEdits',
        recipeId,
        originals: opening.flatMap((r) => (r.from ? [r.from] : [])),
        rows: rows.map((r) => ({ day: r.day, meal: r.meal, servings: r.servings, amounts: r.amounts, from: r.from })),
        servings: active?.servings ?? rows[0]?.servings ?? servings,
      });
    } else dispatch({ type: 'closeRecipe' });
    // Back to the page it came from when that page already handles shopping: You may need, or Edit plans
    // (its "See what to buy" lists only the meals added there).
    if (recipeReturnTo === 'shop' || recipeReturnTo === 'edit') return;
    const entries = rows
      .filter((r) => r.day >= TODAY && !r.done)
      .map((r) => ({ day: r.day, meal: r.meal, recipeId, servings: r.servings, amounts: Object.keys(r.amounts).length ? r.amounts : undefined }));
    if (!entries.length) return;
    dispatch({
      type: 'reviewNeeds',
      entries,
      days: dirty ? entries.map((e) => e.day) : [],
      text: dirty ? 'Changes saved!' : undefined,
      back: { screen: 'recipe', recipeId, returnTo: recipeReturnTo },
    });
  };

  return (
    <section className={styles.screen} aria-label="Recipe">
      {/* Figma overlay-header: back on the left, close on the right */}
      <OverlayHeader
        // The share icon stays; there is nothing to share to until the iOS app page exists.
        onShare={() => undefined}
        onBack={() => dispatch(planMode && recipeReturnTo === 'build' ? { type: 'navigate', screen: 'build' } : { type: 'closeRecipe' })}
        onClose={() => dispatch(planMode && recipeReturnTo === 'build' ? { type: 'navigate', screen: 'home' } : { type: 'closeRecipe' })}
      />

      <div className={styles.main}>
        {/* The calendar button, then the dates. Planning waits for the first date (Choose a date); on a saved
            recipe the button stays even when every date was removed, to add one. */}
        {(chips.length > 0 || !planMode) && (
        <div className={styles.selectedDates}>
          <Button
            variant="default"
            className={styles.dateButton}
            aria-label="Edit dates"
            onClick={() => setPicking(true)}
          >
            <Icon name="calendar" size={20} />
          </Button>
          <div className={`${styles.dateChips} hide-scrollbar`}>
            {/* The dates being planned now come first, then the ones already planned (each by date). */}
            {[...chips.filter((c) => isNew(c.day, c.meal)), ...chips.filter((c) => !isNew(c.day, c.meal))].map((chip) => (
              <SelectedDate
                key={chip.id}
                day={chip.day}
                meal={chip.meal}
                state={isNew(chip.day, chip.meal) || changed(chip) ? 'new' : 'planned'}
                taken={planMode ? [] : rows.filter((r) => r.day === chip.day && r.id !== chip.id).map((r) => r.meal)}
                selected={several ? chip.id === activeId : undefined}
                onSelect={() => {
                  setActiveId(chip.id);
                  setMoving(chip);
                }}
                onRemove={() => removeChip(chip)}
                onChangeMeal={(to) => changeMeal(chip, to)}
              />
            ))}
          </div>
        </div>
        )}

        {toast && (
          <div className={chips.length ? styles.toast : undefined}>
            <ToastMessage toast={toast} onDismiss={dismissToast} />
          </div>
        )}

        <RecipeBody
          recipe={recipe}
          servings={servings}
          onServings={setServings}
          amounts={amounts}
          onAmount={setAmount}
          note={note}
          onNote={(v) => {
            setNote(v);
            setDirty(true);
          }}
        />
      </div>

      <div className={styles.footer}>
        <Button
          variant="default"
          size="lg"
          onClick={needsDate ? () => setPicking(true) : done}
        >
          {needsDate ? 'Choose a date' : checkFirst ? 'Check what you need' : planMode ? 'Add to plan' : 'Done'}
        </Button>
      </div>
      {(picking || moving) && (
        <DatePicker
          current={moving?.day}
          onClose={() => {
            setPicking(false);
            setMoving(null);
          }}
          onPick={addDate}
        />
      )}
    </section>
  );
}
