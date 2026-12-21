import { useEffect, useState } from 'react';
import { SectionHeader } from '../../components/SectionHeader';
import { ListItem } from '../../components/ListItem';
import { TextInput } from '../../components/TextInput';
import { INGREDIENT_CATALOG, catalogById } from '../../data/ingredients';
import styles from './IngredientPicker.module.css';

interface IngredientPickerProps {
  /** Shown over the list: "Add an ingredient". */
  title: string;
  /** Ids already in this meal: they can't be picked again. */
  taken: string[];
  onPick: (id: string) => void;
  onClose: () => void;
}

const idOf = (name: string) => name.toLowerCase().replace(/\s+/g, '-');

/** Add or swap an ingredient on a meal: the ingredients the app already knows (the pantry's catalog), searchable. */
export function IngredientPicker({ title, taken, onPick, onClose }: IngredientPickerProps) {
  const [query, setQuery] = useState('');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const q = query.trim().toLowerCase();
  const results = INGREDIENT_CATALOG.filter((c) => catalogById(idOf(c.name)) && !taken.includes(idOf(c.name)) && (!q || c.name.toLowerCase().includes(q)));

  return (
    <div className={styles.backdrop} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.card} role="dialog" aria-label={title}>
        <SectionHeader size="lg" title={title} className={styles.title} />
        <TextInput placeholder="Search ingredients" aria-label="Search ingredients" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className={`${styles.list} hide-scrollbar`}>
          {results.length === 0 && <p className={`${styles.none} body-sm-regular`}>No ingredient matches</p>}
          {results.map((c) => (
            <ListItem
              key={c.name}
              label={c.name}
              image={c.image}
              imageBackground="var(--ingredient-bg)"
              link={{ label: 'Add', onClick: () => onPick(idOf(c.name)) }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
