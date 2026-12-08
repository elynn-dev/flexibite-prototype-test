import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { DayKey, PlannedMeal } from '../data/types';

export interface MealDrag {
  /** The card's day; null = a recommended recipe. */
  from: DayKey | null;
  plan: PlannedMeal;
  /** Where the dragged card's top left corner is, and its width. */
  x: number;
  y: number;
  width: number;
  overDay: DayKey | null;
  /** Over the delete-button that shows in the card's own day while it's dragged. */
  overDelete: boolean;
}

/**
 * Dragging a calendar card (or a recommended recipe) onto a day, as on the phone's Edit plans: it starts after 6px, so a click
 * still opens the meal. Days are found by their data-day; a card let go on the delete-button
 * (data-drop-delete) is deleted, as on the phone's bin.
 */
export function useMealDrag(
  onDrop: (from: DayKey | null, plan: PlannedMeal, to: DayKey) => void,
  onDelete?: (from: DayKey, plan: PlannedMeal) => void,
) {
  const [drag, setDrag] = useState<MealDrag | null>(null);
  const listeners = useRef<AbortController>(undefined);
  useEffect(() => () => listeners.current?.abort(), []);

  const startDrag = (from: DayKey | null, plan: PlannedMeal) => (e: ReactPointerEvent<HTMLElement>) => {
    const card = (e.target as Element).closest('button') ?? e.currentTarget.querySelector('button');
    if (e.button !== 0 || !card) return;
    const { clientX: startX, clientY: startY, pointerId } = e;
    const box = card.getBoundingClientRect();
    let current: MealDrag | null = null;
    listeners.current?.abort();
    const { signal } = (listeners.current = new AbortController());

    const onMove = (m: PointerEvent) => {
      if (m.pointerId !== pointerId) return;
      if (!current) {
        if (Math.hypot(m.clientX - startX, m.clientY - startY) <= 6) return;
        // Keeps the cards it passes over from reacting to the pointer.
        card.setPointerCapture(pointerId);
      }
      const under = document.elementFromPoint(m.clientX, m.clientY);
      const overDelete = !!from && !!under?.closest('[data-drop-delete]');
      const day = overDelete ? null : under?.closest<HTMLElement>('[data-day]');
      current = {
        from,
        plan,
        x: box.left + m.clientX - startX,
        y: box.top + m.clientY - startY,
        width: box.width,
        overDay: day?.dataset.day ?? null,
        overDelete,
      };
      setDrag(current);
    };
    const onEnd = (u: PointerEvent) => {
      if (u.pointerId !== pointerId) return;
      listeners.current?.abort();
      if (!current) return;
      setDrag(null);
      // The click that follows a drag neither opens the meal nor closes the panel.
      const stop = (c: MouseEvent) => c.stopPropagation();
      window.addEventListener('click', stop, { capture: true });
      setTimeout(() => window.removeEventListener('click', stop, { capture: true }));
      if (u.type !== 'pointerup') return;
      if (current.overDelete && from) onDelete?.(from, plan);
      else if (current.overDay && current.overDay !== from) onDrop(from, plan, current.overDay);
    };
    window.addEventListener('pointermove', onMove, { signal });
    window.addEventListener('pointerup', onEnd, { signal });
    window.addEventListener('pointercancel', onEnd, { signal });
  };

  return { drag, startDrag };
}
