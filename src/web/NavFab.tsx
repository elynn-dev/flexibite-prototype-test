import { GroceryBasket } from '../components/GroceryBasket';
import { TintIcon } from '../components/Icon';
import { Link } from '../components/Link';
import { usePlanner } from '../state/PlannerContext';
import { TabIcon } from '../components/TabBar';
import styles from './NavFab.module.css';

export type WebTab = 'home' | 'pantry';

interface NavFabProps {
  active: WebTab;
  onTab: (tab: 'home' | 'pantry') => void;
  /** Join-in, under Pantry: opens the group panel on Home. */
  onJoinIn: () => void;
  joinActive?: boolean;
  onMakePlan: () => void;
  onBasket: () => void;
}

/**
 * Figma web "nav-fab": 84px rail on the left. main-tap icons (Home, Pantry, Join-in) at the top;
 * at the bottom the Create-a-plan link (magic), and the grocery basket.
 */
export function NavFab({ active, onTab, onJoinIn, joinActive, onMakePlan, onBasket }: NavFabProps) {
  const { cart, basketBump } = usePlanner();
  return (
    <nav className={styles.rail} aria-label="Main">
      <div className={styles.nav}>
        <TabIcon tab="home" active={active === 'home'} onClick={() => onTab('home')} />
        <TabIcon tab="pantry" active={active === 'pantry'} onClick={() => onTab('pantry')} />
        <TabIcon tab="join-in" active={!!joinActive} onClick={onJoinIn} />
      </div>
      <div className={styles.fab}>
        <Link variant="outline-all" size="md" className={styles.square} aria-label="Create a plan" onClick={onMakePlan}>
          <TintIcon name="magicCreate" size={20} />
        </Link>
        <GroceryBasket count={cart.length} bump={basketBump} onOpen={onBasket} />
      </div>
    </nav>
  );
}
