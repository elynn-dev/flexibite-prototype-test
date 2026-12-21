import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { Link } from './Link';
import styles from './Controls.module.css';

/** On/off switch (Edit plans "Keep on current day"). */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={styles.switch}
      onClick={() => onChange(!checked)}
    />
  );
}

/** Figma ".checkbox" to look at only (inside a button). muted: the grey fill it has on the web header. */
export function CheckboxMark({ checked, size = 24, disabled, onSurface }: { checked: boolean; size?: number; /** state=disabled */ disabled?: boolean; /** type=on-surface: a light box with a grey line, to sit on a photo */ onSurface?: boolean }) {
  if (onSurface) {
    return (
      <span className={`${styles.onSurface} ${checked ? styles.onSurfaceOn : ''}`} style={{ width: size, height: size }} aria-hidden="true">
        <span className={styles.onSurfaceBox}>
          {checked && (
            <svg width="9" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4l2.6 2.6L9 1" stroke="#fff" strokeWidth="1.5" strokeLinecap="square" />
            </svg>
          )}
        </span>
      </span>
    );
  }
  // Below 16px: the 12px master's thinner lines. state=disabled is the same box at any size (a 16px one in the check-in chips).
  const on = disabled ? 'checkboxSmDisabled' : size < 16 ? 'checkboxSmOn' : 'checkboxSquareOn';
  return <Icon name={checked ? on : size < 16 ? 'checkboxSmOff' : 'checkboxSquareOff'} size={size} />;
}

/** Figma ".checkbox". */
export function Checkbox({
  checked,
  onChange,
  label,
  size = 24,
  className,
  onSurface,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  size?: number;
  className?: string;
  /** Figma type=on-surface (checkbox sitting on a photo). */
  onSurface?: boolean;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      className={`${styles.checkbox} ${className ?? ''}`}
      style={{ width: size, height: size }}
      onClick={onChange}
    >
      <CheckboxMark checked={checked} size={size} onSurface={onSurface} />
    </button>
  );
}

/** − 3 + quantity row. */
export function Stepper({
  value,
  onChange,
  label,
  counter,
}: {
  value: ReactNode;
  onChange: (delta: number) => void;
  label: string;
  /** Figma "counter" look: 42px tall with a bottom line. */
  counter?: boolean;
}) {
  return (
    <div className={`${styles.stepper} ${counter ? styles.counter : ''}`}>
      <button type="button" aria-label={`Less ${label}`} onClick={() => onChange(-1)}>
        <Icon name="minus" size={20} />
      </button>
      <span>{value}</span>
      <button type="button" aria-label={`More ${label}`} onClick={() => onChange(1)}>
        <Icon name="plusBlack" size={20} />
      </button>
    </div>
  );
}

/** Figma Feedback → snack-bar (state success | error | info): message, then an Undo link or a description. */
export function SnackBar({
  text,
  onUndo,
  state = 'success',
  description,
  sidePadding,
}: {
  text: string;
  onUndo?: () => void;
  state?: 'success' | 'error' | 'info';
  description?: string;
  /** Instance override: left and right padding (44 or 60 on the web pages). */
  sidePadding?: number;
}) {
  return (
    <div className={`${styles.snack} ${styles[state]}`} style={{ paddingInline: sidePadding }} role="status">
      <span className={styles.snackMessage}>{text}</span>
      {onUndo && (
        <Link variant="outline-all" className={styles.snackLink} onClick={onUndo}>
          Undo
        </Link>
      )}
      {description && <span className={styles.snackDescription}>{description}</span>}
    </div>
  );
}

/** Top bar of full-screen overlays: optional back arrow on the left, × on the right. */
export function OverlayHeader({ onClose, onBack, onShare, height = 96 }: { onClose: () => void; onBack?: () => void; /** Figma icon-button-right-1: the share icon before the close. */ onShare?: () => void; height?: number }) {
  return (
    <div className={styles.overlayHeader} style={{ height }}>
      {onBack && (
        <button type="button" className={styles.iconButton} aria-label="Back" onClick={onBack}>
          <Icon name="arrowLeft" size={24} />
        </button>
      )}
      {onShare && (
        <button type="button" className={`${styles.iconButton} ${styles.close} ${styles.share}`} aria-label="Share" onClick={onShare}>
          <Icon name="share" size={24} />
        </button>
      )}
      <button type="button" className={`${styles.iconButton} ${onShare ? '' : styles.close}`} aria-label="Close" onClick={onClose}>
        <Icon name="close" size={24} />
      </button>
    </div>
  );
}
