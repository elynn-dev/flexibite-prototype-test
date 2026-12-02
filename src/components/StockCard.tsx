import type { PointerEvent as ReactPointerEvent } from 'react';
import type { PantryItem } from '../data/types';
import { Icon } from './Icon';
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

/** Figma Components → Card → stock (state=default, orientation=vertical, location=in-pantry). */
export function StockCard({ item, size = 'sm', lifted, onPress, onOpen, onDelete, className }: StockCardProps) {
  const amount = item.quantity < 0 ? 'plenty' : `${item.quantity} ${item.unit}`;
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
        </span>
        <span className={styles.stockName}>{item.name}</span>
        <span className={styles.stockQty}>
          {item.quantity < 0 ? (
            <b className={styles.plenty}>Plenty</b>
          ) : (
            <>
              <b className={item.highlight ? styles.highlight : undefined}>{item.quantity}</b>
              {item.unit}
            </>
          )}
        </span>
      </button>
      <button type="button" className={styles.stockDelete} aria-label={`Delete ${item.name}`} onClick={onDelete}>
        <Icon name="deleteCard" size={size === 'lg' ? 24 : 15.095} />
      </button>
    </div>
  );
}
