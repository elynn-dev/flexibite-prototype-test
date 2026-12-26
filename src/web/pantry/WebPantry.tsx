import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { SnackBar } from '../../components/Controls';
import { Chip } from '../../components/Chip';
import { DataDisplay } from '../../components/DataDisplay';
import { Icon } from '../../components/Icon';
import { PanelHeader } from '../../components/PanelHeader';
import { SearchButton } from '../../components/SearchButton';
import { StockCard } from '../../components/StockCard';
import { Tabs } from '../../components/Tabs';
import { ingredientCutout } from '../../data/ingredients';
import { isFreshUsed } from '../../data/pantryUse';
import type { PantryItem, PantryLocation, RecipeId } from '../../data/types';
import { IngredientForm, IngredientSearch } from '../../screens/pantry/IngredientSheet';
import pantryStyles from '../../screens/pantry/Pantry.module.css';
import { PANTRY_TABS, SHELVES, byRecent, pantryItemFor } from '../../screens/pantry/pantryData';
import { usePantryEdits } from '../../screens/pantry/usePantryEdits';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { SidePanel, SidePanelFooter } from '../panels/SidePanel';
import { PantryRecipeShelf } from './PantryRecipeShelf';
import styles from './WebPantry.module.css';

const FILTERS = ['Best Match', 'Recently Cooked', 'Least Ingredients'];

/**
 * Figma "L3 · Pantry-storage / -fridge (no panel)" and "L3 · Pantry(panel)": the pantry page, recipes
 * from your staples at the top (L3 · Pantry-storage(recipe-default / -hover / -action)), then
 * stock cards on their shelves (size=lg on the full page; size=sm when a panel pushes it or the window
 * is narrower, as in Figma L3 · Pantry(panel)); a card opens the ingredient in a 440px side panel.
 */
export function WebPantry({ onMenu, onAddToPlan, panelOpen }: { onMenu: () => void; onAddToPlan: (recipeId: RecipeId) => void; /** A side panel from the app (the opened recipe) is open. */ panelOpen: boolean }) {
  const { pantry, usedIngredients } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [tab, setTab] = useState<PantryLocation>('storage');
  const [open, setOpen] = useState<string | null>(null);
  /** The toolbar search: null until the search button is clicked. */
  const [query, setQuery] = useState<string | null>(null);
  // Adding an ingredient: the search first, then the picked one's details.
  const [adding, setAdding] = useState(false);
  const [picked, setPicked] = useState<PantryItem | null>(null);
  const [filter, setFilter] = useState(FILTERS[0]);
  // Figma: stock size=lg on the full page (shelves 1272 wide at 1440); size=sm once a panel pushes the
  // page (L3 · Pantry(panel)) or the window is narrower than that.
  const sectionRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < 1272));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { snack, undo, markSeen, removeItem, applyUsed, saveItem } = usePantryEdits();
  const q = (query ?? '').trim().toLowerCase();
  const [ascending, setAscending] = useState(false);
  const items = byRecent(pantry.filter((p) => p.location === tab && p.name.toLowerCase().includes(q)), ascending);
  const openItem = adding ? picked : open ? pantry.find((p) => p.name === open) : undefined;
  const closeItem = () => {
    setOpen(null);
    setAdding(false);
    setPicked(null);
  };
  const notBuilt = (what: string) => () =>
    dispatch({ type: 'showToast', toast: { kind: 'hint', text: `${what} isn't built yet`, durationMs: 2200 } });

  const save = (next: PantryItem) => {
    if (saveItem(next) === 'added' || adding) setTab(next.location);
    closeItem();
  };

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <Button variant="outline" noStroke aria-label="Menu" onClick={onMenu}>
          <Icon name="list" size={20} />
        </Button>
        {/* Figma header → usage-container: the title, then what was used */}
        <div className={`${styles.usage} hide-scrollbar`}>
          <DataDisplay type="transparent" className={styles.usedHead} labelClassName={styles.usedLabel} label="Used ingredients" uppercase />
          {usedIngredients.map((u, i) => isFreshUsed(u) && (
            <DataDisplay
              key={u.name}
              type="transparent"
              labelClassName={styles.usedLabel}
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
      </header>

      {/* Figma title-container */}
      <div className={styles.titleContainer}>
        <h1 className={`heading-h1 ${styles.title}`}>Pantry</h1>
      </div>

      {/* recipes-from-your-staples: sort chips, then the recipes standing like books */}
      <section className={styles.recipes} aria-label="Recipes from your staples">
        <div className={styles.filters} role="group" aria-label="Sort recipes">
          {FILTERS.map((f) => (
            <button key={f} type="button" className={styles.filter} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              <Chip size="lg" type={filter === f ? 'default' : 'outline'} label={f} />
            </button>
          ))}
        </div>
        <PantryRecipeShelf
          panelOpen={panelOpen || !!openItem || adding}
          onOpen={(id) => {
            closeItem();
            onAddToPlan(id);
          }}
        />
      </section>

      <div className={styles.section} ref={sectionRef}>
        <div className={styles.tabsContainer}>
          <Tabs
            type="pantry-nav"
            className={styles.tabs}
            items={PANTRY_TABS.map(([id, label]) => ({ id, label }))}
            value={tab}
            onChange={setTab}
          />
        </div>

        <div className={styles.toolbar}>
          <Button
            variant="default"
            icon
            aria-label="Add ingredient"
            onClick={() => {
              closeItem();
              setAdding(true);
            }}
          >
            <Icon name="plusWhiteThick" size={20} />
          </Button>
          <div className={styles.searchOrder}>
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

        <div>
          {q && !items.length && <p className={`${pantryStyles.noStaples} ${pantryStyles.noMatch}`}>No ingredient matches</p>}
          {SHELVES.map((shelf) => {
            const row = items.filter((it) => (it.shelf ?? 'Top') === shelf);
            if (!row.length) return null;
            return (
              <div key={shelf} className={styles.row} role="group" aria-label={`${shelf} shelf`}>
                {row.map((it) => (
                  <StockCard key={it.name} item={it} size={narrow ? 'sm' : 'lg'} onOpen={() => {
                    closeItem();
                    markSeen(it.name);
                    setOpen(it.name);
                  }} onDelete={() => removeItem(it.name)} />
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {(openItem || adding) && (
        <SidePanel key={adding ? 'add' : openItem?.name} onClose={closeItem} label={openItem?.name ?? 'Add an ingredient'} gap={0} footerLeft={0} footerPadding="32px 44px">
          <PanelHeader
            onCollapse={closeItem}
            actions={[
              { icon: 'share', label: 'Share', onClick: notBuilt('Sharing') },
              { icon: 'bookmark', label: 'Bookmark', onClick: notBuilt('Bookmarks') },
            ]}
          />
          {openItem ? (
            <IngredientForm
              key={openItem.name}
              item={openItem}
              mainClassName={pantryStyles.panelMain}
              onSave={save}
              onDelete={() => {
                removeItem(openItem.name);
                closeItem();
              }}
              footer={(button) => <SidePanelFooter>{button}</SidePanelFooter>}
            />
          ) : (
            <IngredientSearch
              mainClassName={pantryStyles.panelMain}
              onPick={(c) => setPicked(pantryItemFor(c, pantry, tab))}
              onSave={closeItem}
              footer={(button) => <SidePanelFooter>{button}</SidePanelFooter>}
            />
          )}
        </SidePanel>
      )}

      {snack && (
        <div className={styles.snack} data-keep-panel>
          <SnackBar sidePadding={44} text={snack.text} onUndo={undo} />
        </div>
      )}
    </main>
  );
}
