import { useRef, type CSSProperties, type PointerEvent } from 'react';
import { Menu } from './Menu';
import styles from './MenuInteraction.module.css';

const LINE = 22;

interface MenuInteractionProps {
  labels: string[];
  value: number;
  onChange: (index: number) => void;
  /** A click or tap on a name (a hover only rolls it to the middle). */
  onSelect?: (index: number) => void;
}

/** Figma web "menu-interaction": hovering the name above or below rolls it to the middle line, which is the chosen one. */
export function MenuInteraction({ labels, value, onChange, onSelect }: MenuInteractionProps) {
  const line = useRef<number | null>(null);
  const rolledAt = useRef(0);

  // Goes by the line under the pointer, not the name: the next name rolling in under a resting pointer isn't a hover.
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const now = Math.min(2, Math.max(0, Math.floor((e.clientY - e.currentTarget.getBoundingClientRect().top) / LINE)));
    if (now === line.current) return;
    line.current = now;
    const next = value + now - 1;
    if (next === value || !labels[next]) return;
    rolledAt.current = e.timeStamp;
    onChange(next);
  };

  return (
    <div
      className={styles.roll}
      style={{ '--chosen': value } as CSSProperties}
      onPointerMove={onMove}
      onPointerLeave={() => (line.current = null)}
      // A click on the name that the hover has just rolled away doesn't choose the one now in its place.
      onClickCapture={(e) => e.timeStamp - rolledAt.current < 600 && e.stopPropagation()}
    >
      <Menu plain items={labels.map((label, i) => ({ label, selected: i === value, onSelect: () => {
        onChange(i);
        onSelect?.(i);
      } }))} />
    </div>
  );
}
