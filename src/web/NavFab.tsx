import { icons } from '../assets/icons';
import { GroceryBasket } from '../components/GroceryBasket';
import { Icon } from '../components/Icon';
import { Link } from '../components/Link';
import { Button } from '../components/Button';
import { usePlanner } from '../state/PlannerContext';
import tabStyles from '../components/TabBar.module.css';
import styles from './NavFab.module.css';

export type WebTab = 'home' | 'pantry' | 'ideas';

const TABS = [
  { id: 'home' as const, label: 'Home', normal: icons.tabHome, hover: icons.tabHome, active: icons.tabHomeActive },
  { id: 'pantry' as const, label: 'Pantry', normal: icons.tabPantry, hover: icons.tabPantryHover, active: icons.tabPantryActive },
];

interface NavFabProps {
  active: WebTab;
  onTab: (tab: 'home' | 'pantry') => void;
  onMakePlan: () => void;
  onIdeas: () => void;
  onBasket: () => void;
}

/**
 * Figma web "nav-fab": 84px rail on the left. main-tap icons (Home, Pantry) at the top;
 * at the bottom the Create-a-plan link (magic), the recipe button (Meal ideas) and the grocery basket.
 */
export function NavFab({ active, onTab, onMakePlan, onIdeas, onBasket }: NavFabProps) {
  const { cart, basketBump } = usePlanner();
  return (
    <nav className={styles.rail} aria-label="Main">
      <div className={styles.nav}>
        {TABS.map((t) => {
          // Figma keeps Home marked while Meal Ideas is open.
          const on = t.id === active || (t.id === 'home' && active === 'ideas');
          return (
            <button
              key={t.id}
              type="button"
              className={tabStyles.tab}
              aria-label={t.label}
              aria-current={t.id === active ? 'page' : undefined}
              onClick={() => onTab(t.id)}
            >
              <img src={on ? t.active : t.normal} alt="" className={tabStyles.normal} />
              {!on && <img src={t.hover} alt="" className={tabStyles.hover} />}
            </button>
          );
        })}
      </div>
      <div className={styles.fab}>
        <Link variant="default" size="md" className={styles.square} aria-label="Create a plan" onClick={onMakePlan}>
          <Icon name="magicCreate" size={20} />
        </Link>
        <Button variant="outline" square aria-label="Meal ideas" aria-pressed={active === 'ideas'} onClick={onIdeas}>
          <Icon name="recipe" size={32.5} />
        </Button>
        <GroceryBasket count={cart.length} bump={basketBump} onOpen={onBasket} />
      </div>
    </nav>
  );
}
