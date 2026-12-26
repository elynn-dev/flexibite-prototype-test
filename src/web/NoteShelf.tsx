import { useState } from 'react';
import { ButtonSmallIcon } from '../components/ButtonSmallIcon';
import { NoteCard } from '../components/NoteCard';
import { RECIPES } from '../data/recipes';
import type { DayKey, MealTime, RecipeId } from '../data/types';
import { MONTH_SHORT, fromKey } from '../lib/dates';
import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import { RECOMMENDED } from './webRecipes';
import styles from './NoteShelf.module.css';

/** The meal time a recipe belongs to: where it is planned, else where the shelf has it, else dinner. */
function mealOf(plans: ReturnType<typeof usePlanner>['plans'], recipeId: RecipeId): MealTime {
  for (const day of Object.keys(plans).sort()) {
    const plan = plans[day]?.find((p) => p.recipeId === recipeId);
    if (plan) return plan.meal;
  }
  return RECOMMENDED.flatMap((r) => r.recipes).find((r) => r.recipeId === recipeId)?.meal ?? 'dinner';
}

/** "DEC 8" */
const dayLabel = (day: DayKey) => {
  const d = fromKey(day);
  return `${MONTH_SHORT[d.getMonth()].toUpperCase()} ${d.getDate()}`;
};

interface NoteShelfProps {
  /** A recipe note's arrow: its page opens, on its note. */
  onOpen: (recipeId: RecipeId) => void;
}

/**
 * Figma "lists" → daily-note (L1 · Home-note): the + that makes a free note, then the notes under the day
 * they were written, newest day first. A recipe's note is the one on its page; a free note is typed in the card.
 */
export function NoteShelf({ onOpen }: NoteShelfProps) {
  const { memos, plans } = usePlanner();
  const dispatch = usePlannerDispatch();
  // The free note just made, ready to type in
  const [fresh, setFresh] = useState<string | null>(null);

  const days = [...new Set(memos.map((m) => m.day))].sort().reverse();
  const add = () => {
    const id = `memo-${Date.now()}`;
    setFresh(id);
    dispatch({ type: 'addMemo', id });
  };

  return (
    <div className={styles.shelf}>
      <ButtonSmallIcon aria-label="Add a note" onClick={add} />
      <div className={`${styles.days} hide-scrollbar`}>
        {days.map((day) => (
          <div key={day} className={styles.day}>
            <span className={`${styles.date} label-sm-regular`}>{dayLabel(day)}</span>
            <div className={styles.notes}>
              {memos
                .filter((m) => m.day === day)
                .map((m) =>
                  m.recipeId ? (
                    <NoteCard
                      key={m.id}
                      type={mealOf(plans, m.recipeId)}
                      text={m.text}
                      recipeName={RECIPES[m.recipeId].name}
                      onOpen={() => onOpen(m.recipeId!)}
                      onClose={() => dispatch({ type: 'removeMemo', id: m.id })}
                    />
                  ) : (
                    <NoteCard
                      key={m.id}
                      type="free"
                      text={m.text}
                      autoFocus={fresh === m.id}
                      onText={(text) => dispatch({ type: 'editMemo', id: m.id, text })}
                      onEmptyBlur={() => dispatch({ type: 'removeMemo', id: m.id })}
                      onClose={() => dispatch({ type: 'removeMemo', id: m.id })}
                    />
                  ),
                )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Print: the notes under their days, as in the Notes list, without the buttons. Hidden on screen. */
export function PrintNotes() {
  const { memos, plans } = usePlanner();
  const days = [...new Set(memos.map((m) => m.day))].sort().reverse();
  if (!days.length) return null;
  return (
    <div className={styles.printNotes}>
      {days.map((day) => (
        <div key={day} className={styles.day}>
          <span className={`${styles.date} label-sm-regular`}>{dayLabel(day)}</span>
          <div className={styles.notes}>
            {memos
              .filter((m) => m.day === day)
              .map((m) => (
                <NoteCard
                  key={m.id}
                  type={m.recipeId ? mealOf(plans, m.recipeId) : 'free'}
                  text={m.text}
                  recipeName={m.recipeId ? RECIPES[m.recipeId].name : undefined}
                  onClose={() => undefined}
                />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
