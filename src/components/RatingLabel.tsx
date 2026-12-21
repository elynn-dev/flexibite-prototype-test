import { iconUrl } from '../assets/icons/stroke';
import { ratingOf } from '../data/ratings';
import type { Feeling } from '../data/types';
import styles from './RatingLabel.module.css';

interface RatingLabelProps {
  /** The rating shown; none = the review card's prompt (Figma hides the face and sets "How was your meal?"). */
  feeling?: Feeling;
  /** Figma size: lg (a 16px face, 12px text, 4px apart) or sm (13px, 8.125px text, 3.25px apart). */
  size?: 'lg' | 'sm';
  /** The text after the face (on while rating; off in the card's state=complete). */
  text?: boolean;
  /** Figma meal-card state=complete resizes the face to 20px (the stroke stays 1.2). */
  face20?: boolean;
  /** The card's overrides of the label (the phone review card draws it smaller). */
  className?: string;
}

/** Figma "rating-label": a face-icon in Icon/Information, then the rating in Text/Information. */
export function RatingLabel({ feeling, size = 'lg', text, face20, className }: RatingLabelProps) {
  const cls = `${styles.rating} ${size === 'sm' ? styles.sm : ''} ${className ?? ''}`;
  if (!feeling)
    return (
      <span className={cls}>
        <span className={styles.text}>How was your meal?</span>
      </span>
    );
  const r = ratingOf(feeling);
  const px = face20 ? 20 : size === 'lg' ? 16 : 13;
  return (
    <span className={cls} role="img" aria-label={r.label}>
      <img src={iconUrl(face20 ? r.icon20 : size === 'lg' ? r.icon : r.iconSm, px)} alt="" width={px} height={px} />
      {text && <span className={styles.text}>{r.label}</span>}
    </span>
  );
}
