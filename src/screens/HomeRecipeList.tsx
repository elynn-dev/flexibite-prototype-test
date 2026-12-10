import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { TintIcon } from '../components/Icon';
import { Link } from '../components/Link';
import { MealTile } from '../components/MealCard';
import { RECIPES } from '../data/recipes';
import type { RecipeId } from '../data/types';
import { Book } from '../web/Bookshelf';
import { spineText } from '../web/spineText';
import { useShelfLoop } from '../web/useShelfLoop';
import { RECOMMENDED, squareImage } from '../web/webRecipes';
import styles from './HomeRecipeList.module.css';

/** Figma meal-card type=shelf-main-home: spine 23 wide, front 103. */
const SPINE = 23;
const FRONT = 103;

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

/** Every list's recipes in one row, in order, each knowing its list (as on the web home). */
const BOOKS = RECOMMENDED.flatMap(({ recipes }, list) => recipes.map((plan) => ({ plan, list })));

interface HomeRecipeListProps {
  /** A tap on the recipe facing out. */
  onOpen: (recipeId: RecipeId) => void;
  /** The "See more" link at the end of the row. */
  onSeeMore?: () => void;
}

/** Figma Home (mobile) → plan-container → recipe-list: the web home's recipe-list without the menu or
 *  the expand button. The recipes stand like books (meal-card type=shelf-main-home); every few seconds
 *  the next one turns from its spine to face out. As on the web, the one under the pointer faces out in
 *  its hover state (dimmed, with its name) and the loop holds still while the pointer is on the row. A
 *  tap on a spine turns it out; a tap on the one facing out opens it. */
export function HomeRecipeList({ onOpen, onSeeMore }: HomeRecipeListProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [inRow, setInRow] = useState(false);
  const mouse = useRef(false);
  const [rest, setRest] = useShelfLoop(BOOKS.length, 0, inRow);
  const front = hovered ?? rest;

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
    if (!row || !card) return;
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
  }, [rest]);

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
        tilt={plan.tilt ?? 0}
        spine={spineText(plan.last, plan.meal)}
        front={i === front}
        label={recipe.name}
        onEnter={() => mouse.current && setHovered(i)}
        onLeave={() => setHovered((h) => (h === i ? null : h))}
        onClick={() => (i === front ? onOpen(plan.recipeId) : setRest(i))}
      >
        <MealTile
          layout="square"
          rounded
          state={hovered === i ? 'hover' : undefined}
          label={recipe.name}
          image={squareImage(plan.recipeId)}
        />
      </Book>
    );
  };

  // Figma: enjoyed-meals-container, then a "container" (no gap) holding back-on-it-meals and go-to-meals,
  // each with its own gap and nested container.
  const lists: ReactNode[] = RECOMMENDED.map(({ label, gap, inner }, li) => {
    const mine = BOOKS.flatMap((b, i) => (b.list === li ? [i] : []));
    const nested = inner ? mine.slice(0, inner.count) : [];
    return (
      <div key={label} className={styles.list} style={{ gap }}>
        {inner && (
          <div className={styles.list} style={{ gap: inner.gap }}>
            {nested.map(book)}
          </div>
        )}
        {mine.slice(nested.length).map(book)}
      </div>
    );
  });
  const [first, ...others] = lists;

  return (
    <div
      className={`${styles.row} hide-scrollbar`}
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
        <div className={styles.list}>{others}</div>
        {/* Figma see-more-link-container: 18px in, holding link-small outline-bottom with an upper-case
            label and the arrow-up-circle right icon */}
        <div className={styles.seeMore}>
          <Link variant="outline-bottom" className={styles.seeMoreLink} onClick={onSeeMore}>
            <span>See more</span>
            <TintIcon name="arrowUpCircle16" size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
