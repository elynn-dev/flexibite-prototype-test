import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { Post } from '../../components/Post';
import { SelectButton } from '../../components/Select';
import tomatoSoup from '../../assets/images/tomato-soup.jpg';
import styles from './Join.module.css';

/** Figma group feed: tool bar (select, search, new post), then the post 36px below. */
export function GroupFeed() {
  return (
    <>
      <div className={styles.tools}>
        <SelectButton label="All" chevron="down" onClick={() => {}} />
        <Link variant="outline-all" className={styles.toolSquare} aria-label="Search">
          <Icon name="search" size={16} />
        </Link>
        <span className={styles.spacer} />
        <Link variant="outline-all" className={styles.toolSquare} aria-label="New post">
          <Icon name="note" size={16} />
        </Link>
      </div>
      {/* Figma Components → post (no profile picture yet: outlined circle) */}
      <Post
        className={styles.groupPost}
        name="Name"
        time="3 min ago"
        image={tomatoSoup}
        imageAlt="Tomato soup with bread"
        note="I made tomato soup today!"
        comments={2}
      />
    </>
  );
}
