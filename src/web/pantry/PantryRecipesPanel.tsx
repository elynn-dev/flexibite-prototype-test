import { useState } from 'react';
import rainbowSaladImg from '../../assets/images/rainbow-salad.jpg';
import { Chip } from '../../components/Chip';
import { Count } from '../../components/Count';
import { ListItem } from '../../components/ListItem';
import { PanelHeader } from '../../components/PanelHeader';
import { SectionHeader } from '../../components/SectionHeader';
import { RECIPES } from '../../data/recipes';
import type { RecipeId } from '../../data/types';
import { Checklist, type Need } from '../Checklist';
import { SidePanel } from '../panels/SidePanel';
import styles from './PantryRecipesPanel.module.css';

interface PantryRecipe {
  /** Recipes with a page can be added to the plan. */
  recipeId?: RecipeId;
  name: string;
  image: string;
  imageBackground?: string;
  have: Need[];
  need: Need[];
}

/** Figma "L3 · Pantry-recipe(panel)" sample recipes. */
const PANTRY_RECIPES: PantryRecipe[] = [
  {
    recipeId: 'avocado-toast',
    name: RECIPES['avocado-toast'].name,
    image: RECIPES['avocado-toast'].thumb,
    have: [['Avocado', '1', 'Whole'], ['Bread', '1', 'tbs']],
    need: [],
  },
  {
    name: 'Rainbow Salad',
    image: rainbowSaladImg,
    have: [['Avocado', '1', 'Whole'], ['Lemon', '1', 'tbs']],
    need: [['Carrot', '1/4', 'Whole'], ['Egg', '1', 'Whole'], ['Egg', '1', 'Whole']],
  },
  {
    recipeId: 'baked-chicken-salad',
    name: RECIPES['baked-chicken-salad'].name,
    image: RECIPES['baked-chicken-salad'].thumb,
    imageBackground: '#cbc8c7',
    have: [['Avocado', '1', 'Whole'], ['Lemon', '1', 'tbs']],
    need: [['Tomato', '1', 'Whole'], ['Onion', '1/4', 'Whole']],
  },
];

const FILTERS = ['Best Match', 'Recently Cooked', 'Least Ingredients'];

interface PantryRecipesPanelProps {
  onClose: () => void;
  /** "Add to plan": opens the recipe in the card-detail panel, without a date yet. */
  onAddToPlan: (recipeId: RecipeId) => void;
  notBuilt: (what: string) => () => void;
}

/**
 * Figma "L3 · Pantry-recipe(panel)": the pantry's Recipes button opens recipes made from what is in
 * stock, each with what you have and what you still need.
 */
export function PantryRecipesPanel({ onClose, onAddToPlan, notBuilt }: PantryRecipesPanelProps) {
  const [filter, setFilter] = useState(FILTERS[0]);
  return (
    <SidePanel onClose={onClose} label="Recipes from your staples" gap={0}>
      <PanelHeader
        onCollapse={onClose}
        actions={[
          { icon: 'share', label: 'Share', onClick: notBuilt('Sharing') },
          { icon: 'bookmark', label: 'Bookmark', onClick: notBuilt('Bookmarks') },
        ]}
      />
      <div className={styles.content}>
        <SectionHeader
          as="h2"
          titleStyle="h5"
          className={styles.title}
          title={<>Recipes<br />from your staples</>}
        />
        <div className={styles.filters} role="group" aria-label="Sort recipes">
          {FILTERS.map((f) => (
            <button key={f} type="button" className={styles.filter} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              <Chip size="sm" type={filter === f ? 'default' : 'outline'} label={f} />
            </button>
          ))}
        </div>
        <div className={styles.recipes}>
          {PANTRY_RECIPES.map((r, i) => (
            <section key={r.name} className={styles.recipe} aria-label={r.name}>
              <ListItem
                rowLine
                image={r.image}
                imageBackground={r.imageBackground}
                icon={<Count value={i + 1} type={i === 0 ? 'fill' : 'outline'} />}
                label={r.name}
                labelColor="var(--text-dark-green)"
                link={{ label: 'Add to plan', onClick: r.recipeId ? () => onAddToPlan(r.recipeId!) : notBuilt(`Adding ${r.name}`) }}
              />
              <div className={styles.checklists}>
                <Checklist icon="pantry" title="You have" items={r.have} />
                {r.need.length > 0 && <Checklist icon="basketCart" title="You need" items={r.need} wide={i === 1} />}
              </div>
            </section>
          ))}
        </div>
      </div>
    </SidePanel>
  );
}
