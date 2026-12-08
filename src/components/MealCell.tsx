import type { ImageCrop, MealTime } from '../data/types';
import { Checkbox } from './Controls';
import { CroppedImage } from './CroppedImage';
import { MealMarker } from './MealTime';
import styles from './MealCell.module.css';

interface MealCellProps {
  meal: MealTime;
  label: string;
  /** Photo shown under the label on hover / focus / action, as in Figma. */
  image?: string;
  crop?: ImageCrop;
  /** Keep the photo open (the meal whose recipe panel is open). */
  open?: boolean;
  disabled?: boolean;
  /** Figma "layout": horizontal = shape, name and hover photo; icon = a 24px square with just the shape. */
  layout?: 'horizontal' | 'icon';
  /** Figma state=complete: a checkbox at the end, no shadow. */
  done?: boolean;
  onDone?: () => void;
  onClick?: () => void;
}

/**
 * Figma "meal-card" type=card-cell, size=lg: a meal in a web calendar day.
 * 25px tall with the meal-time shape and name, as wide as its day; on hover the photo opens under it
 * (168 × 108 in Figma, same proportions here).
 */
export function MealCell({ meal, label, image, crop, open, disabled, layout = 'horizontal', done, onDone, onClick }: MealCellProps) {
  const complete = !!onDone && layout === 'horizontal';
  const cell = (
    <button
      type="button"
      className={`${styles.cell} ${open ? styles.open : ''} ${layout === 'icon' ? styles.icon : ''} ${complete ? styles.complete : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
    >
      <span className={styles.container}>
        <span className={styles.labelRow}>
          <MealMarker meal={meal} size="xs" />
          <span className={`${styles.label} label-xs-regular`}>{label}</span>
        </span>
        {image && !disabled && (
          <span className={styles.imageSlot}>
            <span className={styles.imageClip}>
              <span className={styles.image}>
                <CroppedImage src={image} crop={crop} />
              </span>
            </span>
          </span>
        )}
      </span>
    </button>
  );
  if (!complete) return cell;
  return (
    <span className={styles.wrap}>
      {cell}
      {/* Pressing the checkbox doesn't start dragging the card */}
      <span className={styles.check} onPointerDown={(e) => e.stopPropagation()}>
        <Checkbox size={14.4} checked={!!done} label={`${label} eaten`} onChange={onDone} />
      </span>
    </span>
  );
}

/** Figma "meal-card" type=card-cell, layout=icon, size=sm (yearly calendar): the 12px meal-time shape on a 12px square (no shadow). */
export function MealCellYearly({ meal, label }: { meal: MealTime; label: string }) {
  return (
    <span className={styles.yearly} role="img" aria-label={label}>
      <MealMarker meal={meal} size="xs" />
    </span>
  );
}
