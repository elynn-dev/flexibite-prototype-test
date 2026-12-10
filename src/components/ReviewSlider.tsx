import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { icons } from '../assets/icons';
import type { Feeling } from '../data/types';
import styles from './ReviewSlider.module.css';

/** Figma ".slider" statuses, left to right: where the knob sits, where its label starts, and the
 *  "feeling" icons (State=dislike / default / like, love is two like hearts). */
const STOPS: { feeling: Feeling; label: string; knob: number; text: number; icons: string[] }[] = [
  { feeling: 'dislike', label: "Didn't like it", knob: 35, text: 0, icons: [icons.feelingDislike] },
  { feeling: 'default', label: 'Ok', knob: 74, text: 75, icons: [icons.feelingDefault] },
  { feeling: 'like', label: 'Enjoyed it', knob: 145, text: 112, icons: [icons.feelingLike] },
  { feeling: 'love', label: 'Loved it', knob: 195, text: 155, icons: [icons.feelingLike, icons.feelingLike] },
];
const KNOB = 18;
/** The knob's travel: the 242px line less the knob. */
const MAX = 242 - KNOB;

const nearest = (x: number) =>
  STOPS.reduce((best, s, i) => (Math.abs(s.knob - x) < Math.abs(STOPS[best].knob - x) ? i : best), 0);

/** Where the label sits for a knob at `x`: at a stop, where Figma puts it; between stops, its offset from
 *  the knob blends from one stop's to the next, so the label rides along with the knob. */
function labelLeft(x: number) {
  const offset = (s: (typeof STOPS)[number]) => s.text - s.knob;
  if (x <= STOPS[0].knob) return x + offset(STOPS[0]);
  for (let i = 0; i < STOPS.length - 1; i++) {
    const a = STOPS[i];
    const b = STOPS[i + 1];
    if (x <= b.knob) return x + offset(a) + ((x - a.knob) / (b.knob - a.knob)) * (offset(b) - offset(a));
  }
  return x + offset(STOPS[STOPS.length - 1]);
}

interface ReviewSliderProps {
  name: string;
  /** The knob was let go on a status (after it settles there). */
  onPick?: (feeling: Feeling) => void;
}

/** Figma ".slider" (255 × 37): how the meal went, from Didn't like it to Loved it. Starts at Ok (status=default).
 *  The knob and its label follow the finger, the feeling changes to the nearest status as it goes, and on
 *  release the knob settles on that status (Figma: smart animate 0.3s ease-out). Arrow keys step, Enter picks. */
export function ReviewSlider({ name, onPick }: ReviewSliderProps) {
  const [stop, setStop] = useState(1);
  /** The knob's left while dragging; null when it rests on its stop. */
  const [dragX, setDragX] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const grab = useRef(0);
  const dragging = useRef(false);
  const knobX = dragX ?? STOPS[stop].knob;
  const current = STOPS[dragX === null ? stop : nearest(dragX)];

  const xAt = (e: PointerEvent) =>
    Math.min(MAX, Math.max(0, e.clientX - ref.current!.getBoundingClientRect().left - grab.current));

  const pick = (i: number) => {
    setStop(i);
    // Let the knob settle on its status before the card turns complete.
    if (onPick) setTimeout(() => onPick(STOPS[i].feeling), 350);
  };

  const onDown = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const left = e.clientX - ref.current!.getBoundingClientRect().left;
    // Grabbing the knob keeps the finger where it took hold; pressing the line brings the knob's centre there.
    grab.current = left >= knobX && left <= knobX + KNOB ? left - knobX : KNOB / 2;
    dragging.current = true;
    setDragX(xAt(e));
  };
  const onMove = (e: PointerEvent) => dragging.current && setDragX(xAt(e));
  const onUp = (e: PointerEvent) => {
    if (!dragging.current) return;
    dragging.current = false;
    setDragX(null);
    pick(nearest(xAt(e)));
  };
  const onCancel = () => {
    dragging.current = false;
    setDragX(null);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(stop);
      return;
    }
    const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    setStop((s) => Math.min(STOPS.length - 1, Math.max(0, s + step)));
  };

  return (
    <div
      ref={ref}
      className={`${styles.slider} ${dragX !== null ? styles.dragging : ''}`}
      role="slider"
      tabIndex={0}
      aria-label={`How was ${name}?`}
      aria-valuemin={0}
      aria-valuemax={STOPS.length - 1}
      aria-valuenow={stop}
      aria-valuetext={current.label}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onCancel}
      onKeyDown={onKey}
    >
      <span className={styles.text} style={{ left: Math.max(0, labelLeft(knobX)) }}>
        <span className={styles.feeling} key={current.label}>
          {current.icons.map((src, i) => (
            <img key={i} src={src} alt="" width={16} height={16} />
          ))}
          <span className="label-xs-regular">{current.label}</span>
        </span>
      </span>
      <span className={styles.track} />
      <img className={styles.knob} src={icons.sliderKnob} alt="" width={KNOB} height={KNOB} style={{ left: knobX }} />
    </div>
  );
}
