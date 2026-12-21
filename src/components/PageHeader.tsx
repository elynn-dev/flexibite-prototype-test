import { icons } from '../assets/icons';
import { Profile } from './Profile';
import styles from './PageHeader.module.css';

/** Figma "header" (type=page-header): avatar + greeting on the left, notifications bell on the right. */
export function PageHeader({ name = 'name', photo, onNotifications, onProfile, bellHidden }: { name?: string; photo?: string; onNotifications?: () => void; onProfile?: () => void; bellHidden?: boolean }) {
  return (
    <header className={styles.header}>
      <Profile name={name} photo={photo} onClick={onProfile} />
      <button type="button" className={styles.bell} aria-label="Notifications" onClick={onNotifications}>
        {/* The bell's red dot sits slightly outside its 24px box, as in Figma. */}
        <img src={icons.notification} alt="" className={styles.bellIcon} style={bellHidden ? { visibility: 'hidden' } : undefined} />
      </button>
    </header>
  );
}
