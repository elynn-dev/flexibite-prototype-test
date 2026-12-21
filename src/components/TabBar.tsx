import { icons } from '../assets/icons';
import { iconUrl } from '../assets/icons/stroke';
import { usePlannerDispatch } from '../state/PlannerContext';
import styles from './TabBar.module.css';

export type Tab = 'home' | 'pantry' | 'join-in';

const TABS: { id: Tab; label: string; normal: string; hover: string; active: string }[] = [
  { id: 'home', label: 'Home', normal: icons.tabHome, hover: icons.tabHome, active: icons.tabHomeActive },
  { id: 'pantry', label: 'Pantry', normal: icons.tabPantry, hover: icons.tabPantryHover, active: icons.tabPantryActive },
  { id: 'join-in', label: 'Join in', normal: icons.tabJoin, hover: icons.tabJoinHover, active: icons.tabJoinActive },
];

/** The tab bar wired to navigation. `active` can be null on screens that aren't a tab (Explore). */
export function MainTabBar({ active }: { active: Tab | null }) {
  const dispatch = usePlannerDispatch();
  return (
    <TabBar
      active={active}
      onSelect={(tab) => {
        if (tab === 'home') dispatch({ type: 'goHome' });
        else dispatch({ type: 'navigate', screen: tab === 'pantry' ? 'pantry' : 'join' });
      }}
    />
  );
}

interface TabIconProps {
  tab: Tab;
  /** Shows the active icon. */
  active: boolean;
  /** This is the open page; without it, the active tab is. */
  current?: boolean;
  onClick: () => void;
}

/** Figma "main-tap icon". */
export function TabIcon({ tab, active, current = active, onClick }: TabIconProps) {
  const t = TABS.find(({ id }) => id === tab)!;
  return (
    <button type="button" className={styles.tab} aria-label={t.label} aria-current={current ? 'page' : undefined} onClick={onClick}>
      <img src={iconUrl(active ? t.active : t.normal, 48)} alt="" className={styles.normal} />
      {!active && <img src={iconUrl(t.hover, 48)} alt="" className={styles.hover} />}
    </button>
  );
}

/** Figma "main-tab": the bottom bar with Home, Pantry and Join in. */
export function TabBar({ active, onSelect }: { active: Tab | null; onSelect: (tab: Tab) => void }) {
  return (
    <nav className={styles.bar} aria-label="Main">
      {TABS.map((t) => {
        const isActive = t.id === active;
        return (
          <TabIcon key={t.id} tab={t.id} active={isActive} onClick={() => onSelect(t.id)} />
        );
      })}
    </nav>
  );
}
