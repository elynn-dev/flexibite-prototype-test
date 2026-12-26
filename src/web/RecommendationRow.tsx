import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ExpandShrinkButton } from '../components/ExpandShrinkButton';
import { MealTile } from '../components/MealCard';
import { MenuInteraction } from '../components/MenuInteraction';
import { RECIPES } from '../data/recipes';
import { shelfBooks } from '../screens/shelfBooks';
import { usePlanner } from '../state/PlannerContext';
import type { RecipeId } from '../data/types';
import { Book } from './Bookshelf';
import { spineText } from './spineText';
import { useShelfLoop } from './useShelfLoop';
import type { MealDrag } from './useMealDrag';
import { NoteShelf } from './NoteShelf';
import { RECOMMENDED, squareImage, type ShelfRecipe } from './webRecipes';
import styles from './RecommendationRow.module.css';


/** Figma recipe-list: the first list, then a "container" holding the others side by side (no gap;
 *  2 in L1 · Home-expand). */
const groupLists = ([first, ...others]: ReactNode[], gap: number) => (
  <>
    {first}
    <div className={styles.list} style={{ gap }}>
      {others}
    </div>
  </>
);

interface RecommendationRowProps {
  /** A panel is open: every card shows its spine until one is hovered. */
  overlap: boolean;
  drag: MealDrag | null;
  /** A side panel is open: the recipe opened from the shelf stays out. */
  panelOpen: boolean;
  /** A tap on a recipe: the calendar goes to edit mode to pick its day. */
  onOpen: (recipeId: RecipeId) => void;
  /** All, tapped in the menu: on to the planning panel. */
  onPlan: () => void;
  /** The » button: the recipes were all opened out, or put back to spines. */
  onExpand?: (expanded: boolean) => void;
  /** A recipe note's arrow on the Notes list: its page opens on its note. */
  onOpenNote: (recipeId: RecipeId) => void;
}

interface RecipeBookProps {
  /** Its place among the recipes, to find it on the shelf. */
  book?: number;
  plan: ShelfRecipe;
  place: number;
  front: boolean;
  hover?: boolean;
  /** L1 · Home-expand: every recipe faces out, upright. */
  open?: boolean;
  onEnter?: () => void;
  onLeave?: () => void;
  onClick?: () => void;
}

/** Figma meal-card type=shelf-main-home: position=spine 23 × 103 in the recipe's colour with when it was
 *  last had, position=front the 103 × 103 photo. */
function RecipeBook({ book: index, plan, hover, open, ...book }: RecipeBookProps) {
  const recipe = RECIPES[plan.recipeId];
  const image = squareImage(plan.recipeId);
  return (
    <Book
      spineWidth={23}
      height={103}
      frontWidth={103}
      index={index}
      color={plan.color}
      textColor={plan.light ? 'var(--text-default)' : undefined}
      tilt={open ? 0 : (plan.tilt ?? 0)}
      spine={spineText(plan.last, plan.meal)}
      {...book}
    >
      <MealTile
        layout="square"
        rounded
        chip="Tap to plan"
        state={hover ? 'hover' : undefined}
        label={recipe.name}
        image={image}
      />
    </Book>
  );
}

/** Figma web "recommendation": a menu of lists and one shelf of their recipes (recipe-list), list after
 *  list, which are tapped to pick a day for them. The pointer on a list's spines shows that list in the
 *  menu. The recipes stand
 *  like books: one faces out, the rest show their spines. Every few seconds the next one turns to face
 *  out, one by one along the row, starting from the first recipe. The one under the pointer faces out,
 *  and the menu shows the list of the recipe facing out. Picking a list turns its first recipe out. The
 *  loop holds still while the pointer is on the row, a card is dragged, or a panel is open (then every
 *  card shows its spine). */
