import type { ButtonHTMLAttributes } from 'react';
import { icons } from '../assets/icons';
import { iconUrl } from '../assets/icons/stroke';
import type { IconName } from './Icon';
import styles from './IconButton.module.css';

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconName;
  /** The icon's size (Figma swaps a 16 or 24px icon in). */
  size?: number;
  /** The accessible name. */
  label: string;
}

/**
 * Figma "icon-button" (variant=outline): a bare icon. The icon is drawn in the state's colour:
 * default Icon/default-secondary, hover Icon/action-hover, pressed (state=action) Icon/action, disabled Icon/disabled,
 * focus a 1.5px Border/focus outline.
 */
export function IconButton({ icon, size = 24, label, className, type = 'button', style, ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      className={`${styles.button} ${className ?? ''}`}
      aria-label={label}
      style={{ width: size, height: size, ...style }}
      {...rest}
    >
      <span className={styles.icon} style={{ width: size, height: size, maskImage: `url("${iconUrl(icons[icon], size)}")`, WebkitMaskImage: `url("${iconUrl(icons[icon], size)}")` }} />
    </button>
  );
}
