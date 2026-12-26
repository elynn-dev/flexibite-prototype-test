import { Tabs } from '../../components/Tabs';
import { SectionHeader } from '../../components/SectionHeader';
import { Link } from '../../components/Link';
import { DataDisplay } from '../../components/DataDisplay';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Button } from '../../components/Button';
import { SnackBar } from '../../components/Controls';
import { CartButton } from '../../components/GroceryBasket';
import { Icon } from '../../components/Icon';
import { SearchButton } from '../../components/SearchButton';
import { MealRow } from '../../components/MealRow';
import { AvailabilityChip } from '../../components/AvailabilityChip';
import { availability, availabilityLabel, fromYourStaples, usesFromPantry } from '../../data/history';
import { MainTabBar } from '../../components/TabBar';
import { RECIPES } from '../../data/recipes';
import type { PantryItem, PantryLocation, PantryShelf } from '../../data/types';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { IngredientSheet } from './IngredientSheet';
import { PANTRY_TABS, SHELVES, byRecent } from './pantryData';
import { usePantryEdits } from './usePantryEdits';
import { StockCard } from '../../components/StockCard';
import styles from './Pantry.module.css';
import { ingredientCutout } from '../../data/ingredients';
import { isFreshUsed } from '../../data/pantryUse';

const TABS = PANTRY_TABS;


/** How long a finger holds a card before it lifts (a mouse lifts it as soon as it drags), and how far a finger can move before that counts as a scroll. */
const HOLD_MS = 350;
const MOVE_SLOP = 8;

interface Drag {
  name: string;
  /** Pointer position inside the screen, and where on the card it was grabbed. */
  x: number;
  y: number;
  grabX: number;
  grabY: number;
  over: PantryShelf | null;
}