export function RecommendationRow({ overlap, drag, panelOpen, onOpen, onPlan, onExpand, onOpenNote }: RecommendationRowProps) {
  // The recipes come from what has been cooked (Meal Ideas' lists), the same shelf as on the phone.
  const planner = usePlanner();
  const all = useMemo(() => shelfBooks(planner), [planner]);
  // The menu's choice: 0 = Recipes (every recipe stands on the shelf), 1 = Notes.
  const [chosen, setChosen] = useState(0);
  const BOOKS = all;
  // Places among the recipes (a list can hold a recipe twice)
  const [hovered, setHovered] = useState<number | null>(null);
  const [inRow, setInRow] = useState(false);
  const [opened, setOpened] = useState<number | null>(null);
  // Figma "expand" (lists): always there, as on the phone; a tap shows every recipe facing out
  // (L1 · Home-expand), another tap shows the spines again.
  const [expanded, setExpanded] = useState(false);

  const selected = panelOpen ? opened : null;
  const active = hovered ?? selected;
  // The card facing out in the loop
  const [rest, setRest] = useShelfLoop(Math.max(1, BOOKS.length), 0, inRow || !!drag || overlap || expanded);
  const isFront = (i: number) => expanded || (active !== null ? active === i : !overlap && i === rest);

  // The shelf can be wider than the room beside the menu (a panel open, a narrow window): it slides so
  // the card turning out by itself (the loop, a list picked, the opened recipe) stays in view. A hovered
  // card doesn't slide it, so the cards don't move under the pointer.
  const shelfRef = useRef<HTMLDivElement>(null);
  const shown = selected ?? rest;
  useEffect(() => {
    const shelf = shelfRef.current;
    const card = shelf?.querySelector<HTMLElement>(`[data-book="${shown}"]`);
    if (!shelf || !card || shelf.scrollWidth <= shelf.clientWidth) return;
    const room = 24;
    const left = card.offsetLeft;
    // The card grows to 103 as it turns.
    const right = left + 103;
    let to = shelf.scrollLeft;
    if (left - room < to) to = left - room;
    else if (right + room > to + shelf.clientWidth) to = right + room - shelf.clientWidth;
    if (to === shelf.scrollLeft) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    shelf.scrollTo({ left: to, behavior: smooth ? 'smooth' : 'auto' });
  }, [shown, panelOpen]);

  return (
    <div className={styles.row} data-keep-panel data-print-hide>
      <MenuInteraction
        labels={['Recipes', 'Notes']}
        value={chosen}
        onChange={(i) => {
          // The places change with the list, so nothing stays hovered or opened by its old one.
          setHovered(null);
          setOpened(null);
          setChosen(i);
          setRest(0);
        }}
        onSelect={(i) => i === 0 && onPlan()}
      />
      {chosen === 1 ? (
        <div key="notes" className={`${styles.swap} ${styles.fromBelow}`}>
          <NoteShelf onOpen={onOpenNote} />
        </div>
      ) : (
      <div key="recipes" className={`${styles.lists} ${styles.swap} ${styles.fromAbove}`}>
        <ExpandShrinkButton
          state={expanded ? 'shrink' : 'expand'}
          label={expanded ? 'Show spines' : 'Show all recipes'}
          onClick={() => {
            setExpanded(!expanded);
            onExpand?.(!expanded);
          }}
        />
        <div className={`${styles.track} hide-scrollbar`} ref={shelfRef}>
          <div
            className={styles.recipes}
            onPointerEnter={() => setInRow(true)}
            onPointerLeave={() => setInRow(false)}
            onFocus={() => setInRow(true)}
            onBlur={() => setInRow(false)}
          >
            {groupLists(
              RECOMMENDED.map(({ label, gap, openGap, inner }, li) => {
                const book = (i: number) => {
                  const { plan } = BOOKS[i];
                  return (
                    <RecipeBook
                      key={i}
                      book={i}
                      plan={plan}
                      place={i}
                      front={isFront(i)}
                      hover={hovered === i && !drag}
                      open={expanded}
                      onEnter={() => setHovered(i)}
                      onLeave={() => setHovered((h) => (h === i ? null : h))}
                      onClick={() => {
                        setOpened(i);
                        onOpen(plan.recipeId);
                      }}
                    />
                  );
                };
                const mine = BOOKS.flatMap((b, i) => (b.list === li ? [i] : []));
                const nested = inner ? mine.slice(0, inner.count) : [];
                const rest = mine.slice(nested.length);
                return (
                  <div
                    key={label}
                    className={styles.list}
                    style={{ gap: expanded ? openGap : gap }}
                  >
                    {inner && (
                      <div className={styles.list} style={{ gap: expanded ? inner.openGap : inner.gap }}>
                        {nested.map(book)}
                      </div>
                    )}
                    {rest.map(book)}
                  </div>
                );
              }),
              expanded ? 2 : 0,
            )}
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
