import type { ImageCrop, MealTime } from '../data/types';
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
  onClick?: () => void;
}

/**
 * Figma "meal-card" type=card-cell, size=lg: a meal in a web calendar day.
 * 28px tall with the meal-time shape and name, as wide as its day; on hover it grows to show the photo
 * (128 × 78 in Figma, same proportions here).
 */
export function MealCell({ meal, label, image, crop, open, disabled, layout = 'horizontal', onClick }: MealCellProps) {
  return (
    <button
      type="button"
      className={`${styles.cell} ${open ? styles.open : ''} ${layout === 'icon' ? styles.icon : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
    >
      <span className={styles.container}>
        <span className={styles.labelRow}>
          <MealMarker meal={meal} size="xs" />
          <span className={`${styles.label} body-sm-regular`}>{label}</span>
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
}

/** Figma "meal-card" type=card-cell, layout=icon, size=sm (yearly calendar): the 12px meal-time shape on a 12px square (no shadow). */
export function MealCellYearly({ meal, label }: { meal: MealTime; label: string }) {
  return (
    <span className={styles.yearly} role="img" aria-label={label}>
      <MealMarker meal={meal} size="xs" />
    </span>
  );
}
