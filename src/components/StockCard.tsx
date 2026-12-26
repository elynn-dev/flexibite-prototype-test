import type { PointerEvent as ReactPointerEvent } from 'react';
import { LEVEL_LABEL } from '../data/pantryUse';
import type { PantryItem } from '../data/types';
import styles from './StockCard.module.css';

interface StockCardProps {
  item: PantryItem;
  /** Figma size: sm (phone pantry, 104 wide) or lg (web pantry, 160 wide). */
  size?: 'sm' | 'lg';
  /** The card is being dragged: it stays as a faded spot in its row. */
  lifted?: boolean;
  onPress?: (e: ReactPointerEvent) => void;
  onOpen?: () => void;
  onDelete?: () => void;
  className?: string;
}

/** The "New" badge goes after a day, if the card was not opened before. */
const NEW_FOR_MS = 24 * 60 * 60 * 1000;

/** Figma Components → Card → stock (orientation=vertical, location=in-pantry; state = default, hover, action, focus). */
export function StockCard({ item, size = 'sm', lifted, onPress, onOpen, onDelete, className }: StockCardProps) {
  const amount = item.level ? LEVEL_LABEL[item.level] : `${item.quantity} ${item.unit}`;
  return (
    <div
      className={[styles.stock, size === 'lg' && styles.lg, lifted && styles.lifted, className].filter(Boolean).join(' ')}
      onPointerDown={onPress}
      onContextMenu={(e) => onPress && e.preventDefault()}
      // Holding the photo must lift the whole card, not start the browser's own image drag.
      onDragStart={(e) => e.preventDefault()}
    >
      <button type="button" className={styles.stockOpen} aria-label={`${item.name}, ${amount}`} onClick={onOpen}>
        <span className={styles.stockImage}>
          <img src={item.image} alt="" draggable={false} />
          {item.highlight && Date.now() - (item.updatedAt ?? 0) < NEW_FOR_MS && <span className={styles.badge}>New</span>}
        </span>
        <span className={styles.stockName}>{item.name}</span>
        <span className={styles.stockQty}>
          {item.level ? (
            <b className={`${styles.plenty} ${item.level === 'out' ? styles.out : ''}`}>{LEVEL_LABEL[item.level]}</b>
          ) : (
            <>
              <b className={item.highlight ? styles.highlight : undefined}>{item.quantity}</b>
              {item.unit}
            </>
          )}
        </span>
      </button>
      <button type="button" className={styles.stockDelete} aria-label={`Delete ${item.name}`} onClick={onDelete}>
        <i className={styles.deleteIcon} aria-hidden="true" />
      </button>
    </div>
  );
}
