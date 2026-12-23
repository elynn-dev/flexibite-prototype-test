import { useState } from 'react';
import { CreatePostSheet } from '../../overlays/CreatePostSheet';
import { Icon } from '../../components/Icon';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { ago, feedPosts } from './feedPosts';
import { Button } from '../../components/Button';
import { Post } from '../../components/Post';
import { SelectButton } from '../../components/Select';
import styles from './Join.module.css';

/** Figma group feed: tool bar (select, search, new post), then the post 36px below. */
export function GroupFeed({ toolsHidden }: { /** Phone only: the tool bar is held under the small block; true = slid away with it. */ toolsHidden?: boolean }) {
  const state = usePlanner();
  const dispatch = usePlannerDispatch();
  const [posting, setPosting] = useState(false);
  return (
    <>
      <div className={`${styles.tools} ${toolsHidden === undefined ? '' : styles.toolsHeld} ${toolsHidden ? styles.toolsHidden : ''}`}>
        <SelectButton className={styles.toolSelect} label="All" chevron="down" onClick={() => {}} />
        <div className={styles.toolRight}>
          <Button variant="outline" size="sm" aria-label="Search">
            <Icon name="searchTool" size={16} />
          </Button>
          <Button variant="outline" size="sm" aria-label="New post" onClick={() => setPosting(true)}>
            <Icon name="createPost" size={16} />
          </Button>
        </div>
      </div>
      {posting && <CreatePostSheet web={toolsHidden === undefined} onClose={() => setPosting(false)} />}
      {/* Meals the user shared from the Log sheet, newest first */}
      {feedPosts(state).map((p) => (
        <Post
          key={p.id}
          postId={p.id}
          className={styles.groupPost}
          name={p.name}
          avatar={p.avatar}
          avatarBackground={p.avatarBackground}
          time={p.time ?? ago(p.at ?? 0)}
          image={p.image}
          imageAlt={p.imageAlt}
          note={p.note}
          comments={p.comments}
          likes={p.likes}
          saved={state.saved.some((s) => s.id === p.id)}
          onSave={() => dispatch({ type: 'toggleSavedPost', id: p.id })}
        />
      ))}
    </>
  );
}
