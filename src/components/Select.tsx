import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, TintIcon, type IconName } from "./Icon";
import styles from "./Select.module.css";

export interface SelectOption<T> {
  value: T;
  /** Small number before the label (Figma ".option" quantity), e.g. the 1 in "1 SERVING". */
  quantity?: ReactNode;
  label: ReactNode;
  /** With `size="md"`: the shorter label the closed select shows (e.g. "All" for "All group"). */
  short?: ReactNode;
  disabled?: boolean;
}

interface SelectProps<T> {
  /** null shows the placeholder (e.g. "Meal type") instead of a chosen option. */
  value: T | null;
  placeholder?: ReactNode;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  /** Size to the widest option instead of the 90px minimum (the list matches the button). */
  fit?: boolean;
  /** Closed: as wide as its (short) label. Open: the label stays, the other options drop below with the shadow and the select is as wide as the widest row (Figma select close / open). */
  size?: 'md' | 'lg';
  /** Instance swap for the chevron (e.g. the sort icon on the Log tab's "Recent"). */
  icon?: IconName;
}

/**
 * Design-system select (Figma: Components → Dropdown → select, with ".option" rows).
 * Closed: one option with a chevron. Open: the options drop below with the Figma shadow.
 */
export function Select<T>({
  value,
  placeholder,
  options,
  onChange,
  ariaLabel,
  className,
  fit,
  size,
  icon,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const growOpen = size === 'md';
  const current =
    placeholder != null && value === null
      ? { label: placeholder, quantity: undefined, short: undefined }
      : (options.find((o) => o.value === value) ?? options[0]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) =>
      !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      className={`${styles.select} ${open ? styles.open : ""} ${fit ? styles.fit : ""} ${growOpen ? styles.md : ""} ${size === 'lg' ? styles.lg : ''} ${size === 'lg' && icon ? styles.withIcon : ''} ${className ?? ""}`}
      ref={ref}
    >
      <button
        ref={triggerRef}
        type="button"
        className={`${styles.option} ${styles.trigger}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={styles.container}>
          <span className={styles.current}>
            {current.quantity != null && (
              <span className={styles.quantity}>{current.quantity}</span>
            )}
            <span className={styles.label}>
              {growOpen ? (current.short ?? current.label) : current.label}
            </span>
          </span>
          {/* fit: every option laid in the same spot, unseen, so the button is as wide as the widest (growOpen: only while open) */}
          {(fit || (growOpen && open)) &&
            options
              .filter((o) => !growOpen || o.value !== value)
              .map((o, i) => (
                <span key={i} className={styles.sizer} aria-hidden="true">
                  {o.quantity != null && (
                    <span className={styles.quantity}>{o.quantity}</span>
                  )}
                  <span className={styles.label}>{o.label}</span>
                </span>
              ))}
        </span>
        {/* drawn in the text colour, so the hover state (#6B635E) recolours it too */}
        <TintIcon
          name={icon ?? (open ? "chevronUp" : "chevronDown")}
          size={16}
        />
      </button>
      {open && (
        <SelectOptions
          className={styles.dropped}
          value={value}
          options={
            growOpen ? options.filter((o) => o.value !== value) : options
          }
          ariaLabel={ariaLabel}
          onChange={(v) => {
            onChange(v);
            setOpen(false);
            triggerRef.current?.focus();
          }}
        />
      )}
    </div>
  );
}

/**
 * The options of an open select. On its own it is Figma's select (open) with the closed option hidden,
 * as beside the picked date on L1 · Home(edit)-2.
 */
export function SelectOptions<T>({
  value,
  options,
  onChange,
  ariaLabel,
  className,
  size,
}: Pick<
  SelectProps<T>,
  "value" | "options" | "onChange" | "ariaLabel" | "className"
> & {
  /** Figma select size=sm (open): 24px rows, the amount in Label/Md/Medium over a small label. */
  size?: "sm";
}) {
  return (
    <div
      className={`${styles.list} ${size === "sm" ? styles.sm : ""} ${className ?? ""}`}
      role="listbox"
      aria-label={ariaLabel}
    >
      {options.map((o, i) => (
        <button
          key={i}
          type="button"
          role="option"
          aria-selected={o.value === value}
          disabled={o.disabled}
          className={styles.option}
          onClick={() => onChange(o.value)}
        >
          <span className={styles.container}>
            {o.quantity != null && (
              <span className={styles.quantity}>{o.quantity}</span>
            )}
            <span className={styles.label}>{o.label}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * The closed select (Figma ".option" with a chevron) used as a plain button,
 * e.g. the "Selected" toggle on Choose dates.
 */
export function SelectButton({
  label,
  open,
  chevron,
  onClick,
  className,
}: {
  label: ReactNode;
  open?: boolean;
  /** Which way the chevron points; defaults to up when open. */
  chevron?: "up" | "down";
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`${styles.option} ${styles.trigger} ${styles.standalone} ${className ?? ""}`}
      aria-expanded={open}
      onClick={onClick}
    >
      <span className={styles.label}>{label}</span>
      <Icon
        name={
          (chevron ?? (open ? "up" : "down")) === "up"
            ? "chevronUp"
            : "chevronDown"
        }
        size={16}
      />
    </button>
  );
}
