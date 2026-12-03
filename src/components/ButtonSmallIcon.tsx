import type { ButtonHTMLAttributes } from 'react';
import styles from './ButtonSmallIcon.module.css';

/** Figma "button-small-icon": a 24px dark square with a 12px plus. The states map to CSS. */
export function ButtonSmallIcon({ className, type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`${styles.button} ${className ?? ''}`} {...rest}>
      <i className={styles.icon} />
    </button>
  );
}
