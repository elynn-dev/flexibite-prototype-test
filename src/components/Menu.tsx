import type { ReactNode } from 'react';
import styles from './Menu.module.css';

export interface MenuEntry {
  label: ReactNode;
  icon?: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
  /** plain menus: the chosen item, marked with a square. */
  selected?: boolean;
}

/** Design-system menu (Figma: Components → Dropdown → menu, built from ".menu items"). */
export function Menu({ items, id, className, plain }: { items: MenuEntry[]; id?: string; className?: string; /** Instance override on the web Home: no boxes, Body/Regular 14 in DM Serif. */ plain?: boolean }) {
  return (
    <div className={`${styles.menu} ${plain ? styles.plain : ''} ${className ?? ''}`} role="menu" id={id}>
      {items.map((it, i) => (
        <button key={i} type="button" role={it.selected === undefined ? 'menuitem' : 'menuitemradio'} aria-checked={it.selected} className={styles.item} disabled={it.disabled} onClick={it.onSelect}>
          {it.icon}
          <span>{it.label}</span>
        </button>
      ))}
    </div>
  );
}
