import type { ButtonHTMLAttributes, Ref } from 'react';
import styles from './Button.module.css';

export type ButtonVariant = 'default' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Figma "variant": default = dark fill, outline = light fill with a border. */
  variant: ButtonVariant;
  /** Figma "button- small" (32px), "button- medium" (42px), "button- large" (52px, full width). */
  size?: ButtonSize;
  ref?: Ref<HTMLButtonElement>;
  /** Figma instance with its stroke turned off (web header buttons): outline look without the border. */
  noStroke?: boolean;
  /** Hug the content instead of the fixed size (web Join-in: a large button at 8px padding, 41px tall). */
  hug?: boolean;
  /** Figma instance fixed to 42 × 42, with the icon at its own size (the recipe button on the web rail). */
  square?: boolean;
  /** Icon-only button: square like Figma's, even when the icon is wrapped (a wrapper breaks the automatic :has check). */
  icon?: boolean;
}

/**
 * Design-system Button (Figma: Components → Buttons).
 * The Figma "state" property maps to CSS: default, :hover, :active (action), :focus-visible, :disabled.
 * A button with only an icon inside becomes square.
 */
export function Button({ variant, size = 'md', noStroke, hug, square, icon, className, type = 'button', ...rest }: ButtonProps) {
  const cls = [styles.button, styles[variant], styles[size], noStroke && styles.noStroke, hug && styles.hug, square && styles.square, icon && styles.icon, className]
    .filter(Boolean)
    .join(' ');
  return <button type={type} className={cls} {...rest} />;
}
