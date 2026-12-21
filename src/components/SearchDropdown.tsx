import { useEffect, useRef, useState, type ReactNode } from 'react';
import { TextInput } from './TextInput';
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
  /** The lists stay open under the bar, flat on the page (the web Create a plan panel). */
  inline?: boolean;
  /** Sits above the lists in the open box (the filters in use). */
  header?: ReactNode;
}

/**
 * Figma "dropdown" (state close | open): a text-input search bar; when open, labelled lists
 * (e.g. Recent / Go-to meal) in a shadowed scroll box underneath. Clicking outside closes it.
 */
export function SearchDropdown({ value, onChange, placeholder, ariaLabel, sections, className, inline, header }: SearchDropdownProps) {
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
      <TextInput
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
      {(open || inline) && visible.length > 0 && (
        <div className={`${styles.dropdown} ${inline ? styles.inline : ''}`}>
          {header}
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
