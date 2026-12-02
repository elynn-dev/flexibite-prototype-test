import { useEffect, useLayoutEffect, useState, type PointerEvent, type ReactNode } from 'react';
import styles from './PushPanel.module.css';

// Widths the user dragged to, per panel kind, so the next panel of that kind opens at the same width.
const savedWidths = new Map<string, number>();
// How many push panels are on screen. A panel that replaces another (recipe → recipe) doesn't slide in again.
let mounted = 0;

/** Room the page keeps beside a panel while it is dragged wider. */
const PAGE_MIN = 560;

interface PushPanelProps {
  /** Which kind of panel this is: a dragged width is remembered per id. */
  id: string;
  /** Width from the Figma frame. */
  width: number;
  /** Narrowest the panel can be dragged to. */
  minWidth?: number;
  children: ReactNode;
}

/**
 * Web side column: fixed on the right, slides in, pushes the page aside (the page's right padding follows
 * the --panel-push variable) and can be resized by dragging its left edge.
 */
export function PushPanel({ id, width, minWidth = Math.min(width, 400), children }: PushPanelProps) {
  const [wanted, setWanted] = useState(() => savedWidths.get(id) ?? width);
  const [slide] = useState(() => mounted === 0);
  const [viewport, setViewport] = useState(() => window.innerWidth);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const onResize = () => setViewport(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const shown = Math.round(Math.min(Math.max(wanted, minWidth), Math.max(minWidth, viewport - PAGE_MIN)));

  useLayoutEffect(() => {
    mounted += 1;
    return () => {
      mounted -= 1;
      if (mounted === 0) document.documentElement.style.setProperty('--panel-push', '0px');
    };
  }, []);

  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--panel-push', `${shown}px`);
  }, [shown]);

  useEffect(() => {
    document.documentElement.classList.toggle('panel-dragging', dragging);
    return () => document.documentElement.classList.remove('panel-dragging');
  }, [dragging]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setWanted(window.innerWidth - e.clientX);
  };
  const onPointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    setWanted(shown);
    savedWidths.set(id, shown);
  };

  return (
    <div className={`${styles.frame} ${slide ? styles.slide : ''}`} style={{ width: shown }}>
      {children}
      <div
        className={`${styles.handle} ${dragging ? styles.active : ''}`}
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panel"
        aria-valuenow={shown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={() => {
          setWanted(width);
          savedWidths.delete(id);
        }}
      />
    </div>
  );
}
