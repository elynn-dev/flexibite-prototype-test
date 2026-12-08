import type { ReactNode } from 'react';
import type { ImageCrop } from '../data/types';
import { Chip } from './Chip';
import { CroppedImage } from './CroppedImage';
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
}

/** Figma "meal-card" (horizontal): 74px photo + recipe name. */
export function MealCard({ name, image, crop, onClick, disabled, type = 'default', description }: MealCardProps) {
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
  return (
    <button type="button" className={styles.card} onClick={onClick} disabled={disabled} aria-label={name}>
      <span className={styles.inner}>
        <span className={styles.photo}>
          <CroppedImage src={image} crop={crop} />
        </span>
        <span className={`${styles.name} body-regular-16`}>{name}</span>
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
