import { type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import styles from './Bookshelf.module.css';

/** Figma "L1 · Home-using image on spine look": the spines lean like books on a shelf, in this order
 *  (degrees, clockwise). */
const TILT = [0, 0, 6, 0, 0, -7, 0, 5, 0, -6, 0];

/** A leaning spine takes the room it leans into, as in Figma's auto layout, so it doesn't lie over
 *  its neighbours: half the extra width of its leaning outline on each side. */
const leanSpace = (deg: number, width: number, height: number) => {
  const a = (Math.abs(deg) * Math.PI) / 180;
  return (width * Math.cos(a) + height * Math.sin(a) - width) / 2;
};

/** Figma meal-card position=spine text: when it was last had (month initial, date, meal-time initial). */
export interface SpineText {
  month: string;
  date: string;
  mealTime: string;
}

interface BookProps {
  /** The spine's colour, and its text colour (Text/body by default). */
  color?: string;
  textColor?: string;
  place: number;
  /** Lean in degrees (clockwise); without it, the TILT pattern by place. */
  tilt?: number;
  /** Overrides the room kept on each side (px), e.g. an even gap around a hovered card. */
  room?: { left?: number; right?: number };
  /** The spine's text, and its Figma size: sm (shelf-main-home) or lg (shelf-pantry). */
  spine?: SpineText;
  spineSize?: 'sm' | 'lg';
  front: boolean;
  /** Figma meal-card position=spine width and the card height. */
  spineWidth: number;
  height: number;
  /** Width when facing out (the front card, or a wider hover card). */
  frontWidth: number;
  dragged?: boolean;
  label?: string;
  /** Marks it on the shelf (data-book), for sliding it into view. */
  index?: number;
  onEnter?: () => void;
  onLeave?: () => void;
  onClick?: () => void;
  onPointerDown?: (e: PointerEvent<HTMLElement>) => void;
  /** The position=front card, hidden behind the spine until it faces out. */
  children: ReactNode;
}

/** Figma meal-card position=spine / position=front: a strip in the photo's brand colour, leaning a
 *  little, that turns to face out like a book pulled from a shelf. */
export function Book({ color, textColor, place, tilt: lean, room, spine, spineSize = 'sm', front, spineWidth, height, frontWidth, dragged, label, index, onEnter, onLeave, onClick, onPointerDown, children }: BookProps) {
  const tilt = lean ?? TILT[place % TILT.length];
  const style = {
    '--tilt': `${tilt}deg`,
    '--lean': `${leanSpace(tilt, spineWidth, height)}px`,
    '--room-l': room?.left === undefined ? undefined : `${room.left}px`,
    '--room-r': room?.right === undefined ? undefined : `${room.right}px`,
    '--spine': color,
    '--spine-text': textColor,
    '--spine-w': `${spineWidth}px`,
    '--front-w': `${frontWidth}px`,
    '--book-h': `${height}px`,
  } as CSSProperties;
  return (
    <div
      className={[styles.book, front && styles.front, dragged && styles.dragged].filter(Boolean).join(' ')}
      style={style}
      aria-label={label}
      data-book={index}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onDragStart={(e) => e.preventDefault()}
    >
      <span className={`${styles.spine} ${spineSize === 'lg' ? styles.spineLg : ''}`} aria-hidden>
        {spine && (
          <>
            <span>{spine.month}</span>
            <span className={styles.metaData}>
              <span>{spine.date}</span>
              <span>{spine.mealTime}</span>
            </span>
          </>
        )}
      </span>
      <div className={styles.card}>{children}</div>
    </div>
  );
}
