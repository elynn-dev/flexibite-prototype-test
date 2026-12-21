import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import type { Feeling } from '../data/types';
import { RATINGS } from '../data/ratings';
import styles from './ReviewSlider.module.css';

/** Figma ".slider" sizes: lg is a 238 × 10 track with 3px dots and an 18px handle (16px while pressed,
 *  handle state=action); sm is 6px tall with 2px dots and a 14px handle, as wide as its card. */
const SIZE = {
  lg: { track: 10, dot: 3, handle: 18, pressed: 16, width: 238, dotsRight: 18 },
  sm: { track: 6, dot: 2, handle: 14, pressed: 12, width: 142, dotsRight: 18 },
  /** The Log sheet's rating box: a 12px track as wide as the box, dots 14px in from both ends. */
  fill: { track: 12, dot: 3, handle: 18, pressed: 16, width: 301, dotsRight: 14 },
};
/** The dots sit 14px in from the left (and 18px from the right, 14 on the Log sheet's). */
const DOTS_LEFT = 14;
/** Figma's default: state=rate-3 (Okay). */
const START = 2;

interface ReviewSliderProps {
  name: string;
  size?: 'lg' | 'sm' | 'fill';
  /** Where the handle starts (default Okay). */
  value?: Feeling;
  /** While sliding and as it settles: the rating under the handle (the card shows it, Figma state=action);
   *  null if the slide is cancelled. */
  onSlide?: (feeling: Feeling | null) => void;
  /** The handle was let go on a stop (after it settles there). */
  onPick?: (feeling: Feeling) => void;
}

/** Figma ".slider": five stops, Disliked to Love it!, starting at Okay. The handle follows the finger over a
 *  Neutral/300 active track, the dot under it hides, and on release it settles on the nearest stop
 *  (0.3s ease-out). Arrow keys step, Enter picks. */
export function ReviewSlider({ name, size = 'lg', value, onSlide, onPick }: ReviewSliderProps) {
  const s = SIZE[size];
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(s.width);
  const [stop, setStop] = useState(value ? Math.max(0, RATINGS.findIndex((r) => r.feeling === value)) : START);
  /** The handle's centre while dragging; null when it rests on its stop. */
  const [dragX, setDragX] = useState<number | null>(null);
  const grab = useRef(0);
  const dragging = useRef(false);

  // sm fills its card, so the stops follow the measured width.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth || s.width);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [s.width]);

  const step = (width - DOTS_LEFT - s.dotsRight - s.dot) / (RATINGS.length - 1);
  const dotLeft = (i: number) => DOTS_LEFT + i * step;
  const centreOf = (i: number) => dotLeft(i) + s.dot / 2;
  const nearest = (x: number) => Math.max(0, Math.min(RATINGS.length - 1, Math.round((x - centreOf(0)) / step)));

  const x = dragX ?? centreOf(stop);
  const current = dragX === null ? stop : nearest(dragX);
  const pressed = dragX !== null;
  const handle = pressed ? s.pressed : s.handle;

  const xAt = (e: PointerEvent) => {
    const left = e.clientX - ref.current!.getBoundingClientRect().left - grab.current;
    return Math.min(centreOf(RATINGS.length - 1), Math.max(centreOf(0), left));
  };

  const pick = (i: number) => {
    setStop(i);
    // The rating stays shown on the picked stop while the handle settles, until the card turns complete.
    onSlide?.(RATINGS[i].feeling);
    if (onPick) setTimeout(() => onPick(RATINGS[i].feeling), 350);
  };

  const onDown = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const left = e.clientX - ref.current!.getBoundingClientRect().left;
    // Grabbing the handle keeps the finger where it took hold; pressing the track brings the handle there.
    grab.current = Math.abs(left - x) <= s.handle / 2 ? left - x : 0;
    dragging.current = true;
    const nx = xAt(e);
    setDragX(nx);
    onSlide?.(RATINGS[nearest(nx)].feeling);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging.current) return;
    const nx = xAt(e);
    setDragX(nx);
    onSlide?.(RATINGS[nearest(nx)].feeling);
  };
  const onUp = (e: PointerEvent) => {
    if (!dragging.current) return;
    dragging.current = false;
    setDragX(null);
    pick(nearest(xAt(e)));
  };
  const onCancel = () => {
    dragging.current = false;
    setDragX(null);
    onSlide?.(null);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(stop);
      return;
    }
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    // Home steps its days on the arrow keys; here they move the handle.
    e.stopPropagation();
    const next = Math.min(RATINGS.length - 1, Math.max(0, stop + d));
    setStop(next);
    onSlide?.(RATINGS[next].feeling);
  };

  return (
    <div
      ref={ref}
      className={`${styles.slider} ${styles[size]} ${pressed ? styles.dragging : ''}`}
      style={{ '--track': `${s.track}px`, '--dot': `${s.dot}px` } as CSSProperties}
      role="slider"
      tabIndex={0}
      aria-label={`How was ${name}?`}
      aria-valuemin={1}
      aria-valuemax={RATINGS.length}
      aria-valuenow={current + 1}
      aria-valuetext={RATINGS[current].label}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onCancel}
      onKeyDown={onKey}
    >
      {/* bg (the rating box's slider): the blue under the handle, from the left end to its centre */}
      <span className={styles.bg} style={{ width: x }} />
      {/* active-track: up to the handle's left edge */}
      <span className={styles.active} style={{ width: Math.max(0, x - handle / 2) }} />
      {/* inactive-track (the rating box's slider): from the handle's right edge to the end */}
      <span className={styles.inactive} style={{ left: x + handle / 2 }} />
      {RATINGS.map((r, i) => (
        <span key={r.feeling} className={`${styles.dot} ${i < current ? styles.dotActive : ''}`} style={{ left: dotLeft(i), opacity: i === current ? 0 : 1 }} />
      ))}
      <span className={styles.handle} style={{ left: x - handle / 2, width: handle, height: handle }} />
    </div>
  );
}
