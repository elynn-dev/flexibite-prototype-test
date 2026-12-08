import { Button } from '../components/Button';
import { DataDisplay, GoalDots } from '../components/DataDisplay';
import { Icon } from '../components/Icon';
import { Profile } from '../components/Profile';
import { usePlanner } from '../state/PlannerContext';
import styles from './WebHeader.module.css';

interface WebHeaderProps {
  onMenu?: () => void;
  onJoinIn?: () => void;
  /** The check-in card; without it the card isn't shown. */
  onCheckIn?: () => void;
  onNotifications?: () => void;
}

/** Figma web "header": list button + profile on the left, Join-in + notifications on the right. */
export function WebHeader({ onMenu, onJoinIn, onCheckIn, onNotifications }: WebHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <Button variant="outline" noStroke aria-label="Menu" onClick={onMenu}>
          <Icon name="list" size={20} />
        </Button>
        <Profile />
      </div>
      <div className={styles.right}>
        <Button variant="outline" size="lg" noStroke hug onClick={onJoinIn}>
          <Icon name="joinIn" size={25} />
          <span className="label-md-regular">Join-in</span>
        </Button>
        {onCheckIn && <CheckInCard onClick={onCheckIn} />}
        <Button variant="outline" noStroke aria-label="Notifications" onClick={onNotifications}>
          <Icon name="bellOutline" size={20} />
        </Button>
      </div>
    </header>
  );
}

/** Figma "join-in-check-in": data-display outline lg with the group's dates and this week's goal-dots. */
function CheckInCard({ onClick }: { onClick: () => void }) {
  const { join } = usePlanner();
  const days = join.done ? 3 : 1 + join.checked.filter(Boolean).length;
  return (
    <DataDisplay
      size="lg"
      label="APR.01-MAY.01"
      trailing={<GoalDots done={days} disabled />}
      onClick={onClick}
      aria-label={`Check in, ${days} of 3 days done`}
    />
  );
}
