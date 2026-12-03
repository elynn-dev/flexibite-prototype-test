import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { SnackBar } from '../../components/Controls';
import { Count } from '../../components/Count';
import { DataDisplay } from '../../components/DataDisplay';
import { Icon } from '../../components/Icon';
import { PanelHeader } from '../../components/PanelHeader';
import { StockCard } from '../../components/StockCard';
import { Tabs } from '../../components/Tabs';
import type { PantryItem, PantryLocation, RecipeId } from '../../data/types';
import { IngredientForm } from '../../screens/pantry/IngredientSheet';
import pantryStyles from '../../screens/pantry/Pantry.module.css';
import { PANTRY_TABS, SHELVES, USED_IMAGE } from '../../screens/pantry/pantryData';
import { usePantryEdits } from '../../screens/pantry/usePantryEdits';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { SidePanel, SidePanelFooter } from '../panels/SidePanel';
import { PantryRecipesPanel } from './PantryRecipesPanel';
import styles from './WebPantry.module.css';

/**
 * Figma "L3 · Pantry-storage / -fridge (no panel)" and "L3 · Pantry(panel)": the pantry page,
 * stock cards on their shelves (size=lg on the full page; size=sm when a panel pushes it or the window
 * is narrower, as in Figma L3 · Pantry(panel)); a card opens the ingredient in a 440px side panel.
 */
export function WebPantry({ onMenu, onAddToPlan }: { onMenu: () => void; onAddToPlan: (recipeId: RecipeId) => void }) {
  const { pantry, usedIngredients } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [tab, setTab] = useState<PantryLocation>('storage');
  const [open, setOpen] = useState<string | null>(null);
  const [recipesOpen, setRecipesOpen] = useState(false);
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
  const { snack, undo, removeItem, applyUsed, saveItem } = usePantryEdits();
  const items = pantry.filter((p) => p.location === tab);
  const openItem = open ? pantry.find((p) => p.name === open) : undefined;
  const notBuilt = (what: string) => () =>
    dispatch({ type: 'showToast', toast: { kind: 'hint', text: `${what} isn't built yet`, durationMs: 2200 } });

  const save = (next: PantryItem) => {
    if (saveItem(next) === 'added') setTab(next.location);
    setOpen(null);
  };

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <Button variant="outline" noStroke aria-label="Menu" onClick={onMenu}>
          <Icon name="list" size={20} />
        </Button>
        <div className={styles.usage}>
          {usedIngredients.map((u, i) => (
            <DataDisplay
              key={u.name}
              className={pantryStyles.usedChip}
              image={USED_IMAGE[u.name]?.src}
              imageStyle={USED_IMAGE[u.name]?.crop}
              label={u.name}
              quantity={`${u.quantity} -`}
              quantityClassName={pantryStyles.usedQty}
              unit="whole"
              onRemove={() => applyUsed(i)}
              removeLabel={`Apply ${u.name}`}
            />
          ))}
        </div>
      </header>

      <div className={styles.titleContainer}>
        <h1 className={`heading-h1 ${styles.title}`}>Pantry</h1>
      </div>

      <div className={styles.section} ref={sectionRef}>
        <div className={styles.tabsContainer}>
          <Tabs
            type="pantry-nav"
            className={styles.tabs}
            items={PANTRY_TABS.map(([id, label]) => ({ id, label }))}
            value={tab}
            onChange={setTab}
          />
          <Button
            variant="outline"
            aria-expanded={recipesOpen}
            onClick={() => {
              setOpen(null);
              setRecipesOpen((v) => !v);
            }}
          >
            <Icon name="recipe" size={20} />
            Recipes
            <Count value={3} />
          </Button>
        </div>

        <div className={styles.toolbar}>
          <Button variant="default" aria-label="Add ingredient" onClick={notBuilt('Adding ingredients')}>
            <Icon name="plusWhiteThick" size={20} />
          </Button>
          <div className={styles.searchOrder}>
            <Button variant="outline" aria-label="Search">
              <Icon name="search" size={20} />
            </Button>
            <Button variant="outline" aria-label="Sort">
              <Icon name="sort" size={20} />
            </Button>
          </div>
        </div>

        <div>
          {SHELVES.map((shelf) => {
            const row = items.filter((it) => (it.shelf ?? 'Top') === shelf);
            if (!row.length) return null;
            return (
              <div key={shelf} className={styles.row} role="group" aria-label={`${shelf} shelf`}>
                {row.map((it) => (
                  <StockCard key={it.name} item={it} size={narrow ? 'sm' : 'lg'} onOpen={() => {
                    setRecipesOpen(false);
                    setOpen(it.name);
                  }} onDelete={() => removeItem(it.name)} />
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {openItem && (
        <SidePanel key={openItem.name} onClose={() => setOpen(null)} label={openItem.name} gap={0} footerLeft={0} footerPadding="32px 44px">
          <PanelHeader
            onCollapse={() => setOpen(null)}
            actions={[
              { icon: 'share', label: 'Share', onClick: notBuilt('Sharing') },
              { icon: 'bookmark', label: 'Bookmark', onClick: notBuilt('Bookmarks') },
            ]}
          />
          <IngredientForm
            key={openItem.name}
            item={openItem}
            mainClassName={pantryStyles.panelMain}
            onSave={save}
            onDelete={() => {
              removeItem(openItem.name);
              setOpen(null);
            }}
            footer={(button) => <SidePanelFooter>{button}</SidePanelFooter>}
          />
        </SidePanel>
      )}

      {recipesOpen && (
        <PantryRecipesPanel
          onClose={() => setRecipesOpen(false)}
          onAddToPlan={(id) => {
            setRecipesOpen(false);
            onAddToPlan(id);
          }}
          notBuilt={notBuilt}
        />
      )}

      {snack && (
        <div className={styles.snack} data-keep-panel>
          <SnackBar sidePadding={44} text={snack.text} onUndo={undo} />
        </div>
      )}
    </main>
  );
}