/** Pantry tab: what's at home, where it's stored, and recipes it can make. */
export function PantryScreen() {
  const state = usePlanner();
  const { pantry, usedIngredients } = state;
  const dispatch = usePlannerDispatch();
  const [tab, setTab] = useState<PantryLocation>('storage');
  /** The ingredient sheet: an item's name, 'new' for the add flow, or closed. */
  const [open, setOpen] = useState<string | null>(null);
  /** The toolbar search: null until the search button is tapped. */
  const [query, setQuery] = useState<string | null>(null);
  // --- Hold a card, then drag it onto another shelf -------------------------
  const screenRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Partial<Record<PantryShelf, HTMLDivElement | null>>>({});
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  /** The click that ends a drag must not open the ingredient sheet. */
  const justDragged = useRef(false);
  const cleanup = useRef<() => void>(() => {});

  useEffect(() => () => cleanup.current(), []);

  const shelfAt = (clientY: number): PantryShelf | null => {
    let best: PantryShelf | null = null;
    let bestDist = Infinity;
    for (const sh of SHELVES) {
      const el = rowRefs.current[sh];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const dist = clientY < r.top ? r.top - clientY : clientY > r.bottom ? clientY - r.bottom : 0;
      if (dist < bestDist) {
        bestDist = dist;
        best = sh;
      }
    }
    return bestDist < 60 ? best : null;
  };

  const startPress = (e: ReactPointerEvent, item: PantryItem) => {
    if (e.button !== 0) return;
    const card = e.currentTarget as HTMLElement;
    const startX = e.clientX;
    const startY = e.clientY;
    let lifted = false;

    const toScreen = (cx: number, cy: number) => {
      const r = screenRef.current!.getBoundingClientRect();
      return { x: cx - r.left, y: cy - r.top };
    };

    const lift = () => {
      clearTimeout(timer);
      lifted = true;
      const cr = card.getBoundingClientRect();
      const p = toScreen(startX, startY);
      const d: Drag = { name: item.name, ...p, grabX: startX - cr.left, grabY: startY - cr.top, over: item.shelf ?? 'Top' };
      dragRef.current = d;
      setDrag(d);
      navigator.vibrate?.(10);
    };
    const timer = setTimeout(lift, HOLD_MS);

    const onMove = (ev: PointerEvent) => {
      if (!lifted) {
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) <= MOVE_SLOP) return;
        // A finger moving early is scrolling; a mouse moving is already dragging the card.
        if (ev.pointerType !== 'mouse') return finish();
        lift();
      }
      // Scroll the list when the card is held near its top or bottom edge.
      const sr = scrollRef.current?.getBoundingClientRect();
      if (sr) {
        if (ev.clientY < sr.top + 56) scrollRef.current!.scrollBy(0, -8);
        else if (ev.clientY > sr.bottom - 160) scrollRef.current!.scrollBy(0, 8);
      }
      const d = { ...dragRef.current!, ...toScreen(ev.clientX, ev.clientY), over: shelfAt(ev.clientY) };
      dragRef.current = d;
      setDrag(d);
    };
    const onUp = () => {
      const d = dragRef.current;
      finish();
      if (!lifted || !d) return;
      justDragged.current = true;
      setTimeout(() => (justDragged.current = false), 0);
      if (d.over && d.over !== (item.shelf ?? 'Top')) moveToShelf(item.name, d.over);
    };
    // While a card is lifted, a finger drag moves the card instead of scrolling the page.
    const onTouchMove = (ev: TouchEvent) => lifted && ev.preventDefault();
    const finish = () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', finish);
      window.removeEventListener('touchmove', onTouchMove);
      dragRef.current = null;
      setDrag(null);
      cleanup.current = () => {};
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', finish);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    cleanup.current = finish;
  };

  // A message that came with arriving here (items moved from the grocery list): a snack bar for a moment.
  const arrivedToast = state.toast;
  useEffect(() => {
    if (!arrivedToast?.durationMs) return;
    const t = setTimeout(() => dispatch({ type: 'clearToast' }), arrivedToast.durationMs);
    return () => clearTimeout(t);
  }, [arrivedToast, dispatch]);

  const { snack, undo, moveToShelf, markSeen, removeItem, applyUsed, saveItem: save } = usePantryEdits();
  const q = (query ?? '').trim().toLowerCase();
  const [ascending, setAscending] = useState(false);
  const items = byRecent(pantry.filter((p) => p.location === tab && p.name.toLowerCase().includes(q)), ascending);
  const saveItem = (next: PantryItem) => {
    if (save(next) === 'added') setTab(next.location);
  };

  // Pantry → Recipes from your staples: what you can make with what's here (Available first).
  // While searching, only the recipes that use a matching ingredient.
  const staples = q
    ? fromYourStaples(state, Infinity)
        .filter((id) => RECIPES[id].ingredients.some((i) => i.name.toLowerCase().includes(q)))
        .slice(0, 3)
    : fromYourStaples(state);

  return (
    <section ref={screenRef} className={`${styles.screen} ${drag ? styles.dragging : ''}`} aria-label="Pantry">
      <div ref={scrollRef} className={styles.scroll}>
        <div className={`${styles.used} hide-scrollbar`}>
          {/* Figma data-display (type=transparent): the strip's title, before the ingredients */}
          <DataDisplay type="transparent" className={styles.usedHead} labelClassName={styles.usedLabel} label="Used ingredients" uppercase />
          {usedIngredients.map((u, i) => isFreshUsed(u) && (
            // Figma data-display (type=outline) with the ingredient's no-background image style
            <DataDisplay
              key={u.name}
              className={styles.usedChip}
              image={ingredientCutout(u.name).src}
              imageStyle={ingredientCutout(u.name).crop}
              label={u.name}
              quantity={`-${u.quantity}`}
              quantityClassName={styles.usedQty}
              unit={u.unit ?? 'whole'}
              onRemove={() => applyUsed(i)}
              removeLabel={`Apply ${u.name}`}
              removeIcon="check"
              onOpen={pantry.some((p) => p.name === u.name) ? () => setOpen(u.name) : undefined}
              openLabel={`Open ${u.name}`}
            />
          ))}
        </div>

        <Tabs
          type="pantry-nav"
          className={styles.tabs}
          items={TABS.map(([id, label]) => ({ id, label }))}
          value={tab}
          onChange={setTab}
        />

        <div className={styles.bar}>
          <Button variant="default" icon aria-label="Add ingredient" onClick={() => setOpen('new')}>
            <Icon name="plusWhiteThick" size={20} />
          </Button>
          <div className={styles.barRight}>
            <SearchButton value={query} onChange={setQuery} />
            <Button
              variant="outline"
              icon
              aria-label={ascending ? 'Order: oldest first' : 'Order: most recent first'}
              onClick={() => setAscending((a) => !a)}
            >
              <Icon name={ascending ? 'sortAscending' : 'sort'} size={20} />
            </Button>
          </div>
        </div>

        <div className={styles.rows}>
          {q && !items.length && <p className={`${styles.noStaples} ${styles.noMatch}`}>No ingredient matches</p>}
          {SHELVES.map((shelf) => {
            const row = items.filter((it) => (it.shelf ?? 'Top') === shelf);
            // Empty shelves only show up while a card is being moved, as somewhere to drop it.
            if (!row.length && !drag) return null;
            return (
              <div
                key={shelf}
                ref={(el) => {
                  rowRefs.current[shelf] = el;
                }}
                className={`${styles.row} ${drag?.over === shelf ? styles.rowOver : ''} ${row.length ? '' : styles.rowEmpty}`}
                aria-label={`${shelf} shelf`}
                role="group"
              >
                {row.map((it) => (
                  <StockCard
                    key={it.name}
                    item={it}
                    lifted={drag?.name === it.name}
                    onPress={(e) => startPress(e, it)}
                    onOpen={() => {
                      if (justDragged.current) return;
                      markSeen(it.name);
                      setOpen(it.name);
                    }}
                    onDelete={() => removeItem(it.name)}
                  />
                ))}
                {!row.length && <span className={styles.rowHint}>{shelf} shelf</span>}
              </div>
            );
          })}
        </div>

        <div className={styles.recipes}>
          <SectionHeader
            className={styles.recipesHeader}
            title="Recipes from your staples"
            trailing={
              <Link variant="outline-all" onClick={() => dispatch({ type: 'chooseMeal', from: 'pantry', tab: 'pantry' })}>
                See more
              </Link>
            }
          />
          {!staples.length && q ? (
            <p className={styles.noStaples}>No recipe uses it yet.</p>
          ) : staples.length ? (
            staples.map((id) => {
              const a = availability(state, id);
              return (
                <MealRow
                  key={id}
                  name={RECIPES[id].name}
                  image={RECIPES[id].thumb}
                  description={usesFromPantry(state, id)}
                  trailing={<AvailabilityChip availability={a} />}
                  ariaLabel={`${RECIPES[id].name}, ${availabilityLabel(a)}`}
                  onClick={() => dispatch({ type: 'planRecipe', recipeId: id, from: 'pantry' })}
                />
              );
            })
          ) : (
            <p className={styles.noStaples}>Add what's in your kitchen to see what you can make.</p>
          )}
        </div>
      </div>

      {drag && (() => {
        const it = pantry.find((p) => p.name === drag.name);
        return it ? (
          <div className={styles.floating} style={{ left: drag.x - drag.grabX, top: drag.y - drag.grabY }} aria-hidden="true">
            <StockCard item={it} className={styles.floatingCard} />
          </div>
        ) : null;
      })()}

      <div className={styles.dock}>
        {snack ? (
          <div className={styles.snack}>
            <SnackBar
              text={snack.text}
              onUndo={undo}
            />
          </div>
        ) : state.toast ? (
          <div className={styles.snack}>
            <SnackBar text={state.toast.text} />
          </div>
        ) : (
          <div className={styles.basket}>
            <CartButton />
          </div>
        )}
        <MainTabBar active="pantry" />
      </div>

      {open && (
        <IngredientSheet
          item={open === 'new' ? null : (pantry.find((p) => p.name === open) ?? null)}
          location={tab}
          pantry={pantry}
          onClose={() => setOpen(null)}
          onSave={saveItem}
          onDelete={removeItem}
        />
      )}
    </section>
  );
}
