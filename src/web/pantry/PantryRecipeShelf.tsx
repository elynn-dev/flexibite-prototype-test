import { useState } from 'react';
import { CroppedImage } from '../../components/CroppedImage';
import { RECIPES } from '../../data/recipes';
import { isDropped } from '../../data/patterns';
import { usePlanner } from '../../state/PlannerContext';
import type { DayKey, MealTime, RecipeId } from '../../data/types';
import { Book } from '../Bookshelf';
import { spineText } from '../spineText';
import { useShelfLoop } from '../useShelfLoop';
import { Checklist, type Need } from '../Checklist';
import { RECOMMENDED, squareImage } from '../webRecipes';
import styles from './PantryRecipeShelf.module.css';

/** Figma "L3 · Pantry-storage": 7 recipes from the home's Enjoyed Meals, Avocado Toast facing out first,
 *  with what you have of each in the pantry (shown on hover) and when it was last had (on the spine). */
const SHELF: { recipeId: RecipeId; have: Need[]; last: DayKey; meal: MealTime }[] = [
  { recipeId: 'avocado-toast', have: [['Avocado', '1', 'Whole'], ['Bread', '1', 'tbs']], last: '2026-04-21', meal: 'lunch' },
  { recipeId: 'roasted-veggi-salad', have: [['Onion', '1/2', 'Whole'], ['Tomato', '1', 'Whole']], last: '2026-03-28', meal: 'lunch' },
  { recipeId: 'baked-chicken-salad', have: [['Avocado', '1', 'Whole'], ['Lemon', '1', 'tbs']], last: '2026-04-16', meal: 'dinner' },
  { recipeId: 'pesto-pasta', have: [['Lemon', '1', 'tbs'], ['Tomato', '1', 'Whole']], last: '2026-03-05', meal: 'dinner' },
  { recipeId: 'granola-yogurt-bowl', have: [['Lemon', '1', 'tbs']], last: '2026-04-14', meal: 'breakfast' },
  { recipeId: 'french-toast', have: [['Bread', '2', 'Whole'], ['Egg', '2', 'Whole']], last: '2026-04-23', meal: 'breakfast' },
  { recipeId: 'cucumber-sandwich', have: [['Bread', '2', 'Whole'], ['Lemon', '1', 'tbs']], last: '2026-04-02', meal: 'lunch' },
];

/** Spine colours from the home recipe-list: the same recipe, the same colour (and light text on a dark
 *  spine). Cucumber Sandwich isn't on the home shelf, so it takes one of the list's dark colours (Blue 300). */
const LIST = new Map(RECOMMENDED.flatMap(({ recipes }) => recipes.map((r) => [r.recipeId, r] as const)));
const spineLook = (recipeId: RecipeId) => LIST.get(recipeId) ?? { color: 'var(--blue-300)', light: true };

/** Figma meal-card type=shelf-pantry, size=lg: spine 33 × 140, front 140 × 140, hover 480 wide. */
const SPINE = 33;
const SIZE = 140;
const HOVER_WIDTH = 480;
/** The shelf's gap (CSS .shelf), and the gap on each side of a hovered card. */
const GAP = 2;
const HOVER_GAP = 12;

interface PantryMealCardProps {
  recipeId: RecipeId;
  have: Need[];
  state?: 'hover' | 'action';
}

/** Figma meal-card type=shelf-pantry, position=front: the photo; hover dims it, names the recipe and shows
 *  what you have; action (opened) dims it a little. */
function PantryMealCard({ recipeId, have, state }: PantryMealCardProps) {
  const name = RECIPES[recipeId].name;
  return (
    <div className={styles.card}>
      <div className={styles.imageContainer}>
        <span className={styles.image}>
          <CroppedImage src={squareImage(recipeId)} />
        </span>
        {state && <span className={state === 'hover' ? styles.multiplyHover : styles.multiplyAction} />}
        {state === 'hover' && <span className={styles.label}>{name}</span>}
      </div>
      {state === 'hover' && (
        <div className={styles.content}>
          <Checklist icon="pantry" title="You have" items={have} plainQuantity />
        </div>
      )}
    </div>
  );
}

interface PantryRecipeShelfProps {
  /** A side panel is open: the opened recipe stays out, the rest show their spines. */
  panelOpen: boolean;
  onOpen: (recipeId: RecipeId) => void;
}

/** Figma "recipe-container": the recipes stand like books, as on the home page. One faces out and the
 *  next turns every few seconds; the one under the pointer faces out with what you have; clicking opens it. */
export function PantryRecipeShelf({ panelOpen, onOpen }: PantryRecipeShelfProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [inRow, setInRow] = useState(false);
  const [opened, setOpened] = useState<number | null>(null);
  const selected = panelOpen ? opened : null;
  // A recipe removed again and again (data/patterns) leaves this shelf too; the rest keep their colours.
  const planner = usePlanner();
  const shelf = SHELF.filter(({ recipeId }) => !isDropped(planner, recipeId));
  const [rest] = useShelfLoop(shelf.length, 0, inRow || panelOpen);
  const active = hovered ?? selected;
  const isFront = (i: number) => (active !== null ? active === i : !panelOpen && i === rest);
  // While a card is hovered it sits HOVER_GAP from both neighbours (their lean room on its side is
  // dropped); otherwise the spines keep the shelf's gap plus their lean room.
  const roomAround = (i: number) => {
    if (hovered === null) return undefined;
    if (i === hovered) return { left: HOVER_GAP - GAP, right: HOVER_GAP - GAP };
    if (i === hovered - 1) return { right: 0 };
    if (i === hovered + 1) return { left: 0 };
    return undefined;
  };

  return (
    <div
      className={styles.shelf}
      onPointerEnter={() => setInRow(true)}
      onPointerLeave={() => setInRow(false)}
      onFocus={() => setInRow(true)}
      onBlur={() => setInRow(false)}
    >
      {shelf.map(({ recipeId, have, last, meal }, i) => {
        const state = hovered === i ? 'hover' : selected === i ? 'action' : undefined;
        return (
          <Book
            key={recipeId}
            color={spineLook(recipeId).color}
            textColor={spineLook(recipeId).light ? 'var(--text-default)' : undefined}
            place={i}
            room={roomAround(i)}
            spine={spineText(last, meal)}
            spineSize="lg"
            front={isFront(i)}
            spineWidth={SPINE}
            height={SIZE}
            frontWidth={state === 'hover' ? HOVER_WIDTH : SIZE}
            label={RECIPES[recipeId].name}
            onEnter={() => setHovered(i)}
            onLeave={() => setHovered((h) => (h === i ? null : h))}
            onClick={() => {
              setOpened(i);
              onOpen(recipeId);
            }}
          >
            <PantryMealCard recipeId={recipeId} have={have} state={state} />
          </Book>
        );
      })}
    </div>
  );
}
