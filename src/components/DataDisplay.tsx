import type { CSSProperties, ReactNode } from "react";
import { CheckRound } from "./CheckRound";
import { Chip } from "./Chip";
import { CheckboxMark } from "./Controls";
import { Icon } from "./Icon";
import styles from "./DataDisplay.module.css";

interface DataDisplayProps {
  /**
   * Figma "type": outline = rounded pill, fill = the same pill filled Neutral/200 without a line,
   * transparent = underlined row, edit = 46px ingredient photo with name, quantity select and stock chip.
   */
  type?: "outline" | "fill" | "transparent" | "edit";
  /** Figma "size" (outline): sm hugs its content, lg is 52px tall with 20px on the left. */
  size?: "sm" | "lg";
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
  /** outline / fill (sm): the 20.667px check-round before the × (Figma "checkRound"), e.g. a date that is already planned. */
  checkRound?: boolean;
  /** outline / fill: the marker is a button of its own (a date chip's meal time). */
  onMarkerClick?: () => void;
  markerLabel?: string;
  /** outline / fill: the title is a button of its own (picks the date). */
  onLabelClick?: () => void;
  labelButtonLabel?: string;
  labelPressed?: boolean;
  /** outline / fill: the one picked among several (a dark line round it). */
  selected?: boolean;
  /** The × at the end; shown when there's an action for it. */
  onRemove?: () => void;
  removeLabel?: string;
  /** The button after the chip: × (default) or the unchecked check-round, for something waiting to be checked off. */
  removeIcon?: "close" | "check";
  /** Tapping the chip's image, title and amount does this (the button after it still has its own tap). */
  onOpen?: () => void;
  openLabel?: string;
  /** Makes the whole display a button (e.g. a quick-pick day). */
  onClick?: () => void;
  pressed?: boolean;
  /** aria-expanded on the button (it opens a panel). */
  expanded?: boolean;
  "aria-label"?: string;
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
  type = "outline",
  size = "sm",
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
  checkRound,
  onMarkerClick,
  markerLabel,
  onLabelClick,
  labelButtonLabel,
  labelPressed,
  selected,
  onRemove,
  removeLabel,
  removeIcon = "close",
  onOpen,
  openLabel,
  onClick,
  pressed,
  expanded,
  "aria-label": ariaLabel,
  picked,
  pill,
  className,
}: DataDisplayProps) {
  const label_ = (
    <span
      className={`${styles.label} ${uppercase ? styles.upper : ""} ${labelClassName ?? ""}`}
    >
      {label}
    </span>
  );
  const cls = [
    styles.display,
    styles[type],
    size === "lg" ? styles.lg : "",
    disabled ? styles.disabled : "",
    onClick ? styles.clickable : "",
    picked ? styles.picked : "",
    pill ? styles.pill : "",
    selected ? styles.selected : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // button-container: the check-round and the ×, 4px apart
  const check = checkRound && (
    <span className={styles.checkRound} role="img" aria-label="Done">
      <CheckRound size={20.667} />
    </span>
  );
  const remove = onRemove && (
    <button
      type="button"
      className={styles.remove}
      aria-label={removeLabel}
      disabled={disabled}
      onClick={onRemove}
    >
      {removeIcon === "check" ? (
        <CheckRound checked={false} size={20} />
      ) : (
        <Icon name="close" size={20} />
      )}
    </button>
  );

  const content =
    type === "edit" ? (
      <>
        <span className={styles.photo}>
          {image && <img src={image} alt="" />}
        </span>
        <span className={styles.stock}>
          <span className={styles.quantityContainer}>
            {/* label component: optional meal-time shape, then the title, 4px apart */}
            <span className={styles.labelRow}>
              {marker}
              <span className={styles.label}>{label}</span>
            </span>
            {(quantity != null || unit != null) && (
              <span className={styles.option}>
                {quantity != null && (
                  <span
                    className={`${styles.optionQty} ${quantityClassName ?? ""}`}
                  >
                    {quantity}
                  </span>
                )}
                {unit != null && (
                  <span className={styles.optionUnit}>{unit}</span>
                )}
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
        {onOpen ? (
          <button
            type="button"
            className={styles.open}
            aria-label={openLabel}
            onClick={onOpen}
          >
            <span className={styles.container}>
              {image && (
                <span className={styles.image}>
                  <img src={image} alt="" style={imageStyle} />
                </span>
              )}
              {/* label component: optional meal-time shape, then the title, 4px apart */}
              {marker ? (
                <span
                  className={`${styles.labelRow} ${onMarkerClick ? styles.labelRowSelect : ""}`}
                >
                  {onMarkerClick ? (
                    // Figma select > .option: the meal-time shape and a chevron, 8px in on the left, 4px elsewhere
                    <button
                      type="button"
                      className={`${styles.labelButton} ${styles.markerSelect}`}
                      aria-label={markerLabel}
                      onClick={onMarkerClick}
                    >
                      {marker}
                      <Icon name="chevronDownXs" size={16} />
                    </button>
                  ) : (
                    marker
                  )}
                  {onLabelClick ? (
                    <button
                      type="button"
                      className={styles.labelButton}
                      aria-label={labelButtonLabel}
                      aria-pressed={labelPressed}
                      onClick={onLabelClick}
                    >
                      {label_}
                    </button>
                  ) : (
                    label_
                  )}
                </span>
              ) : (
                label_
              )}
            </span>
            {(quantity != null || unit != null) && (
              <span className={styles.quantityUnit}>
                {quantity != null && (
                  <span
                    className={`${styles.quantity} ${quantityClassName ?? ""}`}
                  >
                    {quantity}
                  </span>
                )}
                {unit != null && <span className={styles.unit}>{unit}</span>}
              </span>
            )}
          </button>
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
                <span
                  className={`${styles.labelRow} ${onMarkerClick ? styles.labelRowSelect : ""}`}
                >
                  {onMarkerClick ? (
                    // Figma select > .option: the meal-time shape and a chevron, 8px in on the left, 4px elsewhere
                    <button
                      type="button"
                      className={`${styles.labelButton} ${styles.markerSelect}`}
                      aria-label={markerLabel}
                      onClick={onMarkerClick}
                    >
                      {marker}
                      <Icon name="chevronDownXs" size={16} />
                    </button>
                  ) : (
                    marker
                  )}
                  {onLabelClick ? (
                    <button
                      type="button"
                      className={styles.labelButton}
                      aria-label={labelButtonLabel}
                      aria-pressed={labelPressed}
                      onClick={onLabelClick}
                    >
                      {label_}
                    </button>
                  ) : (
                    label_
                  )}
                </span>
              ) : (
                label_
              )}
            </span>
            {(quantity != null || unit != null) && (
              <span className={styles.quantityUnit}>
                {quantity != null && (
                  <span
                    className={`${styles.quantity} ${quantityClassName ?? ""}`}
                  >
                    {quantity}
                  </span>
                )}
                {unit != null && <span className={styles.unit}>{unit}</span>}
              </span>
            )}
          </>
        )}
        {trailing}
        {(check || remove) && (
          <span className={styles.buttons}>
            {check}
            {remove}
          </span>
        )}
      </>
    );

  if (onClick) {
    return (
      <button
        type="button"
        className={cls}
        disabled={disabled}
        aria-pressed={pressed}
        aria-expanded={expanded}
        aria-label={ariaLabel}
        onClick={onClick}
      >
        {content}
      </button>
    );
  }
  return <span className={cls}>{content}</span>;
}

/** Figma "goal-dots" in the lg data display. state=default: three 16px, 4px apart, the days done a checked
 *  check-round and the days left an empty check-round circle. state=disabled: three 12px .checkbox,
 *  5.92px apart. */
export function GoalDots({
  done,
  disabled,
}: {
  done: number;
  disabled?: boolean;
}) {
  return (
    <span
      className={`${styles.goalDots} ${disabled ? styles.goalDotsDisabled : ""}`}
    >
      {[1, 2, 3].map((n) =>
        disabled ? (
          <CheckboxMark key={n} checked={n <= done} size={12} disabled />
        ) : (
          <CheckRound key={n} checked={n <= done} size={16} />
        ),
      )}
    </span>
  );
}
