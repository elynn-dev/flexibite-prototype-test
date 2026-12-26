import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { TODAY } from '../../lib/dates';
import { PanelHeader } from '../../components/PanelHeader';
import type { DayKey, MealTime, RecipeId } from '../../data/types';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { RecipeBody } from '../../screens/recipe/RecipeBody';
import { openingRows, type RecipeRow } from '../../screens/recipe/recipeRows';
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
  /** The search button by the title: on to the planning page. */
  onSearch: (slot?: { day: DayKey; meal: MealTime }) => void;
  onClose: () => void;
  /** Opened from the profile's Log: with the Log tab, showing it first. */
  withLog?: boolean;
  /** Opened from a note on the Notes list: the page scrolls to the note and is ready to type in it. */
  focusNote?: boolean;
}

/**
 * Figma "L2 · Home(open recipe)": the recipe in the side panel. Same as the phone's recipe page: it opens on the
 * meal that was clicked and lists what's still coming of the same recipe, each date with its own servings;
 * a date picked on the calendar moves the selected one. Save stays disabled until something changes.
 */
export function RecipePanel({ recipeId, day, move, calendarEdit, onCalendar, onSearch, onClose, withLog, focusNote }: RecipePanelProps) {
  const { plans, servings: saved, notes } = usePlanner();
  const dispatch = usePlannerDispatch();
  const recipe = WEB_RECIPES[recipeId];

  const [opening] = useState<RecipeRow[]>(() => {
    const slot = plans[day]?.find((p) => p.recipeId === recipeId);
    return openingRows(plans, recipeId, slot ? { day, meal: slot.meal } : null, saved);
  });
  const [rows, setRows] = useState<RecipeRow[]>(opening);
  const [activeId, setActiveId] = useState<string | null>(opening[0]?.id ?? null);
  // A recipe with no date yet (from the shelf): one set of servings
  const [freeServings, setFreeServings] = useState(saved[recipeId] ?? 1);
  const [note, setNote] = useState(notes[recipeId] ?? '');
  const [dirty, setDirty] = useState(false);
  const active = rows.find((r) => r.id === activeId) ?? null;
  const servings = active ? active.servings : freeServings;

  // A day and meal picked on the calendar: the selected date moves there (anything already there folds into it).
  useEffect(() => {
    if (!move || !activeId) return;
    setRows((rs) => {
      const cur = rs.find((r) => r.id === activeId);
      if (!cur || (cur.day === move.day && cur.meal === move.meal)) return rs;
      return rs.filter((r) => r.id === activeId || !(r.day === move.day && r.meal === move.meal)).map((r) => (r.id === activeId ? { ...r, day: move.day, meal: move.meal } : r));
    });
    setDirty(true);
  }, [move, activeId]);

  const setServings = (n: number) => {
    if (n === servings) return;
    setDirty(true);
    if (active) setRows((rs) => rs.map((r) => (r.id === active.id ? { ...r, servings: n } : r)));
    else setFreeServings(n);
  };

  // Amounts edited on the ingredient cards: for the selected date, or for the recipe when it has no date yet.
  const [freeAmounts, setFreeAmounts] = useState<Record<string, number>>({});
  const setAmount = (id: string, perServing: number | undefined) => {
    const apply = (m: Record<string, number>) => {
      const next = { ...m };
      if (perServing === undefined) delete next[id];
      else next[id] = perServing;
      return next;
    };
    setDirty(true);
    if (active) setRows((rs) => rs.map((r) => (r.id === active.id ? { ...r, amounts: apply(r.amounts) } : r)));
    else setFreeAmounts(apply);
  };

  const removeDate = (d: DayKey, meal: MealTime) => {
    const rest = rows.filter((r) => !(r.day === d && r.meal === meal));
    setRows(rest);
    if (active && active.day === d && active.meal === meal) setActiveId(rest[0]?.id ?? null);
    setDirty(true);
  };

  const notBuilt = (what: string) => () =>
    dispatch({ type: 'showToast', toast: { kind: 'hint', text: `${what} isn't built yet`, durationMs: 2200 } });

  const save = () => {
    dispatch({ type: 'saveNote', recipeId, note });
    if (opening.length || rows.length) {
      dispatch({
        type: 'saveRecipeEdits',
        recipeId,
        originals: opening.flatMap((r) => (r.from ? [r.from] : [])),
        rows: rows.map((r) => ({ day: r.day, meal: r.meal, servings: r.servings, amounts: r.amounts, from: r.from })),
        servings: active?.servings ?? rows[0]?.servings ?? servings,
        stay: true,
      });
    } else dispatch({ type: 'saveRecipe', recipeId, servings });
    onClose();
  };

  return (
    <SidePanel
      onClose={onClose}
      label="Recipe"
      footer={
        // Figma button-container: Back (outline) and Save, equal widths
        <div className={styles.footerRow}>
          <Button variant="outline" size="lg" onClick={onClose}>
            Back
          </Button>
          <Button variant="default" size="lg" disabled={!dirty} onClick={save}>
            Save
          </Button>
        </div>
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
          dates={rows.map((r) => ({ day: r.day, meal: r.meal }))}
          editing={calendarEdit}
          onCalendar={onCalendar}
          selected={rows.length > 1 && active ? { day: active.day, meal: active.meal } : undefined}
          onSelect={(d, m) => setActiveId(rows.find((r) => r.day === d && r.meal === m)?.id ?? null)}
          onRemove={removeDate}
          isNew={(d, m) => !rows.find((r) => r.day === d && r.meal === m)?.from}
          onChangeMeal={(d, from, to) => {
            setRows((rs) => rs.map((r) => (r.day === d && r.meal === from ? { ...r, meal: to } : r)));
            setDirty(true);
          }}
        />
        <RecipeBody
          recipe={recipe}
          perRow={4}
          withLog={withLog}
          stockOrientation="vertical"
          titleAction={
            <Link variant="outline-all" aria-label="Search recipes" onClick={() => onSearch(active?.from && active.from.day >= TODAY ? { day: active.from.day, meal: active.from.meal } : undefined)}>
              <Icon name="search" size={16} />
            </Link>
          }
          servings={servings}
          onServings={setServings}
          amounts={active ? active.amounts : freeAmounts}
          onAmount={setAmount}
          note={note}
          onNote={(v) => {
            setNote(v);
            setDirty(true);
          }}
          onAddIngredient={notBuilt('Adding ingredients')}
          focusNote={focusNote}
        />
      </div>
    </SidePanel>
  );
}
