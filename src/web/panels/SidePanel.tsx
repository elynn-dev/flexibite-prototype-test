import type { ReactNode } from 'react';
import styles from './SidePanel.module.css';

interface SidePanelProps {
  /** Figma "card-detail panel" is 440 wide; the join-in panel is 583. */
  width?: number;
  /** Space between the header and the content: 36 (recipe) or 24 (planned meals). */
  gap?: number;
  label: string;
  children: ReactNode;
  /** Figma "button-container" pinned to the bottom. */
  footer?: ReactNode;
}

/** Figma web "card-detail panel": a column on the right over the main area, with a left line. */
export function SidePanel({ width = 440, gap = 36, label, children, footer }: SidePanelProps) {
  return (
    <aside className={styles.panel} style={{ width, gap }} aria-label={label}>
      {children}
      {footer && <div className={styles.footer}>{footer}</div>}
    </aside>
  );
}
