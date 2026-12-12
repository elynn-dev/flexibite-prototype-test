import { useState } from 'react';
import type { Feeling, ImageCrop, MealTime } from '../data/types';
import { CroppedImage } from './CroppedImage';
import { IconButton } from './IconButton';
import { MealMarker } from './MealTime';
import { RatingLabel } from './RatingLabel';
import { ReviewSlider } from './ReviewSlider';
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
  /** Figma type=card-cell-review, for a past day: `pending` = state=default (the small slider under the name),
   *  `done` = state=complete (Neutral/200, no shadow, the rating face and the reset-button at the end). */
  review?: 'pending' | 'done';
  /** done: the rating face (Figma's default is okay). */
  feeling?: Feeling;
  /** pending: the slider was let go on a rating. */
  onReview?: (feeling: Feeling) => void;
  /** done: the reset-button, rate it again. */
  onReset?: () => void;
  onClick?: () => void;
}

/**
 * Figma "meal-card" type=card-cell, size=lg: a meal in a web calendar day.
 * 25px tall with the meal-time shape and name, as wide as its day; on hover the photo opens under it
 * (168 × 108 in Figma, same proportions here).
 */
export function MealCell({ meal, label, image, crop, open, disabled, layout = 'horizontal', review, feeling = 'okay', onReview, onReset, onClick }: MealCellProps) {
  const complete = review === 'done' && layout === 'horizontal';
  if (review === 'pending' && layout === 'horizontal')
    return <MealCellReview meal={meal} label={label} onReview={onReview} onClick={onClick} />;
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
          {complete && <RatingLabel feeling={feeling} size="sm" className={styles.completeRating} />}
          {/* room for the reset-button laid over the end */}
          {complete && onReset && <span className={styles.resetSpace} />}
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
      {/* A button can't hold another button, so the reset-button sits over the cell; pressing it doesn't drag the card. */}
      {onReset && (
        <span className={styles.reset} onPointerDown={(e) => e.stopPropagation()}>
          <IconButton icon="reset" size={13} label={`Rate ${label} again`} onClick={onReset} />
        </span>
      )}
    </span>
  );
}

/** Figma "meal-card" type=card-cell-review, state=default: a past meal not rated yet. The name (which opens the
 *  recipe), 10px under it the rating-label ("How was your meal?"; on hover the rating under the handle, Okay to
 *  start; while sliding the one it's on), then the small slider. Letting go turns the card complete. */
function MealCellReview({ meal, label, onReview, onClick }: { meal: MealTime; label: string; onReview?: (feeling: Feeling) => void; onClick?: () => void }) {
  const [sliding, setSliding] = useState<Feeling | null>(null);
  return (
    <span className={`${styles.review} ${sliding ? styles.sliding : ''}`}>
      <button type="button" className={styles.reviewName} onClick={onClick} aria-label={label}>
        <MealMarker meal={meal} size="xs" />
        <span className={`${styles.label} label-xs-regular`}>{label}</span>
      </button>
      <span className={styles.ratingRow}>
        {sliding ? (
          <RatingLabel feeling={sliding} size="sm" text />
        ) : (
          <>
            <RatingLabel size="sm" className={styles.prompt} />
            <RatingLabel feeling="okay" size="sm" text className={styles.hoverRating} />
          </>
        )}
      </span>
      {/* Dragging the handle doesn't start dragging the card */}
      <span className={styles.reviewSlider} onPointerDown={(e) => e.stopPropagation()}>
        <ReviewSlider
          name={label}
          size="sm"
          onSlide={setSliding}
          onPick={(f) => {
            setSliding(null);
            onReview?.(f);
          }}
        />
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
