import { useState, type CSSProperties } from 'react';
import avocadoImg from '../../assets/ingredients/no-bg/avocado.png';
import breadImg from '../../assets/ingredients/no-bg/bread.png';
import carrotImg from '../../assets/ingredients/no-bg/carrot.png';
import eggImg from '../../assets/ingredients/no-bg/egg.png';
import lemonImg from '../../assets/ingredients/no-bg/lemon.png';
import onionImg from '../../assets/ingredients/no-bg/onion.png';
import tomatoImg from '../../assets/ingredients/no-bg/tomato.png';
import rainbowSaladImg from '../../assets/images/rainbow-salad.jpg';
import { Chip } from '../../components/Chip';
import { Count } from '../../components/Count';
import { DataDisplay } from '../../components/DataDisplay';
import { Icon } from '../../components/Icon';
import { ListItem } from '../../components/ListItem';
import { PanelHeader } from '../../components/PanelHeader';
import { SectionHeader } from '../../components/SectionHeader';
import { RECIPES } from '../../data/recipes';
import { SidePanel } from '../panels/SidePanel';
import styles from './PantryRecipesPanel.module.css';

/** Ingredient pictures ("…-no-background" image styles) with their Figma crops. */
const crop = (width: string, left: string, top: string): CSSProperties => ({ width, height: width, left, top });
const INGREDIENT: Record<string, { src: string; crop: CSSProperties }> = {
  Avocado: { src: avocadoImg, crop: crop('137.14%', '-18.6%', '-18.53%') },
  Bread: { src: breadImg, crop: crop('117.79%', '-5.49%', '-8.89%') },
  Lemon: { src: lemonImg, crop: { top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' } },
  Carrot: { src: carrotImg, crop: crop('121.77%', '-6.12%', '-7.48%') },
  Egg: { src: eggImg, crop: crop('137.74%', '-18.88%', '-14.11%') },
  Tomato: { src: tomatoImg, crop: crop('134.01%', '-17%', '-12.24%') },
  Onion: { src: onionImg, crop: crop('131.56%', '-15.81%', '-11.7%') },
};

type Need = [name: string, quantity: string, unit: string];
interface PantryRecipe {
  name: string;
  image: string;
  imageBackground?: string;
  have: Need[];
  need: Need[];
}

/** Figma "L3 · Pantry-recipe(panel)" sample recipes. */
const PANTRY_RECIPES: PantryRecipe[] = [
  {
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
    name: RECIPES['baked-chicken-salad'].name,
    image: RECIPES['baked-chicken-salad'].thumb,
    imageBackground: '#cbc8c7',
    have: [['Avocado', '1', 'Whole'], ['Lemon', '1', 'tbs']],
    need: [['Tomato', '1', 'Whole'], ['Onion', '1/4', 'Whole']],
  },
];

const FILTERS = ['Best Match', 'Recently Cooked', 'Least Ingredients'];

function Checklist({ icon, title, items, wide }: { icon: 'pantry' | 'basketCart'; title: string; items: Need[]; wide?: boolean }) {
  return (
    <div className={`${styles.group} ${wide ? styles.groupWide : ''}`}>
      <SectionHeader as="h3" titleStyle="label-md-medium" icon={<Icon name={icon} size={16} />} title={title} />
      <div className={styles.items}>
        {items.map(([name, quantity, unit], i) => (
          <DataDisplay
            key={`${name}-${i}`}
            type="transparent"
            pill
            image={INGREDIENT[name].src}
            imageStyle={INGREDIENT[name].crop}
            label={name}
            quantity={quantity}
            quantityClassName={styles.quantity}
            unit={unit}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Figma "L3 · Pantry-recipe(panel)": the pantry's Recipes button opens recipes made from what is in
 * stock, each with what you have and what you still need.
 */
export function PantryRecipesPanel({ onClose, notBuilt }: { onClose: () => void; notBuilt: (what: string) => () => void }) {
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
                link={{ label: 'Add to plan', onClick: notBuilt('Adding to the plan') }}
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
