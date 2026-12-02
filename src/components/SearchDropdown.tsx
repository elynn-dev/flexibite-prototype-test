import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import styles from './SearchDropdown.module.css';

export interface DropdownSection {
  title: string;
  items: ReactNode[];
}

interface SearchDropdownProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  /** Lists shown under the search bar while it is open (Figma list-scroll container). */
  sections: DropdownSection[];
  className?: string;
}

/**
 * Figma "dropdown" (state close | open): a text-input search bar; when open, labelled lists
 * (e.g. Recent / Go-to meal) in a shadowed scroll box underneath. Clicking outside closes it.
 */
export function SearchDropdown({ value, onChange, placeholder, ariaLabel, sections, className }: SearchDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const visible = sections.filter((s) => s.items.length > 0);

  return (
    <div ref={ref} className={className}>
      <label className={styles.search}>
        <Icon name="search" size={20} />
        <input
          type="text"
          placeholder={placeholder}
          aria-label={ariaLabel}
          value={value}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
        />
      </label>
      {open && visible.length > 0 && (
        <div className={styles.dropdown}>
          {visible.map((s) => (
            <div className={styles.section} key={s.title}>
              <h3>{s.title}</h3>
              <div className={styles.list}>{s.items}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
