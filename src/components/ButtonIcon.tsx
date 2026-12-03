import type { ButtonHTMLAttributes } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './ButtonIcon.module.css';

interface ButtonIconProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
}

/** Figma "button- icon" (variant=none): a 52px button with a 48px icon. The states map to CSS. */
export function ButtonIcon({ icon, className, type = 'button', ...rest }: ButtonIconProps) {
  return (
    <button type={type} className={`${styles.button} ${className ?? ''}`} {...rest}>
      <Icon name={icon} size={48} />
    </button>
  );
}
