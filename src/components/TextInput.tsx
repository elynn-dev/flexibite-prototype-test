import type { InputHTMLAttributes } from 'react';
import { Icon } from './Icon';
import styles from './TextInput.module.css';

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Figma instance with Label/Lg/Regular text instead of Label/Md/Regular (web Meal Ideas). */
  textSize?: 'md' | 'lg';
}

/**
 * Figma Components → text-input: the 48px search bar. The Figma states map to CSS:
 * hover, active (typing: the placeholder is gone and the text is black) and disabled.
 */
export function TextInput({ className, textSize = 'md', ...rest }: TextInputProps) {
  return (
    <label className={`${styles.bar} ${textSize === 'lg' ? styles.lg : ''} ${className ?? ''}`}>
      <Icon name="searchBar" size={20} />
      <input type="text" {...rest} />
    </label>
  );
}
