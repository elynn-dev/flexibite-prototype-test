import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../../components/Button';
import { Stepper } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { ListItem } from '../../components/ListItem';
import { Select } from '../../components/Select';
import { TextInput } from '../../components/TextInput';
import { INGREDIENT_CATALOG, isCountedUnit, type CatalogIngredient } from '../../data/ingredients';
import { nutritionFor } from '../../data/nutrition';
import { LEVEL_LABEL } from '../../data/pantryUse';
import { roundAmount, unitChoices } from '../../data/units';
import type { PantryItem, PantryLocation, PantryShelf, StockLevel } from '../../data/types';
import { usePlanner } from '../../state/PlannerContext';
import styles from './Pantry.module.css';
import { pantryItemFor } from './pantryData';

const LOCATIONS: { value: PantryLocation; label: string }[] = [
  { value: 'storage', label: 'Storage' },
  { value: 'fridge', label: 'Fridge' },
  { value: 'freezer', label: 'Freezer' },
];
const SHELVES = (['Top', 'Middle', 'Bottom'] as PantryShelf[]).map((s) => ({ value: s, label: s }));
const LEVELS = (['plenty', 'low', 'out'] as StockLevel[]).map((l) => ({ value: l, label: LEVEL_LABEL[l] }));

interface IngredientSheetProps {
  /** The ingredient to edit, or null to add a new one (Figma "Create an Ingredient-1/-2"). */
  item: PantryItem | null;
  /** Where a new ingredient goes by default (the open pantry tab). */
  location: PantryLocation;
  /** Pantry items, so picking one that's already there edits it instead. */
  pantry: PantryItem[];
  onClose: () => void;
  onSave: (item: PantryItem) => void;
  onDelete: (name: string) => void;
}

/**
 * Bottom sheet for one pantry ingredient (Figma "Default": photo, name, unit, nutrition,
 * where it's stored and how many). Opened with no item, it starts with the ingredient search.
 */
