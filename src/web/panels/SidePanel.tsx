import type { CSSProperties, ReactNode } from 'react';
import styles from './SidePanel.module.css';

interface SidePanelProps {
  /** Figma "card-detail panel" is 440 wide; Create a plan 661; the join-in panel 583. */
  width?: number;
  /** Space between the header and the content: 36 (recipe) or 24 (planned meals). */
  gap?: number;
  /** Left / right padding: 44 / 48 on card-detail panels, 40 / 40 on Create a plan. */
  padLeft?: number;
  padRight?: number;
  /** Where the footer starts from the panel's left edge (Figma button-container x): 3 or 0. */
  footerLeft?: number;
  /** Figma button-container padding. */
  footerPadding?: string;
  label: string;
  children: ReactNode;
  /** Figma "button-container" pinned to the bottom. */
  footer?: ReactNode;
}

/** Figma web "card-detail panel": a column on the right over the main area, with a left line. */
export function SidePanel({
  width = 440,
  gap = 36,
  padLeft = 44,
  padRight = 48,
  footerLeft = 3,
  footerPadding = '24px 24px 32px',
  label,
  children,
  footer,
}: SidePanelProps) {
  const style = {
    width,
    gap,
    paddingLeft: padLeft,
    paddingRight: padRight,
    '--pad-left': `${padLeft}px`,
    '--pad-right': `${padRight}px`,
    '--footer-left': `${footerLeft}px`,
    '--footer-padding': footerPadding,
  } as CSSProperties;
  return (
    <aside className={styles.panel} style={style} aria-label={label}>
      {children}
      {footer && <div className={styles.footer}>{footer}</div>}
    </aside>
  );
}

/** The panel's sticky bottom bar, for content that renders its own footer (last child of the panel). */
export function SidePanelFooter({ children }: { children: ReactNode }) {
  return <div className={styles.footer}>{children}</div>;
}
