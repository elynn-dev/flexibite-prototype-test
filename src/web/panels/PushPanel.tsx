import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import styles from './PushPanel.module.css';

// Widths the user dragged to, per panel kind, so the next panel of that kind opens at the same width.
const savedWidths = new Map<string, number>();
// How many push panels are on screen. A panel that replaces another (recipe → recipe) doesn't slide in again.
let mounted = 0;

/** Room the page keeps beside a panel while it is dragged wider. */
const PAGE_MIN = 560;

/** A still copy of a closing panel: React takes the real one away at once, the copy slides out. */
function snapshot(frame: HTMLElement) {
  const copy = frame.cloneNode(true) as HTMLElement;
  const from = frame.querySelectorAll<HTMLElement>('*');
  const to = copy.querySelectorAll<HTMLElement>('*');
  const scrolled: [HTMLElement, number, number][] = [];
  from.forEach((el, i) => {
    if (el.scrollTop || el.scrollLeft) scrolled.push([to[i], el.scrollTop, el.scrollLeft]);
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      (to[i] as HTMLInputElement).value = el.value;
      to[i].removeAttribute('name');
    }
  });
  copy.style.setProperty('--from', getComputedStyle(frame).transform);
  copy.classList.remove(styles.slide);
  copy.classList.add(styles.leaving);
  copy.inert = true;
  copy.addEventListener('animationend', (e) => e.target === copy && copy.remove());
  return () => {
    document.body.append(copy);
    scrolled.forEach(([el, top, left]) => el.scrollTo({ top, left, behavior: 'instant' }));
  };
}

interface PushPanelProps {
  /** Which kind of panel this is: a dragged width is remembered per id. */
  id: string;
  /** Width from the Figma frame. */
  width: number;
  /** Narrowest the panel can be dragged to. */
  minWidth?: number;
  /** Clicking outside the panel closes it, except on anything inside [data-keep-panel]. */
  onClose: () => void;
  children: ReactNode;
}

/**
 * Web side column: fixed on the right, slides in, pushes the page aside (the page's right padding follows
 * the --panel-push variable) and can be resized by dragging its left edge.
 */
export function PushPanel({ id, width, minWidth = Math.min(width, 400), onClose, children }: PushPanelProps) {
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

  const frameRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const frame = frameRef.current;
    mounted += 1;
    return () => {
      mounted -= 1;
      if (mounted > 0) return;
      document.documentElement.style.setProperty('--panel-push', '0px');
      // Slides out, unless another panel takes its place in the same update.
      const slideOut = frame && snapshot(frame);
      queueMicrotask(() => mounted === 0 && slideOut?.());
    };
  }, []);

  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--panel-push', `${shown}px`);
  }, [shown]);

  useEffect(() => {
    document.documentElement.classList.toggle('panel-dragging', dragging);
    return () => document.documentElement.classList.remove('panel-dragging');
  }, [dragging]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    // Only a press that began outside while this panel was open counts (not the click that opened it).
    let pressedOutside = false;
    const inside = (e: Event) => e.composedPath().includes(frame);
    const onDown = (e: Event) => {
      pressedOutside = !inside(e);
    };
    const onClick = (e: Event) => {
      const outside = pressedOutside && !inside(e);
      pressedOutside = false;
      const keep = e.composedPath().some((el) => el instanceof HTMLElement && el.dataset.keepPanel !== undefined);
      if (!outside || keep) return;
      // Let the clicked control act first: if it replaced this panel, there is nothing left to close.
      setTimeout(() => frame.isConnected && onClose());
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('click', onClick);
    };
  }, [onClose]);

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
    <div ref={frameRef} className={`${styles.frame} ${slide ? styles.slide : ''}`} style={{ width: shown }}>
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
