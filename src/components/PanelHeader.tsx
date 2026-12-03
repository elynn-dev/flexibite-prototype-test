import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './PanelHeader.module.css';

interface PanelAction {
  icon: IconName;
  label: string;
  onClick?: () => void;
}

interface PanelHeaderProps {
  /** Figma icon-button-left (double-chevron-right): closes the panel. */
  onCollapse?: () => void;
  /** Figma "label" (off on the web panels). */
  label?: ReactNode;
  /** Figma icon-button-right-1 / -2. */
  actions?: PanelAction[];
}

/** Figma Headers → "overlay header" as used on the web side panels: » on the left, icon buttons on the right. */
export function PanelHeader({ onCollapse, label, actions = [] }: PanelHeaderProps) {
  return (
    <div className={styles.header}>
      {onCollapse && (
        <button type="button" className={styles.iconButton} aria-label="Close panel" onClick={onCollapse}>
          <Icon name="doubleChevronRight" size={24} />
        </button>
      )}
      {label && <span className={`${styles.label} label-lg-medium`}>{label}</span>}
      <div className={styles.right}>
        {actions.map((a) => (
          <button key={a.label} type="button" className={styles.iconButton} aria-label={a.label} onClick={a.onClick}>
            <Icon name={a.icon} size={24} />
          </button>
        ))}
      </div>
    </div>
  );
}
