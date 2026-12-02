import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import styles from './Join.module.css';

/** Figma search-button-container: the Explore search bar and the create-join-in button, 12px apart. */
export function JoinSearchRow() {
  return (
    <div className={styles.searchRow}>
      <label className={styles.search}>
        <Icon name="search" size={20} />
        <input type="text" placeholder="Explore" aria-label="Explore" />
      </label>
      {/* create-join-in-button: link-small, variant default (instance: 45.714 × 48) */}
      <Link variant="default" className={styles.create} aria-label="Create a group">
        <Icon name="plusWhiteThick" size={18.286} />
      </Link>
    </div>
  );
}
