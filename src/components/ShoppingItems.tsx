import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import { Button } from './Button';
import { Checkbox, Stepper } from './Controls';
import { Icon } from './Icon';
import styles from './ShoppingItems.module.css';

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
                <span className={`${styles.name} label-lg-medium`}>{c.name}</span>
                <span className={`${styles.unit} label-xs-regular-upper`}>
                  {c.unit}
                  <Icon name="chevronDown" size={16} />
                </span>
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
