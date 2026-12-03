import type { InputHTMLAttributes } from 'react';
import { Icon } from './Icon';
import styles from './TextInput.module.css';

/**
 * Figma Components → text-input: the 48px search bar. The Figma states map to CSS:
 * hover, active (typing: the placeholder is gone and the text is black) and disabled.
 */
export function TextInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`${styles.bar} ${className ?? ''}`}>
      <Icon name="searchBar" size={20} />
      <input type="text" {...rest} />
    </label>
  );
}
