import type { ReactNode } from 'react';
import type { ImageCrop } from '../data/types';
import { CroppedImage } from './CroppedImage';
import styles from './MealCard.module.css';

interface MealCardProps {
  name: string;
  image: string;
  /** Crop from Figma. Without it the photo is centred and fills the square. */
  crop?: ImageCrop;
  onClick?: () => void;
  disabled?: boolean;
  /** Figma type: default (Label/Lg/Medium name), card-panel (web side panel, Body/Regular 16 name, Button
   *  shadow) or detail (Label/Md/Regular name over a Label/Xs description, line under the text, no shadow). */
  type?: 'default' | 'card-panel' | 'detail';
  /** detail: the Label/Xs/Regular line under the name. */
  description?: string;
}

/** Figma "meal-card" (horizontal): 74px photo + recipe name. */
export function MealCard({ name, image, crop, onClick, disabled, type = 'default', description }: MealCardProps) {
  const panel = type === 'card-panel';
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
    <button type="button" className={`${styles.card} ${panel ? styles.cardPanel : ''}`} onClick={onClick} disabled={disabled} aria-label={name}>
      <span className={styles.inner}>
        <span className={styles.photo}>
          <CroppedImage src={image} crop={crop} />
        </span>
        <span className={`${styles.name} ${panel ? 'body-regular-16' : 'label-lg-medium'}`}>{name}</span>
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
  /** Hide the hover caption (web Explore: the title sits under the tile). */
  noCaption?: boolean;
  /** Instance resized in Figma (web Trending videos: 220 × 291). */
  className?: string;
}

/** Figma "meal-card" (vertical 124 × 164, or square) photo tile. */
export function MealTile({ label, image, crop, onClick, badge, caption, more, layout = 'vertical', size = 'sm', noCaption, className }: MealTileProps) {
  const cls = [styles.tile, layout === 'square' && styles.square, layout === 'square' && size === 'lg' && styles.squareLg, more && styles.more, className]
    .filter(Boolean)
    .join(' ');
  return (
    <button type="button" className={cls} onClick={onClick} aria-label={label}>
      <CroppedImage src={image} crop={crop} />
      {badge && <span className={styles.badge}>{badge}</span>}
      {more ? <span className={styles.moreText}>MORE</span> : !noCaption && <span className={styles.caption}>{caption ?? label}</span>}
    </button>
  );
}
