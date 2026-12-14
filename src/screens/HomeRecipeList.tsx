import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ExpandShrinkButton } from '../components/ExpandShrinkButton';
import { TintIcon } from '../components/Icon';
import { Link } from '../components/Link';
import { SeeMore } from '../components/SeeMore';
import { MealTile } from '../components/MealCard';
import { lastCooked, mealIdeas } from '../data/history';
import { RECIPES } from '../data/recipes';
import type { PlannedMeal, RecipeId } from '../data/types';
import { shortLabel } from '../lib/dates';
import { Book } from '../web/Bookshelf';
import { spineText } from '../web/spineText';
import type { MealDrag } from '../web/useMealDrag';
import { useShelfLoop } from '../web/useShelfLoop';
import { RECOMMENDED, squareImage, type ShelfRecipe } from '../web/webRecipes';
import { usePlanner } from '../state/PlannerContext';
import type { PlannerState } from '../state/plannerReducer';
import styles from './HomeRecipeList.module.css';

/** Figma meal-card type=shelf-main-home: spine 23 wide, front 103. In the calendar (calendar-base →
 *  recipe-list) the same shelf is scaled to a 72px front and 16px spines. */
const SIZES = { lg: { spine: 23, front: 103 }, sm: { spine: 16, front: 72 } };
const SM_SCALE = 72 / 103;

/** The book's turn (Bookshelf.module.css --turn). */
const TURN_MS = 350;
const bezier = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
/** cubic-bezier(0.3, 0.7, 0.4, 1) at time t (0–1): find the curve's x = t, return its y. */
const turnEase = (t: number) => {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (bezier(0.3, 0.4, mid) < t) lo = mid;
    else hi = mid;
  }
  return bezier(0.7, 1, (lo + hi) / 2);
};

/** Every list's recipes in one row, in order, each knowing its list (as on the web home). The lists are
 *  Meal Ideas' (Enjoyed, Back-on-it, Go-to) from what was cooked; each Figma slot keeps its colour and lean. */
function shelfBooks(state: PlannerState) {
  const ideas = mealIdeas(state, 4);
  const last = lastCooked(state);
  const lists = [ideas.enjoyed, ideas.backOnIt, ideas.goTo];
  return RECOMMENDED.flatMap(({ recipes: slots }, list) =>
    lists[list].map((recipeId, i): { plan: ShelfRecipe; list: number } => {
      const been = last.get(recipeId);
      return { plan: { ...slots[i], recipeId, meal: been?.meal ?? slots[i].meal, last: been?.day ?? slots[i].last }, list };
    }),
  );
}

interface HomeRecipeListProps {
  /** A tap on the recipe facing out. */
  onOpen: (recipeId: RecipeId) => void;
  /** The "See more" link at the end of the row. */
  onSeeMore?: () => void;
  /** sm: the calendar's recipe-list (72px front, no arrow on See more). */
  size?: 'lg' | 'sm';
  /** Figma calendar-base state: close ends the shelf with the "more" link; open puts the
   *  expand-shrink-button before it instead (no link), which turns every recipe out and back. */
  state?: 'close' | 'open';
  /** Dragging a recipe onto a day (useMealDrag), as on the web. */
  drag?: MealDrag | null;
  startDrag?: (from: null, plan: PlannedMeal) => (e: PointerEvent<HTMLElement>) => void;
}

/** Figma Home (mobile) → plan-container → recipe-list: the web home's recipe-list without the menu or
 *  the expand button. The recipes stand like books (meal-card type=shelf-main-home); every few seconds
 *  the next one turns from its spine to face out. As on the web, the one under the pointer faces out in
 *  its hover state (dimmed, with its name) and the loop holds still while the pointer is on the row. A
 *  tap on a spine turns it out; a tap on the one facing out opens it. */
