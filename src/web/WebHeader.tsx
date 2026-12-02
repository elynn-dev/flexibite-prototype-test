import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { Profile } from '../components/Profile';
import styles from './WebHeader.module.css';

interface WebHeaderProps {
  onMenu?: () => void;
  onJoinIn?: () => void;
  onNotifications?: () => void;
}

/** Figma web "header": list button + profile on the left, Join-in + notifications on the right. */
export function WebHeader({ onMenu, onJoinIn, onNotifications }: WebHeaderProps) {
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
          <span className="label-md-regular-upper">Join-in</span>
        </Button>
        <Button variant="outline" noStroke aria-label="Notifications" onClick={onNotifications}>
          <Icon name="bellOutline" size={20} />
        </Button>
      </div>
    </header>
  );
}
