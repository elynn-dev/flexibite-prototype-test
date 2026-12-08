import type { CSSProperties, ReactNode } from 'react';
import { Chip } from './Chip';
import { CheckboxMark } from './Controls';
import { Icon } from './Icon';
import styles from './DataDisplay.module.css';

interface DataDisplayProps {
  /**
   * Figma "type": outline = rounded pill, transparent = underlined row,
   * edit = 46px ingredient photo with name, quantity select and stock chip.
   */
  type?: 'outline' | 'transparent' | 'edit';
  /** Figma "size" (outline): sm hugs its content, lg is 52px tall with 20px on the left. */
  size?: 'sm' | 'lg';
  disabled?: boolean;
  /** outline / transparent: 24px cut-out picture. edit: 46px photo on the ingredient colour. */
  image?: string;
  /** How the 24px picture is zoomed inside its box (Figma crop). */
  imageStyle?: CSSProperties;
  /** The meal-time shape before the label (outline / transparent: after the picture; edit: in the label). */
  marker?: ReactNode;
  label: ReactNode;
  /** Extra class for the title (e.g. an instance with a different text style). */
  labelClassName?: string;
  /** Medium 14 number (outline / transparent) or Regular 12 number (edit). */
  quantity?: ReactNode;
  quantityClassName?: string;
  unit?: ReactNode;
  /** edit: blue "info" chip at the right (Figma stock-info). */
  chip?: ReactNode;
  /** title in upper case (Figma text case UPPER, e.g. recipes-from-staples). */
  uppercase?: boolean;
  /** lg: what sits after the title in place of the quantity (goal-dots, a count, a checkbox). */
  trailing?: ReactNode;
  /** The × at the end; shown when there's an action for it. */
  onRemove?: () => void;
  removeLabel?: string;
  /** Makes the whole display a button (e.g. a quick-pick day). */
  onClick?: () => void;
  pressed?: boolean;
  /** aria-expanded on the button (it opens a panel). */
  expanded?: boolean;
  'aria-label'?: string;
  /** Instance overrides on the AI agent's selected-date-1 (edit): #EEE fill, no line, title centred in
   *  Label/Md/Regular, picture on white. */
  picked?: boolean;
  /** Instance overrides on the web pantry recipes' checklist items (transparent): 32px pill, 12px sides,
   *  1px Border/default-secondary line all round, 4px gap. */
  pill?: boolean;
  className?: string;
}

/**
 * Design-system data display (Figma Components → Data Display → data-display,
 * type outline | transparent | edit, state default | hover | focus | disabled).
 */
export function DataDisplay({
  type = 'outline',
  size = 'sm',
  disabled,
  image,
  imageStyle,
  marker,
  label,
  labelClassName,
  quantity,
  quantityClassName,
  unit,
  chip,
  uppercase,
  trailing,
  onRemove,
  removeLabel,
  onClick,
  pressed,
  expanded,
  'aria-label': ariaLabel,
  picked,
  pill,
  className,
}: DataDisplayProps) {
  const label_ = <span className={`${styles.label} ${uppercase ? styles.upper : ''} ${labelClassName ?? ''}`}>{label}</span>;
  const cls = [styles.display, styles[type], size === 'lg' ? styles.lg : '', disabled ? styles.disabled : '', onClick ? styles.clickable : '', picked ? styles.picked : '', pill ? styles.pill : '', className]
    .filter(Boolean)
    .join(' ');

  const remove = onRemove && (
    <button type="button" className={styles.remove} aria-label={removeLabel} disabled={disabled} onClick={onRemove}>
      <Icon name="close" size={20} />
    </button>
  );

  const content =
    type === 'edit' ? (
      <>
        <span className={styles.photo}>{image && <img src={image} alt="" />}</span>
        <span className={styles.stock}>
          <span className={styles.quantityContainer}>
            {/* label component: optional meal-time shape, then the title, 4px apart */}
            <span className={styles.labelRow}>
              {marker}
              <span className={styles.label}>{label}</span>
            </span>
            {(quantity != null || unit != null) && (
              <span className={styles.option}>
                {quantity != null && <span className={`${styles.optionQty} ${quantityClassName ?? ''}`}>{quantity}</span>}
                {unit != null && <span className={styles.optionUnit}>{unit}</span>}
                <Icon name="chevronDownXs" size={16} />
              </span>
            )}
          </span>
          {(chip || remove) && (
            <span className={styles.stockInfo}>
              {chip && <Chip type="info" disabled={disabled} label={chip} />}
              {remove}
            </span>
          )}
        </span>
      </>
    ) : (
      <>
        <span className={styles.container}>
          {image && (
            <span className={styles.image}>
              <img src={image} alt="" style={imageStyle} />
            </span>
          )}
          {/* label component: optional meal-time shape, then the title, 4px apart */}
          {marker ? (
            <span className={styles.labelRow}>
              {marker}
              {label_}
            </span>
          ) : (
            label_
          )}
        </span>
        {(quantity != null || unit != null) && (
          <span className={styles.quantityUnit}>
            {quantity != null && <span className={`${styles.quantity} ${quantityClassName ?? ''}`}>{quantity}</span>}
            {unit != null && <span className={styles.unit}>{unit}</span>}
          </span>
        )}
        {trailing}
        {remove}
      </>
    );

  if (onClick) {
    return (
      <button type="button" className={cls} disabled={disabled} aria-pressed={pressed} aria-expanded={expanded} aria-label={ariaLabel} onClick={onClick}>
        {content}
      </button>
    );
  }
  return <span className={cls}>{content}</span>;
}

/** Figma "goal-dots" in the lg data display: three 12px .checkbox, 5.92px apart; days done are checked
 *  (state=disabled on the home check-in, state=default in the joining tab). */
export function GoalDots({ done, disabled }: { done: number; disabled?: boolean }) {
  return (
    <span className={styles.goalDots}>
      {[1, 2, 3].map((n) => (
        <CheckboxMark key={n} checked={n <= done} size={12} disabled={disabled} />
      ))}
    </span>
  );
}
