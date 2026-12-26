import { Button } from './Button';
import { Icon } from './Icon';
import styles from './SearchButton.module.css';

interface SearchButtonProps {
  /** What is typed; null = not searching, just the square button. */
  value: string | null;
  onChange: (value: string | null) => void;
}

/** Figma search-button: the 42px square (17348:46860), and the field it opens into (16467:27614). */
export function SearchButton({ value, onChange }: SearchButtonProps) {
  if (value === null)
    return (
      <Button variant="outline" icon aria-label="Search" onClick={() => onChange('')}>
        <Icon name="search" size={20} />
      </Button>
    );
  return (
    <label className={styles.field}>
      <Icon name="search" size={20} />
      <input
        type="text"
        aria-label="Search your ingredients"
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => !value.trim() && onChange(null)}
        onKeyDown={(e) => e.key === 'Escape' && onChange(null)}
      />
    </label>
  );
}
