import { useState, type ReactNode } from 'react';
import type { Feeling, ImageCrop } from '../data/types';
import { Chip } from './Chip';
import { CroppedImage } from './CroppedImage';
import { IconButton } from './IconButton';
import { RatingLabel } from './RatingLabel';
import { ReviewSlider } from './ReviewSlider';
import styles from './MealCard.module.css';

interface MealCardProps {
  name: string;
  image: string;
  /** Crop from Figma. Without it the photo is centred and fills the square. */
  crop?: ImageCrop;
  onClick?: () => void;
  disabled?: boolean;
  /** Figma type: default (the same as card-panel) or detail (Label/Md/Regular name over a Label/Xs
   *  description, line under the text, no shadow). */
  type?: 'default' | 'detail';
  /** detail: the Label/Xs/Regular line under the name. */
  description?: string;
  /** Figma type=review, state=complete: an eaten meal, pressed grey with a Label/Md name, its rating face and the reset-button. */
  complete?: boolean;
  /** Figma type=review, state=default: a past meal not rated yet, with the five-stop slider under the name. */
  review?: boolean;
  /** review: the slider was let go on a rating. */
  onReview?: (feeling: Feeling) => void;
  /** complete: the rating-label face beside the name (Figma's default is okay). */
  feeling?: Feeling;
  /** complete: the reset-button after the feeling (Figma icon-button with the reset icon): review it again. */
  onReset?: () => void;
}

/** Figma "meal-card" (horizontal): 74px photo + recipe name. */
export function MealCard({ name, image, crop, onClick, disabled, type = 'default', description, complete, review, onReview, feeling = 'okay', onReset }: MealCardProps) {
  /** Figma state=action: the rating under the handle while sliding. */
  const [sliding, setSliding] = useState<Feeling | null>(null);
  if (type === 'detail') {
    return (
      <button type="button" className={`${styles.card} ${styles.detail}`} onClick={onClick} disabled={disabled} aria-label={name}>
        <span className={styles.inner}>
          <span className={styles.photo}>
            <CroppedImage src={image} crop={crop} />
          </span>
          <span className={styles.detailText}>
            <span className={styles.detailLabels}>
              <span className={styles.detailName}>{name}</span>
              {description && <span className={styles.detailDescription}>{description}</span>}
            </span>
          </span>
        </span>
      </button>
    );
  }
  if (review) {
    return (
      <div className={`${styles.card} ${styles.review} ${sliding ? styles.sliding : ''}`}>
        <span className={styles.inner}>
          <span className={styles.photo}>
            <CroppedImage src={image} crop={crop} />
          </span>
          <span className={styles.reviewContent}>
            <span className={`${styles.reviewLabel} label-md-regular`}>{name}</span>
            <span className={styles.ratingContainer}>
              {/* rating-label: the prompt; on hover (state=hover) the rating under the handle, Okay to start,
                  and while sliding (state=action) the one it's on. */}
              <span className={styles.ratingRow}>
                {sliding ? (
                  <RatingLabel feeling={sliding} text className={styles.ratingLabel} />
                ) : (
                  <>
                    <RatingLabel className={`${styles.ratingLabel} ${styles.prompt}`} />
                    <RatingLabel feeling="okay" text className={`${styles.ratingLabel} ${styles.hoverRating}`} />
                  </>
                )}
              </span>
              <span className={styles.above}>
                <ReviewSlider
                  name={name}
                  onSlide={setSliding}
                  // Cleared in the same update that turns the card complete, so a later reset starts without it.
                  onPick={(f) => {
                    setSliding(null);
                    onReview?.(f);
                  }}
                />
              </span>
            </span>
          </span>
        </span>
        <button type="button" className={styles.cover} onClick={onClick} disabled={disabled} aria-label={name} />
      </div>
    );
  }
  if (complete) {
    return (
      // The card opens the recipe; the reset-button sits above it (a button can't hold another button).
      <div className={`${styles.card} ${styles.complete}`}>
        <span className={styles.inner}>
          <span className={styles.photo}>
            <CroppedImage src={image} crop={crop} />
          </span>
          <span className={styles.completeContent}>
            <span className={`${styles.name} label-md-regular`}>{name}</span>
            {/* reset-button-container: the rating face and the reset-button, 6px apart, centred in the rest */}
            <span className={styles.completeRating}>
              <RatingLabel feeling={feeling} className={styles.completeFace} />
              {onReset && <IconButton className={styles.above} icon="reset" size={20} label={`Review ${name} again`} onClick={onReset} />}
            </span>
          </span>
        </span>
        <button type="button" className={styles.cover} onClick={onClick} disabled={disabled} aria-label={`${name}, eaten`} />
      </div>
    );
  }
  return (
    <button type="button" className={styles.card} onClick={onClick} disabled={disabled} aria-label={name}>
      <span className={styles.inner}>
        <span className={styles.photo}>
          <CroppedImage src={image} crop={crop} />
        </span>
        <span className={`${styles.name} body-regular-14`}>{name}</span>
      </span>
    </button>
  );
}

interface MealTileProps {
  label: string;
  image: string;
  /** Crop from Figma; the same crop as the horizontal card works because Figma uses percentages. */
  crop?: ImageCrop;
  onClick?: () => void;
  /** Small icon in the top-left corner (e.g. heart). */
  badge?: ReactNode;
  /** Figma recommendation-icon-container: the badge in the top-right corner, 4px in. */
  badgeRight?: boolean;
  /** Shown on hover over the photo. Can contain line breaks. */
  caption?: ReactNode;
  /** Darkened "MORE" tile at the end of a row. */
  more?: boolean;
  /** Figma layout: vertical (124 × 164) or square (size sm 98, lg 180). */
  layout?: 'vertical' | 'square';
  size?: 'sm' | 'lg';
  /** Figma type=rounded-corner (with layout=square): 103px with rounded corners. */
  rounded?: boolean;
  /** type=rounded-corner: a blue chip above the card on hover and action. */
  chip?: string;
  /** Keeps a Figma state on: hover, or action while the card is dragged. */
  state?: 'hover' | 'action';
  /** Hide the hover caption (web Explore: the title sits under the tile). */
  noCaption?: boolean;
  /** Instance resized in Figma (web Trending videos: 220 × 291). */
  className?: string;
}

/** Figma "meal-card" (vertical 124 × 164, or square) photo tile. */
export function MealTile({ label, image, crop, onClick, badge, badgeRight, caption, more, layout = 'vertical', size = 'sm', rounded, chip, state, noCaption, className }: MealTileProps) {
  const cls = [styles.tile, layout === 'square' && styles.square, layout === 'square' && size === 'lg' && styles.squareLg, more && styles.more, rounded && styles.rounded, state && styles[state], className]
    .filter(Boolean)
    .join(' ');
  return (
    <button type="button" className={cls} onClick={onClick} aria-label={label}>
      <CroppedImage src={image} crop={crop} />
      {chip && <Chip type="info" label={chip} className={styles.chip} />}
      {badge && <span className={`${styles.badge} ${badgeRight ? styles.badgeRight : ''}`}>{badge}</span>}
      {more ? <span className={styles.moreText}>MORE</span> : !noCaption && <span className={styles.caption}>{caption ?? label}</span>}
    </button>
  );
}
