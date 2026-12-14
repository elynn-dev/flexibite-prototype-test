import { useRef, type MouseEvent, type PointerEvent } from 'react';

/** How far (px) a finger or the mouse has to travel sideways to count as a swipe. */
const SWIPE_PX = 50;

/**
 * Swipe (touch) or click-and-drag (mouse) sideways: `onSwipe(1)` for left (the next one), `onSwipe(-1)` for
 * right (the previous one). Mostly-vertical moves are left to scrolling. A tap right after a swipe is
 * swallowed, so the swipe doesn't also open what it started on.
 */
export function useSwipe(onSwipe: (dir: 1 | -1) => void, enabled = true) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  if (!enabled) return {};
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0) return;
      start.current = { x: e.clientX, y: e.clientY };
      swiped.current = false;
    },
    onPointerUp: (e: PointerEvent) => {
      const s = start.current;
      start.current = null;
      if (!s) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) {
        swiped.current = true;
        onSwipe(dx < 0 ? 1 : -1);
      }
    },
    onPointerCancel: () => {
      start.current = null;
    },
    onClickCapture: (e: MouseEvent) => {
      if (!swiped.current) return;
      swiped.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}
