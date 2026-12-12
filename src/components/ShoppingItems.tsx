import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import { Button } from './Button';
import { Checkbox, Stepper } from './Controls';
import { Icon } from './Icon';
import { Select } from './Select';
import styles from './ShoppingItems.module.css';

/** What you buy things by. Staples (honey, oil, rice…) come in a jar, bottle or bag, so they're counted here
 *  even though the pantry only keeps their level. */
const SHOP_UNITS = ['WHOLE', 'BUNCH', 'TRAY', 'LOAF', 'CAN', 'JAR', 'BOTTLE', 'BAG', 'PACK'];
const unitOptions = (current: string) =>
  [...SHOP_UNITS, ...(SHOP_UNITS.includes(current.toUpperCase()) ? [] : [current.toUpperCase()])].map((u) => ({ value: u, label: u }));

/** Figma "shopping list": the heading, an item per product and the add button.
 *  layout: sheet (phone) or panel (web Shopping-cart). */
export function ShoppingItems({ layout = 'sheet' }: { layout?: 'sheet' | 'panel' }) {
  const { cart } = usePlanner();
  const dispatch = usePlannerDispatch();
  return (
    <div className={`${styles.section} ${layout === 'panel' ? styles.wide : ''}`}>
      <h2 className={layout === 'panel' ? 'heading-h5' : 'heading-h6'}>Shopping list</h2>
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
                  value={c.unit.toUpperCase()}
                  options={unitOptions(c.unit)}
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
      <div className={styles.add}>
        <Button variant="outline" aria-label="Add item" className={styles.square}>
          <Icon name="plusBlack" size={18} />
        </Button>
      </div>
    </div>
  );
}

/** The bar under the list: remove the checked items, or take them to the pantry. */
export function ShoppingActions({ onPantry }: { onPantry: () => void }) {
  const { cart } = usePlanner();
  const dispatch = usePlannerDispatch();
  const checked = cart.filter((c) => c.checked).length;
  return (
    <div className={styles.footer}>
      <Button variant="outline" aria-label="Remove checked items" onClick={() => dispatch({ type: 'removeCheckedCartItems' })}>
        <Icon name="trash" size={20} />
      </Button>
      <Button variant="default" onClick={onPantry}>
        {checked} Items to pantry
      </Button>
    </div>
  );
}
