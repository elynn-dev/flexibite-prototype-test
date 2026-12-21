import { MainTabBar } from '../../components/TabBar';
import { JoinLists } from './JoinLists';
import { JoinSearchRow } from './JoinSearchRow';
import { JoinTabs } from './JoinTabs';
import styles from './Join.module.css';

/** Join in tab (Figma Join-in feed): groups starting soon, then what people in active groups are cooking. */
export function JoinScreen() {
  return (
    <section className={styles.screen} aria-label="Join in">
      <div className={styles.scroll}>
        <div className={styles.body}>
          <JoinTabs active="join" />

          <div className={`${styles.headingContainer} ${styles.headingPhone}`}>
            <h1 className={styles.title}>
              Find your
              <br />
              next meal
              <br />
              with others
            </h1>
            <JoinSearchRow />
          </div>

          <JoinLists className={styles.listsPage} phone />
        </div>
      </div>
      <div className={styles.tabBar}>
        <MainTabBar active="join-in" />
      </div>
    </section>
  );
}