export function HomeRecipeList({ onOpen, onSeeMore, size = 'lg', state = 'close', drag, startDrag }: HomeRecipeListProps) {
  const { spine: SPINE, front: FRONT } = SIZES[size];
  const scale = size === 'sm' ? SM_SCALE : 1;
  const [hovered, setHovered] = useState<number | null>(null);
  const [inRow, setInRow] = useState(false);
  const mouse = useRef(false);
  // The expand-shrink-button (open state): every recipe faces out, upright (web L1 · Home-expand).
  const [expandedRaw, setExpanded] = useState(false);
  const expanded = state === 'open' && expandedRaw;
  useEffect(() => {
    if (state === 'close') setExpanded(false);
  }, [state]);
  // The recipe being dragged stays out while it's dragged.
  const [pressed, setPressed] = useState<number | null>(null);
  const dragged = drag?.from === null ? pressed : null;
  const planner = usePlanner();
  const BOOKS = useMemo(() => shelfBooks(planner), [planner]);
  const [rest, setRest] = useShelfLoop(BOOKS.length, 0, inRow || expanded || !!drag);
  const front = dragged ?? hovered ?? rest;

  // The row is wider than the phone: it slides so the recipe facing out stays in view. It aims at where
  // that recipe will be once the turn is over: the one turning back folds to a spine (with its lean
  // room) and this one drops its lean room, so read before the turn starts and correct for both.
  const rowRef = useRef<HTMLDivElement>(null);
  const prevRef = useRef(rest);
  useLayoutEffect(() => {
    const prev = prevRef.current;
    prevRef.current = rest;
    const row = rowRef.current;
    const books = row ? [...row.querySelectorAll<HTMLElement>('[data-book]')] : [];
    const card = books[rest];
    if (!row || !card || expanded) return;
    const px = (el: HTMLElement, prop: string) => parseFloat(getComputedStyle(el).getPropertyValue(prop)) || 0;
    let left = card.offsetLeft - px(card, 'margin-left');
    const back = books[prev];
    if (back && prev < rest) {
      const now = back.offsetWidth + px(back, 'margin-left') + px(back, 'margin-right');
      left += SPINE + 2 * px(back, '--lean') - now;
    }
    const right = left + FRONT;
    let to = row.scrollLeft;
    if (left < to) to = left;
    else if (right > to + row.clientWidth) to = right - row.clientWidth;
    if (to === row.scrollLeft) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      row.scrollLeft = to;
      return;
    }
    // Slide in step with the turn (Bookshelf.module.css --turn: 0.35s cubic-bezier(0.3, 0.7, 0.4, 1)),
    // so the row and the cards move as one.
    const from = row.scrollLeft;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min((now - start) / TURN_MS, 1);
      row.scrollLeft = from + (to - from) * turnEase(t);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [rest, SPINE, FRONT, expanded]);

  const book = (i: number) => {
    const { plan } = BOOKS[i];
    const recipe = RECIPES[plan.recipeId];
    return (
      <Book
        key={i}
        index={i}
        place={i}
        spineWidth={SPINE}
        height={FRONT}
        frontWidth={FRONT}
        color={plan.color}
        textColor={plan.light ? 'var(--neutral-300)' : undefined}
        tilt={expanded ? 0 : (plan.tilt ?? 0)}
        spine={spineText(plan.last, plan.meal)}
        front={expanded || i === front}
        dragged={dragged === i}
        label={recipe.name}
        onEnter={() => mouse.current && !drag && setHovered(i)}
        onLeave={() => setHovered((h) => (h === i ? null : h))}
        onClick={() => (expanded || i === front ? onOpen(plan.recipeId) : setRest(i))}
        onPointerDown={
          startDrag &&
          ((e) => {
            setPressed(i);
            startDrag(null, { recipeId: plan.recipeId, meal: plan.meal })(e);
          })
        }
      >
        <MealTile
          layout="square"
          rounded
          state={hovered === i && !drag ? 'hover' : undefined}
          label={recipe.name}
          image={squareImage(plan.recipeId)}
        />
      </Book>
    );
  };

  // Figma: enjoyed-meals-container, then a "container" (no gap) holding back-on-it-meals and go-to-meals,
  // each with its own gap and nested container.
  const lists: ReactNode[] = RECOMMENDED.map(({ label, gap, openGap, inner }, li) => {
    const mine = BOOKS.flatMap((b, i) => (b.list === li ? [i] : []));
    const nested = inner ? mine.slice(0, inner.count) : [];
    return (
      <div key={label} className={styles.list} style={{ gap: (expanded ? openGap : gap) * scale }}>
        {inner && (
          <div className={styles.list} style={{ gap: (expanded ? inner.openGap : inner.gap) * scale }}>
            {nested.map(book)}
          </div>
        )}
        {mine.slice(nested.length).map(book)}
      </div>
    );
  });
  const [first, ...others] = lists;

  const shelf = (
    <div
      className={`${styles.row} ${size === 'sm' ? styles.sm : ''} hide-scrollbar`}
      ref={rowRef}
      // A mouse only: on a touch screen a tap turns a spine out, the next tap opens it.
      onPointerOverCapture={(e) => {
        mouse.current = e.pointerType === 'mouse';
        if (mouse.current) setInRow(true);
      }}
      onPointerLeave={() => {
        setInRow(false);
        setHovered(null);
      }}
    >
      <div className={styles.recipes}>
        {first}
        <div className={styles.list} style={{ gap: expanded ? 2 * scale : 0 }}>
          {others}
        </div>
        {/* Figma see-more-link-container: 18px in, holding link-small outline-bottom with an upper-case
            label and the arrow-up-circle right icon. (The calendar's shelf has its own, outside the row.) */}
        {state === 'close' && size === 'lg' && (
          <div className={styles.seeMore}>
            <Link variant="outline-bottom" className={styles.seeMoreLink} onClick={onSeeMore}>
              <span>See more</span>
              <TintIcon name="arrowUpCircle16" size={16} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  if (state === 'close' && size === 'lg') return shelf;
  // Figma calendar-base state=close → recipe-list: the shelf, then see-more-link-container (58 wide,
  // the see-more button at its right), 1.13 apart. The container sits outside the scrolling row, so
  // it stays put while the recipes turn.
  if (state === 'close')
    return (
      <div className={styles.closeRow}>
        {shelf}
        <div className={styles.seeMoreBox}>
          <SeeMore onClick={onSeeMore} />
        </div>
      </div>
    );
  // Figma calendar-base state=open → recipe-list: expand-shrink-button-container (58 wide, the button
  // at its left), then the shelf, 1.13 apart.
  return (
    <div className={styles.openRow}>
      <div className={styles.expandBox}>
        <ExpandShrinkButton
          state={expanded ? 'shrink' : 'expand'}
          label={expanded ? 'Show spines' : 'Show all recipes'}
          onClick={() => setExpanded((e) => !e)}
        />
      </div>
      {shelf}
    </div>
  );
}

/** The recipe following the pointer while it's dragged onto a day (as on the web): the card at the
 *  size it had in the row, tilted, with the day it's over (or "Drag to add") in its chip. */
export function RecipeDragGhost({ drag }: { drag: MealDrag | null }) {
  if (!drag) return null;
  return createPortal(
    <div className={styles.ghost} style={{ left: drag.x, top: drag.y, width: drag.width }}>
      <MealTile
        rounded
        state="action"
        chip={drag.overDay ? shortLabel(drag.overDay) : 'Drag to add'}
        layout="square"
        label={RECIPES[drag.plan.recipeId].name}
        image={squareImage(drag.plan.recipeId)}
        className={styles.ghostTile}
      />
    </div>,
    document.body,
  );
}
