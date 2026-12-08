import { GroceryBasket } from '../components/GroceryBasket';
import { Icon } from '../components/Icon';
import { Link } from '../components/Link';
import { Button } from '../components/Button';
import { usePlanner } from '../state/PlannerContext';
import { TabIcon } from '../components/TabBar';
import styles from './NavFab.module.css';

export type WebTab = 'home' | 'pantry' | 'ideas';

interface NavFabProps {
  active: WebTab;
  /** Meal Ideas is sliding out: the rail leaves to the left, over the page that comes back. */
  leaving?: boolean;
  onTab: (tab: 'home' | 'pantry') => void;
  onMakePlan: () => void;
  onIdeas: () => void;
  onBasket: () => void;
}

/**
 * Figma web "nav-fab": 84px rail on the left. main-tap icons (Home, Pantry) at the top;
 * at the bottom the Create-a-plan link (magic), the recipe button (Meal ideas) and the grocery basket.
 */
export function NavFab({ active, leaving = false, onTab, onMakePlan, onIdeas, onBasket }: NavFabProps) {
  const { cart, basketBump } = usePlanner();
  return (
    <nav className={`${styles.rail} ${leaving ? styles.leaving : ''}`} inert={leaving} aria-label="Main">
      <div className={styles.nav}>
        {/* Figma keeps Home marked while Meal Ideas is open. */}
        <TabIcon tab="home" active={active !== 'pantry'} current={active === 'home'} onClick={() => onTab('home')} />
        <TabIcon tab="pantry" active={active === 'pantry'} onClick={() => onTab('pantry')} />
      </div>
      <div className={styles.fab}>
        <Link variant="default" size="md" className={styles.square} aria-label="Create a plan" onClick={onMakePlan}>
          <Icon name="magicCreate" size={20} />
        </Link>
        <Button variant="outline" square aria-label="Meal ideas" aria-pressed={active === 'ideas'} onClick={onIdeas}>
          <Icon name="recipe" size={33} />
        </Button>
        <GroceryBasket count={cart.length} bump={basketBump} onOpen={onBasket} />
      </div>
    </nav>
  );
}
