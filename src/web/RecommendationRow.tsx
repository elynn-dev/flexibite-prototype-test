import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { ExpandShrinkButton } from '../components/ExpandShrinkButton';
import { MealTile } from '../components/MealCard';
import { MenuInteraction } from '../components/MenuInteraction';
import { RECIPES } from '../data/recipes';
import type { PlannedMeal, RecipeId } from '../data/types';
import { Book } from './Bookshelf';
import { spineText } from './spineText';
import { useShelfLoop } from './useShelfLoop';
import type { MealDrag } from './useMealDrag';
import { RECOMMENDED, squareCrop, squareImage, type ShelfRecipe } from './webRecipes';
import styles from './RecommendationRow.module.css';

/** Every list's recipes in one row, in menu order, each knowing its list. */
const BOOKS = RECOMMENDED.flatMap(({ recipes }, list) => recipes.map((plan) => ({ plan, list })));
const FIRST = RECOMMENDED.map((_, list) => BOOKS.findIndex((b) => b.list === list));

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
  startDrag: (from: null, plan: PlannedMeal) => (e: PointerEvent<HTMLElement>) => void;
  /** A side panel is open: the recipe opened from the shelf stays out. */
  panelOpen: boolean;
  /** A tap (no drag): open the recipe in the side panel. */
  onOpen: (recipeId: RecipeId) => void;
}

interface RecipeBookProps {
  /** Its place among the recipes, to find it on the shelf. */
  book?: number;
  plan: ShelfRecipe;
  place: number;
  front: boolean;
  hover?: boolean;
  dragged?: boolean;
  /** L1 · Home-expand: every recipe faces out, upright. */
  open?: boolean;
  onEnter?: () => void;
  onLeave?: () => void;
  onClick?: () => void;
  onPointerDown?: (e: PointerEvent<HTMLElement>) => void;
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
        chip="Drag to add"
        state={hover ? 'hover' : undefined}
        label={recipe.name}
        image={image}
        crop={squareCrop(plan.recipeId)}
      />
    </Book>
  );
}

/** Figma web "recommendation": a menu of lists and one shelf of their recipes (recipe-list), list after
 *  list, which are dragged onto a day to plan them. The pointer on a list's spines shows that list in the
 *  menu. The recipes stand
 *  like books: one faces out, the rest show their spines. Every few seconds the next one turns to face
 *  out, one by one along the row, starting from the first recipe. The one under the pointer faces out,
 *  and the menu shows the list of the recipe facing out. Picking a list turns its first recipe out. The
 *  loop holds still while the pointer is on the row, a recipe is dragged, or a panel is open (then every
 *  card shows its spine). */
export function RecommendationRow({ overlap, drag, startDrag, panelOpen, onOpen }: RecommendationRowProps) {
  // Places among the recipes (a list can hold a recipe twice)
  const [hovered, setHovered] = useState<number | null>(null);
  const [pressed, setPressed] = useState<number | null>(null);
  const [inRow, setInRow] = useState(false);
  // The list under the pointer (its auto layout, gaps included); the menu keeps it across the gaps between lists.
  const [touched, setTouched] = useState<number | null>(null);
  const [opened, setOpened] = useState<number | null>(null);
  // Figma "expand" (lists): shown while the pointer is on the lists (or the button), and kept once
  // tapped; a tap shows every recipe facing out (L1 · Home-expand), another tap shows the spines again.
  const [onLists, setOnLists] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // The dragged recipe stays out while it's dragged, wherever the pointer is.
  const dragged = drag?.from === null ? pressed : null;
  const selected = panelOpen ? opened : null;
  const active = dragged ?? hovered ?? selected;
  // The card facing out in the loop
  const [rest, setRest] = useShelfLoop(BOOKS.length, 0, inRow || !!drag || overlap || expanded);
  const isFront = (i: number) => expanded || (active !== null ? active === i : !overlap && i === rest);
  const list = active !== null ? BOOKS[active].list : ((inRow ? touched : null) ?? BOOKS[rest].list);

  // The shelf can be wider than the room beside the menu (a panel open, a narrow window): it slides so
  // the card turning out by itself (the loop, a list picked, the opened recipe) stays in view. A hovered
  // card doesn't slide it, so the cards don't move under the pointer.
  const shelfRef = useRef<HTMLDivElement>(null);
  const shown = dragged ?? selected ?? rest;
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
    <div className={styles.row} data-keep-panel>
      <MenuInteraction
        labels={RECOMMENDED.map(({ label }) => label)}
        value={list}
        onChange={(i) => {
          setHovered(null);
          setRest(FIRST[i]);
        }}
      />
      <div
        className={styles.lists}
        onPointerEnter={() => setOnLists(true)}
        onPointerLeave={() => setOnLists(false)}
        onFocus={() => setOnLists(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOnLists(false);
        }}
      >
        {(onLists || expanded) && (
          <ExpandShrinkButton
            state={expanded ? 'shrink' : 'expand'}
            label={expanded ? 'Show spines' : 'Show all recipes'}
            onClick={() => setExpanded((e) => !e)}
          />
        )}
        <div className={`${styles.track} hide-scrollbar`} ref={shelfRef}>
          <div
            className={styles.recipes}
            onPointerEnter={() => setInRow(true)}
            onPointerLeave={() => {
              setInRow(false);
              setTouched(null);
            }}
            onFocus={() => setInRow(true)}
            onBlur={() => {
              setInRow(false);
              setTouched(null);
            }}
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
                      dragged={dragged === i}
                      open={expanded}
                      onEnter={() => setHovered(i)}
                      onLeave={() => setHovered((h) => (h === i ? null : h))}
                      onClick={() => {
                        setOpened(i);
                        onOpen(plan.recipeId);
                      }}
                      onPointerDown={(e) => {
                        setPressed(i);
                        startDrag(null, {
                          recipeId: plan.recipeId,
                          meal: plan.meal,
                        })(e);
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
                    onPointerEnter={() => setTouched(li)}
                    onFocus={() => setTouched(li)}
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
    </div>
  );
}
