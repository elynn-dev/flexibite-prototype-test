import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { DayKey, PlannedMeal } from '../data/types';

export interface MealDrag {
  from: DayKey;
  plan: PlannedMeal;
  /** Where the dragged card's top left corner is, and its width. */
  x: number;
  y: number;
  width: number;
  overDay: DayKey | null;
}

/**
 * Dragging a calendar card onto another day, as on the phone's Edit plans: it starts after 6px, so a click
 * still opens the meal. Days are found by their data-day.
 */
export function useMealDrag(onDrop: (from: DayKey, plan: PlannedMeal, to: DayKey) => void) {
  const [drag, setDrag] = useState<MealDrag | null>(null);
  const listeners = useRef<AbortController>(undefined);
  useEffect(() => () => listeners.current?.abort(), []);

  const startDrag = (from: DayKey, plan: PlannedMeal) => (e: ReactPointerEvent<HTMLElement>) => {
    const card = (e.target as Element).closest('button');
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
      const day = document.elementFromPoint(m.clientX, m.clientY)?.closest<HTMLElement>('[data-day]');
      current = {
        from,
        plan,
        x: box.left + m.clientX - startX,
        y: box.top + m.clientY - startY,
        width: box.width,
        overDay: day?.dataset.day ?? null,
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
      if (u.type === 'pointerup' && current.overDay && current.overDay !== from) onDrop(from, plan, current.overDay);
    };
    window.addEventListener('pointermove', onMove, { signal });
    window.addEventListener('pointerup', onEnd, { signal });
    window.addEventListener('pointercancel', onEnd, { signal });
  };

  return { drag, startDrag };
}
