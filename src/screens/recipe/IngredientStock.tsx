import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon, TintIcon } from '../../components/Icon';
import { SelectOptions } from '../../components/Select';
import type { RecipeIngredient } from '../../data/types';
import { roundAmount, unitChoices } from '../../data/units';
import { ingredientPhoto } from '../../data/ingredients';
import { LEVEL_LABEL, type Stock } from '../../data/pantryUse';
import { usePlanner } from '../../state/PlannerContext';
import styles from './IngredientStock.module.css';

interface IngredientStockProps {
  ingredient: RecipeIngredient;
  /** What this meal needs of it: the amount (as edited) × servings. */
  need: number;
  /** How many the user has in the pantry, or a staple's level (Plenty / Low / Out). */
  inPantry?: Stock;
  /** Figma "orientation": horizontal (phone recipe) or vertical (web recipe panel, 104 wide, photo on top). */
  orientation?: 'horizontal' | 'vertical';
  /** The need is a select: picking an amount edits it for this meal. */
  onNeed?: (amount: number) => void;
  /** The pantry row (icon, count, ›) opens the ingredient's pantry record. */
  onOpen?: () => void;
  /** The card's three dots: take it out of this meal. */
  onRemove?: () => void;
}

/**
 * Figma "stock" (location=in-recipe, size=sm): ingredient picture and name, over a line the amount this meal
 * needs (a select) and, below it, how much the pantry holds (tap to open it).
 */
