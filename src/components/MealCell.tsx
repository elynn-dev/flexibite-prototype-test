import { useState } from 'react';
import type { Feeling, ImageCrop, MealTime } from '../data/types';
import { CroppedImage } from './CroppedImage';
import { Icon } from './Icon';
import { SKIP_REASONS } from './skipReasons';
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
  /** Figma "layout": horizontal = shape, name and hover photo; icon = a 32px square with just the shape. */
  layout?: 'horizontal' | 'icon';
  /** Figma type=card-cell-review, for a past day: `pending` = the small slider under the name (the phone's card),
   *  `log` = state=default (the name, then the LOG and SKIP chips), `done` = state=complete (Neutral/200, no shadow,
   *  the name, then a LOG chip with the rating face). */
  review?: 'pending' | 'done' | 'log';
  /** done: the rating face. A meal that was cooked but never rated has none (the phone's "Not rated"). */
  feeling?: Feeling;
  /** The meal was skipped: greyed with "Skipped" at the end, and nothing to rate (as on the phone). */
  skipped?: boolean;
  /** log / done: LOG opens the log of this meal (done: to change it). */
  onLog?: () => void;
  /** log: SKIP, then a reason picked. */
  onSkip?: (reason: string) => void;
  /** pending: the slider was let go on a rating. */
  onReview?: (feeling: Feeling) => void;
  /** done, when there is no onLog: the LOG chip rates it again. */
  onReset?: () => void;
  onClick?: () => void;
}

/**
 * Figma "meal-card" type=card-cell, size=lg: a meal in a web calendar day.
 * 32px tall (8px / 16px padding, 6px corners) with the meal-time shape and name, as wide as its day; on hover the photo opens under it
 * (168 × 108 in Figma, same proportions here).
 */
export function MealCell({ meal, label, image, crop, open, disabled, layout = 'horizontal', review, feeling, skipped, onReview, onReset, onLog, onSkip, onClick }: MealCellProps) {
  if (review === 'done' && layout === 'horizontal')
    return <MealCellDone meal={meal} label={label} feeling={feeling} onLog={onLog ?? onReset} onClick={onClick} />;
  if (review === 'log' && layout === 'horizontal')
    return <MealCellLog meal={meal} label={label} onLog={onLog} onSkip={onSkip} onClick={onClick} />;
  if (review === 'pending' && layout === 'horizontal')
    return <MealCellReview meal={meal} label={label} onReview={onReview} onClick={onClick} />;
  return (
    <button
      type="button"
      className={`${styles.cell} ${open ? styles.open : ''} ${layout === 'icon' ? styles.icon : ''} ${skipped ? styles.skipped : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
    >
      <span className={styles.container}>
        <span className={styles.labelRow}>
          <MealMarker meal={meal} size="xs" />
          <span className={`${styles.label} label-md-regular`}>{label}</span>
          {skipped && layout === 'horizontal' && <span className={`${styles.skippedLabel} label-md-regular`}>Skipped</span>}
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

/** Figma "meal-card" type=card-cell-review, state=default: a past meal not rated yet. The name (which opens the
 *  recipe), 10px under it the rating-label ("How was your meal?"; on hover the rating under the handle, Okay to
 *  start; while sliding the one it's on), then the small slider. Letting go turns the card complete. */
function MealCellReview({ meal, label, onReview, onClick }: { meal: MealTime; label: string; onReview?: (feeling: Feeling) => void; onClick?: () => void }) {
  const [sliding, setSliding] = useState<Feeling | null>(null);
  return (
    <span className={`${styles.review} ${sliding ? styles.sliding : ''}`}>
      <button type="button" className={styles.reviewName} onClick={onClick} aria-label={label}>
        <MealMarker meal={meal} size="xs" />
        <span className={`${styles.label} label-md-regular`}>{label}</span>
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

/** Figma "meal-card" type=card-cell, layout=icon, size=sm (yearly calendar): the meal-time shape on a 16px square (no shadow). */
export function MealCellYearly({ meal, label }: { meal: MealTime; label: string }) {
  return (
    <span className={styles.yearly} role="img" aria-label={label}>
      <MealMarker meal={meal} size="xs" />
    </span>
  );
}

/** Figma "meal-card" type=card-cell-review, state=complete (168 × 80): Neutral/200 with no shadow. The name (opens the
 *  recipe), then a LOG chip with the rating face at its end; it opens the log again, to change it. */
function MealCellDone({ meal, label, feeling, onLog, onClick }: { meal: MealTime; label: string; feeling?: Feeling; onLog?: () => void; onClick?: () => void }) {
  return (
    <span className={`${styles.logCard} ${styles.doneCard}`}>
      <span className={styles.logNameRow}>
        <button type="button" className={styles.reviewName} onClick={onClick} aria-label={label}>
          <MealMarker meal={meal} size="xs" />
          <span className={`${styles.label} label-md-regular`}>{label}</span>
        </button>
      </span>
      {/* Pressing the chip doesn't drag the card */}
      <span className={styles.chipRow} onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" className={`${styles.logChip} ${styles.doneChip}`} onClick={onLog} aria-label={`Edit the log of ${label}`}>
          <Icon name="log" size={16} />
          <span className={styles.logLabel}>log</span>
          {feeling && <RatingLabel feeling={feeling} />}
        </button>
      </span>
    </span>
  );
}

/** Figma "meal-card" type=card-cell-review, state=default, layout=horizontal (168 × 77): a past meal not logged yet.
 *  The name (opens the recipe), then the LOG and SKIP chips. SKIP asks what got in the way, with the phone's reasons. */
function MealCellLog({ meal, label, onLog, onSkip, onClick }: { meal: MealTime; label: string; onLog?: () => void; onSkip?: (reason: string) => void; onClick?: () => void }) {
  const [asking, setAsking] = useState(false);
  // Pressing a chip doesn't drag the card
  const still = (e: { stopPropagation: () => void }) => e.stopPropagation();
  return (
    <span className={styles.logCard}>
      {/* state=skip: the name keeps its place with the close beside it, the reasons take the chips' place */}
      <span className={styles.logNameRow}>
        <button type="button" className={styles.reviewName} onClick={onClick} aria-label={label}>
          <MealMarker meal={meal} size="xs" />
          <span className={`${styles.label} label-md-regular`}>{label}</span>
        </button>
        {asking && (
          <button type="button" className={styles.askClose} aria-label="Cancel skip" onClick={() => setAsking(false)} onPointerDown={still}>
            <Icon name="close12" size={14} />
          </button>
        )}
      </span>
      {asking ? (
        <span className={`${styles.reasons} ${styles.chipRow} hide-scrollbar`} role="group" aria-label="Reason" onPointerDown={still}>
          {SKIP_REASONS.map((r) => (
            <button
              key={r}
              type="button"
              className={`${styles.logChip} ${styles.skipChip}`}
              onClick={() => {
                setAsking(false);
                onSkip?.(r);
              }}
            >
              <span className={styles.logLabel}>{r}</span>
            </button>
          ))}
        </span>
      ) : (
        <span className={styles.chipRow} onPointerDown={still}>
          <button type="button" className={styles.logChip} onClick={onLog} aria-label={`Log ${label}`}>
            <Icon name="log" size={16} />
            <span className={styles.logLabel}>log</span>
          </button>
          <button type="button" className={`${styles.logChip} ${styles.skipChip}`} onClick={() => setAsking(true)} aria-label={`Skip ${label}`}>
            <span className={styles.logLabel}>skip</span>
          </button>
        </span>
      )}
    </span>
  );
}
