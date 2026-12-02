import type { ReactNode } from 'react';
import { GaugeBar } from '../../components/GaugeBar';
import { Icon } from '../../components/Icon';
import styles from './Join.module.css';

/**
 * Figma participants-duration: members and dates, then this week's gauge bar.
 * `children` sit inside the block (the web panel places the 80% indicator there).
 */
export function GroupDetails({ children }: { children?: ReactNode }) {
  return (
    <div className={styles.details}>
      <div className={styles.status}>
        <span className={styles.members}>
          <Icon name="people" size={20} />
          56
        </span>
        <span className={styles.duration}>
          <span>APR.01-MAY.01</span>
          <span className={styles.statusBar} />
          <span className={styles.goalText}>3 days / week</span>
        </span>
      </div>
      <div className={styles.progress}>
        <span>This week</span>
        <GaugeBar percent={80} />
      </div>
      {children}
    </div>
  );
}
