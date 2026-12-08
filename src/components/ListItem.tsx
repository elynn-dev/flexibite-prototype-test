import type { ReactNode } from 'react';
import type { ImageCrop, MealTime } from '../data/types';
import { CroppedImage } from './CroppedImage';
import { Icon } from './Icon';
import { Link } from './Link';
import { MealMarker } from './MealTime';
import styles from './ListItem.module.css';

interface ListItemProps {
  /** Figma "Label" text. */
  label: ReactNode;
  /** Figma "image": the 48px picture (left out = image off). A string is a photo; a node is a swapped-in
   *  image component such as the pantry / recipe / spatula icons. */
  image?: string | ReactNode;
  /** How Figma crops the photo (percent of the 48px square). */
  imageCrop?: ImageCrop;
  /** Colour behind the picture (Figma image styles put ingredient photos on #D1C0BB). */
  imageBackground?: string;
  /** Figma "icon": the meal-time shape before the label. */
  mealTime?: MealTime;
  /** Figma "icon" swapped to another component (e.g. Count), in the 20px icon slot. */
  icon?: ReactNode;
  /** Figma "link": link-small, variant outline-all; icon = its left-icon, uppercase = the
   *  "Label/Xs/Regular | Uppercase" text style. */
  link?: { label: string; onClick: () => void; icon?: ReactNode; uppercase?: boolean };
  /** Figma "icon-button": the 24px delete (close-x-exit) button. */
  onDelete?: () => void;
  /** Instance override: the 16px delete-button (phone Choosing dates). */
  smallDelete?: boolean;
  deleteLabel?: string;
  /** Figma "icon-button" swapped to another control (e.g. the .checkbox in Check in), 24px. */
  iconButton?: ReactNode;
  /** Instance override: no line under the label container. */
  noLine?: boolean;
  /** Figma state=disabled. */
  disabled?: boolean;
  /** Instance override: no #F4F4F4 fill (rows sitting on a grey box). */
  noFill?: boolean;
  /** Instance overrides on the web pantry recipes: 8px above and below the row, page fill, and the
   *  line under the whole row instead of under the label container. */
  rowLine?: boolean;
  /** Instance overrides on the AI agent's picked item at the top: #EEE fill, no line, 6px after the
   *  picture, label container hugging with 6px right padding and its empty 77px link-button-container. */
  picked?: boolean;
  /** Instance override: label colour. */
  labelColor?: string;
  /** Makes the whole row a button. */
  onClick?: () => void;
  className?: string;
}

/**
 * Design-system list item (Figma Components → .list-items, state default | hover | focus | disabled):
 * picture, then over a thin line the meal-time shape, label, link and delete button.
 */
export function ListItem({
  label,
  image,
  imageCrop,
  imageBackground,
  mealTime,
  icon,
  link,
  onDelete,
  smallDelete,
  deleteLabel,
  iconButton,
  noLine,
  disabled,
  noFill,
  rowLine,
  picked,
  labelColor,
  onClick,
  className,
}: ListItemProps) {
  const cls = [
    styles.item,
    noFill && styles.noFill,
    rowLine && styles.rowLine,
    noLine && styles.noLine,
    picked && styles.picked,
    onClick && styles.clickable,
    disabled && styles.disabled,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {image && (
        <span className={`${styles.image} ${typeof image === 'string' ? '' : styles.imageIcon}`} style={{ background: imageBackground }}>
          {typeof image !== 'string' ? image : imageCrop ? <CroppedImage src={image} crop={imageCrop} /> : <img src={image} alt="" />}
        </span>
      )}
      <span className={styles.labelContainer}>
        {mealTime && <MealMarker meal={mealTime} size="md" />}
        {icon && <span className={styles.icon}>{icon}</span>}
        <span className={styles.label} style={{ color: labelColor }}>{label}</span>
        {(link || onDelete || iconButton || picked) && (
          <span className={styles.actions}>
            {link && (
              <Link variant="outline-all" className={`${styles.link} ${link.uppercase ? styles.upper : ''}`} disabled={disabled} onClick={link.onClick}>
                {link.icon}
                {link.label}
              </Link>
            )}
            {onDelete && (
              <button type="button" className={`${styles.delete} ${smallDelete ? styles.smallDelete : ''}`} aria-label={deleteLabel} disabled={disabled} onClick={onDelete}>
                <Icon name={smallDelete ? 'close16' : 'close'} size={smallDelete ? 16 : 24} />
              </button>
            )}
            {iconButton}
          </span>
        )}
      </span>
    </>
  );

  return onClick ? (
    <button type="button" className={cls} disabled={disabled} onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className={cls}>{content}</div>
  );
}
