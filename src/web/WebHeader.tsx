import { useState } from 'react';
import { NotificationPanel } from '../overlays/NotificationPanel';
import { GROUP_RANGE, cookedDays } from '../screens/join/groupWeek';
import { Button } from '../components/Button';
import { DataDisplay, GoalDots } from '../components/DataDisplay';
import { Icon } from '../components/Icon';
import { Profile } from '../components/Profile';
import avatar from '../assets/profile/avatar-female-02.png';
import { usePlanner } from '../state/PlannerContext';
import styles from './WebHeader.module.css';

interface WebHeaderProps {
  onMenu?: () => void;
  onJoinIn?: () => void;
  /** The check-in card; without it the card isn't shown. */
  onCheckIn?: () => void;
  /** The picture opens the profile. */
  onProfile?: () => void;
}

/** Figma web "header": list button + profile on the left, Join-in + notifications on the right. */
export function WebHeader({ onMenu, onJoinIn, onCheckIn, onProfile }: WebHeaderProps) {
  const { profile } = usePlanner();
  // The notifications open as a popup by the bell: the same one as on the phone, whose close sits where the bell was.
  const [notifying, setNotifying] = useState(false);
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <Button variant="outline" noStroke aria-label="Menu" onClick={onMenu}>
          <Icon name="list" size={20} />
        </Button>
        <Profile name={profile.name.split(/[.\s]/)[0]} photo={avatar} onClick={onProfile} />
      </div>
      <div className={styles.right}>
        <Button variant="outline" size="lg" noStroke hug onClick={onJoinIn}>
          <Icon name="joinIn" size={25} />
          <span className="label-md-regular">Join-in</span>
        </Button>
        {onCheckIn && <CheckInCard onClick={onCheckIn} />}
        <Button variant="outline" noStroke aria-label="Notifications" onClick={() => setNotifying(true)} style={notifying ? { visibility: 'hidden' } : undefined}>
          <Icon name="bellOutline" size={20} />
        </Button>
      </div>
      {notifying && (
        <div className={styles.popup}>
          <NotificationPanel onClose={() => setNotifying(false)} />
        </div>
      )}
    </header>
  );
}

/** Figma "join-in-check-in": data-display outline lg with the group's dates and this week's goal-dots. */
function CheckInCard({ onClick }: { onClick: () => void }) {
  const days = Math.min(cookedDays(usePlanner()).length, 3);
  return (
    <DataDisplay
      size="lg"
      label={GROUP_RANGE}
      trailing={<GoalDots done={days} />}
      onClick={onClick}
      aria-label={`Check in, ${days} of 3 days done`}
    />
  );
}
