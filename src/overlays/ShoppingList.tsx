import { useEffect, useState } from "react";
import {
  ShoppingActions,
  ShoppingItems,
  ShoppingPicker,
} from "../components/ShoppingItems";
import { usePlannerDispatch } from "../state/PlannerContext";
import styles from "./ShoppingList.module.css";

/** Grocery list that opens from the basket button. */
export function ShoppingList() {
  const dispatch = usePlannerDispatch();
  const [adding, setAdding] = useState(false);
  const close = () => dispatch({ type: "setOverlay", overlay: null });

  useEffect(() => {
    // Escape closes the search first when it is open (it listens too), else the list.
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" &&
      !adding &&
      dispatch({ type: "setOverlay", overlay: null });
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dispatch, adding]);

  return (
    <>
      <div
        className={styles.backdrop}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className={styles.panel} role="dialog" aria-label="Shopping list">
          <ShoppingItems onAdd={() => setAdding(true)} />
          {/* Moving the items also opens the Pantry */}
          <ShoppingActions />
        </div>
      </div>
      {adding && <ShoppingPicker onClose={() => setAdding(false)} />}
    </>
  );
}
