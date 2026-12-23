import { useState } from 'react';
import { CreatePostSheet } from '../../overlays/CreatePostSheet';
import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { TextInput } from '../../components/TextInput';
import styles from './Join.module.css';

/** Figma search-button-container: the Explore search bar and the create-join-in button (opens Create a post), 12px apart. */
export function JoinSearchRow({ web }: { web?: boolean }) {
  const [posting, setPosting] = useState(false);
  return (
    <div className={styles.searchRow}>
      <TextInput className={styles.search} placeholder="Search groups" aria-label="Search groups" />
      {/* create-join-in-button: link-small, variant default (instance: 45.714 × 48) */}
      <Link variant="default" className={styles.create} aria-label="Create a post" onClick={() => setPosting(true)}>
        <Icon name="plusWhiteThick" size={18.286} />
      </Link>
      {posting && <CreatePostSheet web={web} onClose={() => setPosting(false)} />}
    </div>
  );
}
