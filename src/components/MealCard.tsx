import type { ReactNode } from 'react';
import { icons } from '../assets/icons';
import type { Feeling, ImageCrop } from '../data/types';
import { Chip } from './Chip';
import { CroppedImage } from './CroppedImage';
import { IconButton } from './IconButton';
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
  /** Figma type=review, state=complete: an eaten meal, pressed grey with a Label/Md name and a like heart. */
  complete?: boolean;
  /** Figma type=review, state=default: a past meal not checked yet, with the feeling slider under the name. */
  review?: boolean;
  /** review: the slider was let go on a feeling. */
  onReview?: (feeling: Feeling) => void;
  /** complete: the "feeling" icon swapped in beside the name (Figma's default is like). */
  feeling?: Feeling;
  /** complete: the reset-button after the feeling (Figma icon-button with the reset icon): review it again. */
  onReset?: () => void;
}

/** Figma "feeling" State icons; love is a double heart, 40 × 20, so 32 wide at the card's 16px. */
const FEELING_ICON: Record<Feeling, { src: string; width: number }> = {
  dislike: { src: icons.feelingDislike, width: 16 },
  default: { src: icons.feelingDefault, width: 16 },
  like: { src: icons.feelingLike, width: 16 },
  love: { src: icons.feelingLove, width: 32 },
};

/** Figma "meal-card" (horizontal): 74px photo + recipe name. */
export function MealCard({ name, image, crop, onClick, disabled, type = 'default', description, complete, review, onReview, feeling = 'like', onReset }: MealCardProps) {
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
      <div className={`${styles.card} ${styles.review}`}>
        <span className={styles.inner}>
          <span className={styles.photo}>
            <CroppedImage src={image} crop={crop} />
          </span>
          <span className={styles.reviewContent}>
            <span className={`${styles.reviewLabel} label-md-regular`}>{name}</span>
            <span className={styles.above}>
              <ReviewSlider name={name} onPick={onReview} />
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
          <span className={`${styles.name} label-md-regular`}>
            {name}
            <img src={FEELING_ICON[feeling].src} alt="" width={FEELING_ICON[feeling].width} height={16} />
            {onReset && <IconButton className={styles.above} icon="reset" size={16} label={`Review ${name} again`} onClick={onReset} />}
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
export function MealTile({ label, image, crop, onClick, badge, caption, more, layout = 'vertical', size = 'sm', rounded, chip, state, noCaption, className }: MealTileProps) {
  const cls = [styles.tile, layout === 'square' && styles.square, layout === 'square' && size === 'lg' && styles.squareLg, more && styles.more, rounded && styles.rounded, state && styles[state], className]
    .filter(Boolean)
    .join(' ');
  return (
    <button type="button" className={cls} onClick={onClick} aria-label={label}>
      <CroppedImage src={image} crop={crop} />
      {chip && <Chip type="info" label={chip} className={styles.chip} />}
      {badge && <span className={styles.badge}>{badge}</span>}
      {more ? <span className={styles.moreText}>MORE</span> : !noCaption && <span className={styles.caption}>{caption ?? label}</span>}
    </button>
  );
}
