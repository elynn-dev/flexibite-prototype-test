import { useEffect } from 'react';
import { ShoppingActions, ShoppingItems } from '../components/ShoppingItems';
import { usePlannerDispatch } from '../state/PlannerContext';
import styles from './ShoppingList.module.css';

/** Grocery list that opens from the basket button. */
export function ShoppingList() {
  const dispatch = usePlannerDispatch();
  const close = () => dispatch({ type: 'setOverlay', overlay: null });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dispatch({ type: 'setOverlay', overlay: null });
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [dispatch]);

  return (
    <div className={styles.backdrop} onClick={(e) => e.target === e.currentTarget && close()}>
      <div className={styles.panel} role="dialog" aria-label="Shopping list">
        <ShoppingItems />
        <ShoppingActions onPantry={() => dispatch({ type: 'navigate', screen: 'pantry' })} />
      </div>
    </div>
  );
}
