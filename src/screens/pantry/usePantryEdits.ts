import { useEffect, useRef, useState } from 'react';
import type { PantryItem, PantryShelf, UsedIngredient } from '../../data/types';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { SHELVES } from './pantryData';
import { applyToPantry } from '../../data/pantryUse';

/** Pantry edits with a snack bar and Undo, shared by the phone Pantry and the web Pantry page. */
export function usePantryEdits() {
  const { pantry, usedIngredients } = usePlanner();
  const dispatch = usePlannerDispatch();
  /** Snack bar text plus the pantry to go back to on Undo. */
  const [snack, setSnack] = useState<{ text: string; before: { pantry: PantryItem[]; used: UsedIngredient[] } } | null>(null);
  const snackTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(snackTimer.current), []);

  /** Put the card at the end of the shelf it was dropped on; the sheet's shelf menu follows. */
  const moveToShelf = (name: string, shelf: PantryShelf) => {
    const moved = pantry.find((p) => p.name === name);
    if (!moved) return;
    const rest = pantry.filter((p) => p.name !== name);
    // After the last card on this shelf (or a shelf above it) in the same place, else at the end.
    const target = SHELVES.indexOf(shelf);
    let before = -1;
    rest.forEach((p, i) => {
      if (p.location === moved.location && SHELVES.indexOf(p.shelf ?? 'Top') <= target) before = i;
    });
    const at = before >= 0 ? before + 1 : rest.length;
    showSnack(`Moved to ${shelf.toLowerCase()} shelf`);
    dispatch({ type: 'setPantry', pantry: [...rest.slice(0, at), { ...moved, shelf }, ...rest.slice(at)] });
  };

  const showSnack = (text: string) => {
    setSnack({ text, before: { pantry, used: usedIngredients } });
    clearTimeout(snackTimer.current);
    snackTimer.current = setTimeout(() => setSnack(null), 5000);
  };

  /** Opening a card means its change has been seen: the "New" badge and the red number go. */
  const markSeen = (name: string) => {
    if (pantry.some((p) => p.name === name && p.highlight)) dispatch({ type: 'setPantry', pantry: pantry.map((p) => (p.name === name ? { ...p, highlight: false } : p)) });
  };

  const removeItem = (name: string) => dispatch({ type: 'setPantry', pantry: pantry.filter((p) => p.name !== name) });

  const applyUsed = (index: number) => {
    showSnack('1 ingredient removed');
    dispatch({ type: 'setPantry', pantry: applyToPantry(pantry, usedIngredients[index]), used: usedIngredients.filter((_, i) => i !== index) });
  };

  const saveItem = (next: PantryItem): 'added' | 'updated' | 'unchanged' => {
    const before = pantry.find((p) => p.name === next.name);
    if (!before) {
      showSnack('1 ingredient added');
      dispatch({ type: 'setPantry', pantry: [...pantry.map((p) => ({ ...p, highlight: false })), { ...next, highlight: true, updatedAt: Date.now() }] });
      return 'added';
    }
    const changed =
      before.quantity !== next.quantity || before.level !== next.level || before.location !== next.location || before.unit !== next.unit || before.shelf !== next.shelf;
    if (!changed) return 'unchanged';
    showSnack('1 items updated');
    dispatch({
      type: 'setPantry',
      pantry: pantry.map((p) => (p.name === next.name ? { ...next, highlight: before.quantity !== next.quantity, updatedAt: Date.now() } : { ...p, highlight: false })),
      used: before.quantity !== next.quantity ? usedIngredients.filter((u) => u.name !== next.name) : usedIngredients,
    });
    return 'updated';
  };

  const undo = () => {
    if (!snack) return;
    dispatch({ type: 'setPantry', pantry: snack.before.pantry, used: snack.before.used });
    setSnack(null);
  };

  return { snack, undo, moveToShelf, markSeen, removeItem, applyUsed, saveItem };
}