export function IngredientStock({ ingredient, need, inPantry = 0, orientation = 'horizontal', onNeed, onOpen, onRemove }: IngredientStockProps) {
  const system = usePlanner().profile.units;
  const units = unitChoices(ingredient.unit, system, ingredient.name);
  // The unit the card shows: what the Measurement units setting opens it in, until one is picked here.
  const [picked, setUnit] = useState<string | null>(null);
  // Imperial opens in the biggest of cup / tbs / ts that is at least a quarter; metric in g or ml.
  const roomy = system === 'imperial' ? units.find(([u, f]) => ['cup', 'tbs', 'ts'].includes(u) && need * f >= 0.25) : undefined;
  const unit = picked && units.some(([u]) => u === picked) ? picked : (roomy ?? units[0])[0];
  const factor = units.find(([u]) => u === unit)?.[1] ?? 1;
  const shown = roundAmount(need * factor);
  const [typed, setTyped] = useState<string | null>(null);
  const commit = () => {
    const n = Number((typed ?? '').replace(',', '.'));
    setTyped(null);
    if (typed !== null && Number.isFinite(n) && n > 0 && roundAmount(n / factor) !== need) onNeed?.(roundAmount(n / factor));
  };
  const have = typeof inPantry === 'number' ? String(inPantry) : LEVEL_LABEL[inPantry];
  const [at, setAt] = useState<{ left: number; width: number; top?: number; bottom?: number } | null>(null);
  // The Need select (amount, unit, chevron): the unit list opens under it, as wide as it is.
  const needOption = useRef<HTMLSpanElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  // The buttons that open the menus: pressing one again is not an "outside" press, so its click can close the menu.
  const unitButton = useRef<HTMLButtonElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  // The three dots' menu, fixed to the page like the unit menu.
  const [more, setMore] = useState<{ left: number; top?: number; bottom?: number } | null>(null);
  const moreMenu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!at) return;
    const close = () => setAt(null);
    const onDown = (e: PointerEvent) => !menu.current?.contains(e.target as Node) && !unitButton.current?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    document.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('scroll', close, true);
    };
  }, [at]);

  useEffect(() => {
    if (!more) return;
    const close = () => setMore(null);
    const onDown = (e: PointerEvent) => !moreMenu.current?.contains(e.target as Node) && !moreButton.current?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    document.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('scroll', close, true);
    };
  }, [more]);

  const quantity = (
    <>
      <span className={styles.container}>
        {onNeed ? (
          // The amount is typed; the unit beside it is the select.
          // The box is as wide as its text (the hidden copy beside it sets the width), so the digit starts where the list's digits do.
          <span className={styles.amountBox} data-value={typed ?? String(shown)}>
            <input
              className={styles.amount}
              inputMode="decimal"
              aria-label={`${ingredient.name}: how many ${unit}`}
              value={typed ?? String(shown)}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => setTyped(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
                if (e.key === 'Escape') {
                  setTyped(null);
                  e.currentTarget.blur();
                }
              }}
            />
          </span>
        ) : (
          <b>{shown}</b>
        )}
        {onNeed ? (
          <button
            type="button"
            ref={unitButton}
            className={styles.unitButton}
            aria-haspopup="listbox"
            aria-expanded={!!at}
            aria-label={`${ingredient.name}: unit, ${unit}. Change unit`}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const box = needOption.current?.getBoundingClientRect() ?? r;
              const room = window.innerHeight - r.bottom - 16;
              const height = units.length * 33 + 2;
              setAt(at ? null : { left: box.left, width: box.width, ...(room >= height ? { top: r.bottom + 8 } : { bottom: window.innerHeight - r.top + 8 }) });
            }}
          >
            {unit}
            <Icon name="chevronDownXs" size={16} />
          </button>
        ) : (
          <span>{unit}</span>
        )}
      </span>
    </>
  );
  const pantry = (
    <>
      <TintIcon name="pantry" size={16} />
      <span className={`${styles.count} ${typeof inPantry === 'number' ? '' : styles.word}`}>{have}</span>
      {onOpen && <Icon name="chevronRight16" size={16} />}
    </>
  );

  return (
    <div className={`${styles.stock} ${orientation === 'vertical' ? styles.vertical : ''}`}>
      {/* image-container: the photo on the ingredient colour style */}
      <span className={styles.picture}>
        {ingredientPhoto(ingredient.id) && <img src={ingredientPhoto(ingredient.id)} alt="" />}
      </span>
      <div className={styles.content}>
        <div className={styles.name}>{ingredient.name}</div>
        <div className={styles.amounts}>
          <div className={styles.needRow}>
            <span className="label-sm-regular">Need</span>
            <span className={styles.option} ref={needOption}>{quantity}</span>
          </div>
          {onOpen ? (
            <button type="button" className={`${styles.stored} ${styles.storedButton}`} aria-label={`${ingredient.name}: ${have.toLowerCase()} in pantry. Open`} onClick={onOpen}>
              {pantry}
            </button>
          ) : (
            <div className={styles.stored} role="img" aria-label={`${have.toLowerCase()} in pantry`}>
              {pantry}
            </div>
          )}
        </div>
      </div>
      {onRemove && (
        <button
          type="button"
          ref={moreButton}
          className={styles.more}
          aria-haspopup="menu"
          aria-expanded={!!more}
          aria-label={`${ingredient.name}: more`}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const room = window.innerHeight - r.bottom - 16;
            setMore(more ? null : { left: r.right - 95, ...(room >= 70 ? { top: r.bottom + 4 } : { bottom: window.innerHeight - r.top + 4 }) });
          }}
        >
          <Icon name="moreMenu" size={17.403} />
        </button>
      )}
      {more &&
        createPortal(
          <div ref={moreMenu} className={styles.menu} style={more}>
            <SelectOptions<'remove'>
              value={null}
              options={[{ value: 'remove', label: 'Remove' }]}
              ariaLabel={`${ingredient.name}: more`}
              onChange={() => {
                setMore(null);
                onRemove?.();
              }}
            />
          </div>,
          document.body,
        )}
      {at &&
        onNeed &&
        createPortal(
          // Fixed to the page: the cards scroll sideways and would clip it.
          <div ref={menu} className={styles.menu} style={at}>
            <SelectOptions<string>
              size="sm"
              value={unit}
              options={units.map(([u, f]) => ({ value: u, label: u, quantity: roundAmount(need * f) }))}
              ariaLabel="Unit"
              onChange={(u) => {
                setAt(null);
                setUnit(u);
                setTyped(null);
              }}
            />
          </div>,
          document.body,
        )}
    </div>
  );
}