export function IngredientSheet({ item, location, pantry, onClose, onSave, onDelete }: IngredientSheetProps) {
  const [current, setCurrent] = useState<PantryItem | null>(item);
  const [closing, setClosing] = useState(false);

  const close = (after?: () => void) => {
    setClosing(true);
    setTimeout(() => {
      after?.();
      onClose();
    }, 300);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const pick = (c: CatalogIngredient) =>
    setCurrent(pantryItemFor(c, pantry, location));

  return (
    <div
      className={`${styles.sheetBackdrop} ${closing ? styles.fade : ''}`}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className={`${styles.sheet} ${closing ? styles.sheetOut : ''}`} role="dialog" aria-label={current?.name ?? 'Add an ingredient'}>
        {current ? (
          <IngredientForm
            key={current.name}
            item={current}
            onSave={(next) => close(() => onSave(next))}
            onDelete={() => close(() => item && onDelete(item.name))}
          />
        ) : (
          <IngredientSearch onPick={pick} onSave={() => close()} />
        )}
      </div>
    </div>
  );
}

interface IngredientFormProps {
  item: PantryItem;
  onSave: (item: PantryItem) => void;
  onDelete: () => void;
  /** Replaces the sheet's padding round the content (the web panel has its own). */
  mainClassName?: string;
  /** Wraps the Save button: the sheet's footer by default, the web panel's sticky footer there. */
  footer?: (save: ReactNode) => ReactNode;
}

/** Figma "Default" ingredient page (phone sheet, web ingredient panel). */
export function IngredientForm({ item, onSave, onDelete, mainClassName = styles.sheetMain, footer }: IngredientFormProps) {
  // A staple keeps a level (Plenty / Low / Out) instead of a count; the unit menu can switch either way.
  const [level, setLevel] = useState<StockLevel | null>(isCountedUnit(item.unit || 'whole') ? null : (item.level ?? null));
  // Counted in any of the ingredient's units (half a whole, a tablespoon of a cup); it is kept in its own.
  const system = usePlanner().profile.units;
  const units = unitChoices(item.unit || 'whole', system, item.name);
  const [shownUnit, setShownUnit] = useState(units[0][0]);
  const factor = units.find(([u]) => u === shownUnit)?.[1] ?? 1;
  const [baseQuantity, setBaseQuantity] = useState(Math.max(item.quantity, 0));
  const quantity = roundAmount(baseQuantity * factor);
  const setQuantity = (n: number) => setBaseQuantity(n / factor);
  const [where, setWhere] = useState<PantryLocation>(item.location);
  const [shelf, setShelf] = useState<PantryShelf>(item.shelf ?? 'Top');
  const unit = item.unit || 'whole';
  const nutrition = nutritionFor(item.name);

  return (
    <>
      <div className={mainClassName}>
        <div className={styles.sheetInfo}>
          <div className={styles.sheetImage}>
            <img src={item.image} alt="" />
          </div>
          <div className={styles.sheetHead}>
            <h2>{item.name}</h2>
            {/* The units it can be counted in; a staple measured by the spoon or cup can be kept by level instead. */}
            <Select
              className={styles.menu}
              ariaLabel="Unit"
              value={level ? 'level' : shownUnit}
              options={[...units.map(([u]) => ({ value: u, label: u })), ...(isCountedUnit(unit) ? [] : [{ value: 'level', label: 'Level' }])]}
              onChange={(v) => {
                if (v === 'level') setLevel(level ?? 'plenty');
                else {
                  setLevel(null);
                  setShownUnit(v);
                }
              }}
            />
          </div>
          {/* nutrition container: unit, kcal, then carbs / protein / fat spread to the right */}
          {nutrition && <div className={styles.nutrition}>
            <div className={styles.nutrientUnit}>
              {nutrition[0][0]}
              <small>{nutrition[0][1]}</small>
            </div>
            <div className={styles.nutrientRest}>
              <div className={styles.nutrientKcal}>
                {nutrition[1][0]}
                <small>{nutrition[1][1]}</small>
              </div>
              <div className={styles.nutrientMacros}>
                {nutrition.slice(2).map(([value, label]) => (
                  <div key={label}>
                    {value}
                    <small>{label}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>}
        </div>

        <div className={styles.sheetInputs}>
          <div className={styles.storedIn}>
            <span>Stored in</span>
            <div>
              <Select className={styles.menu} ariaLabel="Stored in" value={where} options={LOCATIONS} onChange={setWhere} />
              <Select className={styles.menu} ariaLabel="Shelf" value={shelf} options={SHELVES} onChange={setShelf} />
            </div>
          </div>
          <div className={styles.quantityRow}>
            <div className={styles.quantity}>
              {level ? (
                <Select className={`${styles.menu} ${styles.level}`} ariaLabel={`How much ${item.name} is left`} value={level} options={LEVELS} onChange={setLevel} />
              ) : (
                <Stepper counter value={quantity} label={item.name} onChange={(d) => setQuantity(Math.max(0, quantity + d))} />
              )}
            </div>
            <Button variant="outline" className={styles.squareMd} aria-label={`Delete ${item.name}`} onClick={onDelete}>
              <Icon name="trash" size={20} />
            </Button>
          </div>
        </div>
      </div>
      {(footer ?? ((save) => <div className={styles.sheetFooter}>{save}</div>))(
        <Button
          variant="default"
          size="lg"
          onClick={() => {
            const base = { ...item, unit, location: where, shelf };
            onSave(level ? { ...base, level, quantity: 0 } : { ...base, level: undefined, quantity: roundAmount(baseQuantity) });
          }}
        >
          Save
        </Button>,
      )}
    </>
  );
}

interface IngredientSearchProps {
  onPick: (c: CatalogIngredient) => void;
  onSave: () => void;
  /** As on IngredientForm. */
  mainClassName?: string;
  footer?: (save: ReactNode) => ReactNode;
}

/** Figma "Create an Ingredient-1/-2" (web: "card-detail panel-1/-2"): empty photo area, then the ingredient search and its list. */
export function IngredientSearch({ onPick, onSave, mainClassName = styles.sheetMain, footer }: IngredientSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  // Hovering a row in the list shows its photo in the picture area.
  const [preview, setPreview] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !searchRef.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const q = query.trim().toLowerCase();
  const results = INGREDIENT_CATALOG.filter((c) => !q || c.name.toLowerCase().includes(q));

  return (
    <>
      <div className={mainClassName}>
        <div className={styles.sheetInfo}>
          <div className={`${styles.sheetImage} ${styles.sheetImageEmpty}`}>{preview && <img src={preview} alt="" />}</div>
          <div className={styles.ingSearch} ref={searchRef}>
            <TextInput
              className={open ? styles.ingSearchActive : ''}
              placeholder="Search ingredients"
              aria-label="Search ingredients"
              value={query}
              onFocus={() => setOpen(true)}
              onClick={() => setOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
            />
            {open && (
              <div className={styles.ingList} onPointerLeave={() => setPreview(null)}>
                <div className={styles.ingListItems}>
                  {results.map((c) => (
                    <div key={c.name} onPointerEnter={() => setPreview(c.image)} onFocus={() => setPreview(c.image)}>
                      <ListItem
                        label={c.name}
                        image={c.image}
                        imageBackground="var(--ingredient-bg)"
                        link={{ label: 'Add to plan', onClick: () => onPick(c) }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {(footer ?? ((save) => <div className={styles.sheetFooter}>{save}</div>))(
        <Button variant="default" size="lg" onClick={onSave}>
          Save
        </Button>,
      )}
    </>
  );
}
