import { Tabs } from '../../components/Tabs';
import { usePlannerDispatch } from '../../state/PlannerContext';
import { useOpenGroup } from './useOpenGroup';
import styles from './Join.module.css';

/** "join-in" / "joining" switch at the top of both Join in screens (Figma tabs, type=join-in-nav). `className` replaces the phone padding. */
export function JoinTabs({
  active,
  onSelect,
  className = styles.tabs,
}: {
  active: 'join' | 'group';
  onSelect?: (tab: 'join' | 'group') => void;
  className?: string;
}) {
  const dispatch = usePlannerDispatch();
  const openGroup = useOpenGroup();
  return (
    <Tabs
      type="join-in-nav"
      className={className}
      items={[
        { id: 'join', label: 'join-in' },
        { id: 'group', label: 'joining', dot: true },
      ]}
      value={active}
      onChange={(id) => {
        // Web panel: switch inside the panel instead of navigating the phone screens.
        if (onSelect) onSelect(id);
        else if (id === 'join') dispatch({ type: 'navigate', screen: 'join' });
        else if (active !== 'group') openGroup();
      }}
    />
  );
}
