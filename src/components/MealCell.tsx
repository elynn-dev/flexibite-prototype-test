import type { ImageCrop, MealTime } from '../data/types';
import { icons } from '../assets/icons';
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
  onClick?: () => void;
}

/**
 * Figma "meal-card" type=card-cell (layout=horizontal, size=lg): a meal in a web calendar day.
 * 140 × 28 with the meal-time shape and name; on hover it grows to show the photo (128 × 78).
 */
export function MealCell({ meal, label, image, crop, open, disabled, onClick }: MealCellProps) {
  return (
    <button
      type="button"
      className={`${styles.cell} ${open ? styles.open : ''}`}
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
          <span className={styles.image}>
            <CroppedImage src={image} crop={crop} />
          </span>
        )}
      </span>
    </button>
  );
}

/** Figma "meal-card" type=card-cell, state=no label: just the 12px meal-time shape. */
export function MealCellDot({ meal, onClick, label }: { meal: MealTime; label: string; onClick?: () => void }) {
  return (
    <button type="button" className={`${styles.cell} ${styles.square}`} onClick={onClick} aria-label={label}>
      <span className={styles.container}>
        <MealMarker meal={meal} size="xs" />
      </span>
    </button>
  );
}

/** Figma "meal-card" type=card-cell, state=add: 24px Neutral/600 square with a white plus. */
export function MealCellAdd({ onClick, label = 'Add a meal' }: { onClick?: () => void; label?: string }) {
  return (
    <button type="button" className={`${styles.cell} ${styles.square} ${styles.add}`} onClick={onClick} aria-label={label}>
      <span className={styles.container}>
        <img src={icons.addWhite} width={12} height={12} alt="" />
      </span>
    </button>
  );
}

/** Figma "meal-card" type=card-yearly, state=no label: the 12px meal-time shape on a 12px square (no shadow). */
export function MealCellYearly({ meal, label }: { meal: MealTime; label: string }) {
  return (
    <span className={styles.yearly} role="img" aria-label={label}>
      <MealMarker meal={meal} size="xs" />
    </span>
  );
}
