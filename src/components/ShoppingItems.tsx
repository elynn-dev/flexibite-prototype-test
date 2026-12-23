import { useState } from 'react';
import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import { Button } from './Button';
import { Checkbox, Stepper } from './Controls';
import { Icon } from './Icon';
import { Select } from './Select';
import { buyUnit, buyUnits } from '../data/shopUnits';
import styles from './ShoppingItems.module.css';

/** The unit dropdown offers only the ways this item is sold (shopUnits), plus its current unit if that's
 *  another one. A line without a unit shows how the item is usually bought. */
const shopUnit = (c: { name: string; unit: string }) => (c.unit || buyUnit(c.name)).toUpperCase();
const unitOptions = (name: string, current: string) =>
  [...buyUnits(name), ...(buyUnits(name).includes(current) ? [] : [current])].map((u) => ({
    value: u,
    label: u,
  }));

/** Figma "shopping list": the heading, an item per product and the add button.
 *  layout: sheet (phone) or panel (web Shopping-cart). */
export function ShoppingItems({ layout = 'sheet' }: { layout?: 'sheet' | 'panel' }) {
  const { cart } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [adding, setAdding] = useState(false);
  const addItem = (name: string) => {
    setAdding(false);
    if (name.trim()) dispatch({ type: 'addCartItem', name, unit: buyUnit(name.trim()) });
  };
  return (
    <div className={`${styles.section} ${layout === 'panel' ? styles.wide : ''}`}>
      <h2 className={layout === 'panel' ? 'heading-h5' : 'heading-h6'}>Shopping list</h2>
      {/* The items and the add button scroll when the list is taller than the sheet */}
      <div className={styles.scroll}>
        <div className={styles.rows}>
          {cart.map((c, i) => (
            <div className={`${styles.row} ${c.checked ? '' : styles.off}`} key={c.name}>
              <Checkbox
                className={styles.check}
                checked={c.checked}
                label={c.name}
                onChange={() => dispatch({ type: 'toggleCartItem', index: i })}
              />
              <div className={styles.item}>
                <div className={styles.main}>
                  {/* Figma label (Property 1=md): Label/Lg/Regular, Text/action */}
                  <span className={`${styles.name} label-lg-regular`}>{c.name}</span>
                  {/* Figma select (Property 1=close, type=outline) */}
                  <Select
                    className={styles.unit}
                    ariaLabel={`${c.name} unit`}
                    value={shopUnit(c)}
                    options={unitOptions(c.name, shopUnit(c))}
                    onChange={(unit) => dispatch({ type: 'changeCartUnit', index: i, unit })}
                  />
                </div>
                <div className={styles.quantity}>
                  <Stepper
                    value={c.quantity}
                    label={c.name}
                    onChange={(delta) => dispatch({ type: 'changeCartQuantity', index: i, delta })}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        {adding && (
          <input
            autoFocus
            className={styles.newName}
            aria-label="Ingredient name"
            placeholder="Add an ingredient"
            onBlur={(e) => addItem(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') addItem(e.currentTarget.value);
              if (e.key === 'Escape') setAdding(false);
            }}
          />
        )}
        <div className={styles.add}>
          <Button variant="outline" aria-label="Add item" className={styles.square} onClick={() => setAdding(true)}>
            <Icon name="plusBlack" size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}

/** The bar under the list: remove the checked items, or take them to the pantry. */
export function ShoppingActions({ onPantry }: { onPantry?: () => void }) {
  const { cart } = usePlanner();
  const dispatch = usePlannerDispatch();
  const checked = cart.filter((c) => c.checked).length;
  return (
    <div className={styles.footer}>
      {/* Figma .checkbox, value=checked: all items checked; click checks or unchecks them all */}
      <Checkbox
        checked={cart.length > 0 && checked === cart.length}
        label="Select all items"
        onChange={() => dispatch({ type: 'setAllCartChecked', checked: checked !== cart.length })}
      />
      {/* Figma button-container: delete button and items-to-pantry button, 8 apart */}
      <div className={styles.actions}>
        <Button variant="outline" aria-label="Remove checked items" onClick={() => dispatch({ type: 'removeCheckedCartItems' })}>
          <Icon name="trash" size={20} />
        </Button>
        <Button
          variant="default"
          disabled={!checked}
          onClick={() => {
            dispatch({ type: 'moveCheckedToPantry' });
            onPantry?.();
          }}
        >
          {checked} Items to pantry
        </Button>
      </div>
    </div>
  );
}
