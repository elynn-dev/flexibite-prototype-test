import { useState } from 'react';
import { Chip } from '../../components/Chip';
import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { MealRow } from '../../components/MealRow';
import { Post } from '../../components/Post';
import { SectionHeader } from '../../components/SectionHeader';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { POSTS, SOON, TAGS } from './joinData';
import styles from './Join.module.css';

/**
 * Figma join-in-list-container: "Starting soon" groups, then the "Active now" feed, 69px apart.
 * Shared by the phone Join in tab and the web join-in panel.
 */
export function JoinLists({ className }: { className?: string }) {
  const { join } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [tag, setTag] = useState(TAGS[0]);

  return (
    <div className={[styles.lists, className].filter(Boolean).join(' ')}>
      <div className={styles.section}>
        <SectionHeader title="Starting soon" trailing={<Link variant="outline-all">See more</Link>} />
        <div className={`${styles.soonRow} hide-scrollbar`}>
          {SOON.map((g) => {
            const on = !!join.reminders[g.id];
            return (
              <div className={styles.soonCard} key={g.id}>
                <MealRow
                  name={g.name}
                  description={g.description}
                  image={g.image}
                  trailing={
                    <span className={styles.soonRight}>
                      <Chip type="outline" label={g.when} />
                      <button
                        type="button"
                        className={styles.bell}
                        aria-label={on ? `Turn off reminder for ${g.name}` : `Remind me about ${g.name}`}
                        aria-pressed={on}
                        onClick={() => dispatch({ type: 'updateJoin', join: { reminders: { ...join.reminders, [g.id]: !on } } })}
                      >
                        <Icon name={on ? 'bellOn' : 'bell'} size={16} />
                      </button>
                    </span>
                  }
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.section}>
        <SectionHeader title="Active now" />
        <div className={styles.feedList}>
          <div className={`${styles.tags} hide-scrollbar`} role="group" aria-label="Filter by group">
            {TAGS.map((t) => (
              <button key={t} type="button" className={styles.tag} aria-pressed={tag === t} onClick={() => setTag(t)}>
                <Chip type={tag === t ? 'default' : 'outline'} label={t} />
              </button>
            ))}
          </div>
          <div className={styles.posts}>
            {POSTS.map((p) => (
              <Post
                key={p.name}
                name={p.name}
                time={p.time}
                avatar={p.avatar}
                avatarBackground={p.avatarBackground}
                image={p.image}
                imageAlt={p.alt}
                note={p.note}
                comments={p.comments}
                likes={p.likes}
                contentGap={24}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
