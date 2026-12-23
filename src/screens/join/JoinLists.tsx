import { useState } from 'react';
import { Chip } from '../../components/Chip';
import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { MealRow } from '../../components/MealRow';
import { Post } from '../../components/Post';
import { SectionHeader } from '../../components/SectionHeader';
import { UserListItem } from '../../components/UserListItem';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { PEOPLE, POSTS, SOON, TAGS } from './joinData';
import { ago, generalPosts, joinPostId } from './feedPosts';
import styles from './Join.module.css';

/**
 * Figma join-in-list-container: "Starting soon" groups, then the "Active now" feed, 69px apart.
 * Shared by the phone Join in tab and the web join-in panel.
 */
export function JoinLists({ className, phone }: {
  className?: string;
  /** Phone Join-in feed: smaller section titles, no "See more", and "People who cook like you". */
  phone?: boolean;
}) {
  const state = usePlanner();
  const { join, saved } = state;
  const dispatch = usePlannerDispatch();
  const [tag, setTag] = useState(TAGS[0]);

  return (
    <div className={[styles.lists, phone && styles.listsPhone, className].filter(Boolean).join(' ')}>
      <div className={phone ? styles.soonSection : styles.section}>
        <SectionHeader
          title="Starting soon"
          className={phone ? styles.quietHeader : undefined}
          trailing={phone ? undefined : <Link variant="outline-all">See more</Link>}
        />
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

      {phone && (
        <div className={styles.peopleSection}>
          <SectionHeader title="People who cook like you" className={styles.quietHeader} />
          <div className={`${styles.peopleRow} hide-scrollbar`}>
            {PEOPLE.map((p) => (
              <UserListItem key={p.name} {...p} />
            ))}
          </div>
        </div>
      )}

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
            {generalPosts(state).map((p) => (
              <Post
                key={p.id}
                name={p.name}
                time={ago(p.at ?? 0)}
                avatar={p.avatar}
                avatarBackground={p.avatarBackground}
                image={p.image}
                imageAlt={p.imageAlt}
                note={p.note}
                comments={p.comments}
                contentGap={24}
                saved={saved.some((s) => s.id === p.id)}
                onSave={() => dispatch({ type: 'toggleSavedPost', id: p.id })}
              />
            ))}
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
                saved={saved.some((s) => s.id === joinPostId(p.name))}
                onSave={() => dispatch({ type: 'toggleSavedPost', id: joinPostId(p.name) })}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
