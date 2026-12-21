import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from '../components/Link';
import { CheckRound } from '../components/CheckRound';
import { CroppedImage } from '../components/CroppedImage';
import { Icon } from '../components/Icon';
import { ListItem } from '../components/ListItem';
import { SectionHeader } from '../components/SectionHeader';
import { Select } from '../components/Select';
import { Tabs } from '../components/Tabs';
import { RECIPES } from '../data/recipes';
import { TODAY } from '../lib/dates';
import { feedPosts, plainNote } from '../screens/join/feedPosts';
import { SOON } from '../screens/join/joinData';
import { WEEK_RANGE, cookedDays } from '../screens/join/groupWeek';
import { WeekDayChips } from '../screens/join/WeekDayChips';
import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import styles from './NotificationPanel.module.css';

/** Notification (Figma 17269:79681): the group's mission for today and new posts. Complete = every meal today is cooked. */
export function NotificationPanel({ onClose, inline = false }: { onClose?: () => void; /** The lists alone, laid out in a page (the web profile's Summary). */ inline?: boolean }) {
  const state = usePlanner();
  const dispatch = usePlannerDispatch();
  // The close sits exactly where the bell is: the bell hides while this is open
  const backdrop = useRef<HTMLDivElement>(null);
  const [closePos, setClosePos] = useState<{ top: number; left: number } | null>(null);
  useLayoutEffect(() => {
    const bell = document.querySelector('button[aria-label="Notifications"]')?.getBoundingClientRect();
    const box = backdrop.current?.getBoundingClientRect();
    if (bell && box) setClosePos({ top: bell.top - box.top + (bell.height - 24) / 2, left: bell.left - box.left + (bell.width - 24) / 2 });
  }, []);
  const meals = state.plans[TODAY] ?? [];
  const complete = meals.length > 0 && meals.every((m) => m.done);
  const [top, setTop] = useState<'joining' | 'upcoming'>('joining');
  const [bottom, setBottom] = useState<'posts' | 'messages'>('posts');
  const [group, setGroup] = useState('all');
  // New posts: what the group shared (not the user's own) that hasn't been read; the check on a post, or Read all, takes it off.
  const mine = state.posts.map((p) => p.id);
  const posts = feedPosts(state).filter((p) => !mine.includes(p.id) && !state.postsRead.includes(p.id));
  // Upcoming: the groups starting soon that the user set a reminder for on Join in.
  const upcoming = SOON.filter((g) => state.join.reminders[g.id]);
  const past = cookedDays(state).filter((d) => d !== TODAY);

  const sections = (
    <>
      <div className={styles.section1}>
        <Tabs
          type="meal-idea-nav"
          className={styles.tabs}
          value={top}
          onChange={setTop}
          items={[
            { id: 'joining', label: 'Joining' },
            { id: 'upcoming', label: 'Upcoming' },
          ]}
        />
        {top === 'joining' ? (
          <>
            <div className={styles.heading}>
              <span className={styles.mission}>Back to home cooking</span>
              <span className={styles.range}>{WEEK_RANGE}</span>
            </div>
            {complete ? (
              <div className={styles.done}>
                <CheckRound size={29} />
                <p className={styles.doneTitle}>Your mission updated!</p>
                <Link
                  variant="default"
                  size="sm"
                  className={styles.groupLink}
                  onClick={() => {
                    onClose?.();
                    dispatch({ type: 'navigate', screen: 'join' });
                  }}
                >
                  Go to your group
                </Link>
              </div>
            ) : (
              <div className={styles.lists}>
                <WeekDayChips className={styles.chips} size={inline ? 'lg' : 'sm'} pastDays={past} cookedToday={meals.some((m) => m.done)} />
                <div className={styles.checkList}>
                  {meals.map((p) => (
                    <div key={`${p.meal}|${p.recipeId}`} className={styles.mealRow}>
                      <span className={styles.mealImage}>
                        <CroppedImage src={RECIPES[p.recipeId].thumb} />
                      </span>
                      <span className={styles.mealName}>{RECIPES[p.recipeId].name}</span>
                      <CheckRound checked={!!p.done} size={16} />
                    </div>
                  ))}
                  {!meals.length && <p className={styles.empty}>You have nothing planned for today.</p>}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className={styles.posts}>
            {upcoming.map((g) => (
              <ListItem
                key={g.id}
                image={g.image}
                label={
                  <span className={styles.itemText}>
                    <span className={styles.itemTitle}>{g.name}</span>
                    <span className={styles.postNote}>{g.when}</span>
                  </span>
                }
              />
            ))}
            {!upcoming.length && <p className={styles.empty}>Groups you set a reminder for on Join in show up here.</p>}
          </div>
        )}
      </div>

      <div className={styles.section2}>
        <Tabs
          type="meal-idea-nav"
          className={styles.tabs}
          value={bottom}
          onChange={setBottom}
          items={[
            { id: 'posts', label: `New post (${posts.length})` },
            { id: 'messages', label: 'Message (0)' },
          ]}
        />
        {bottom === 'posts' && (
          <div className={styles.tool}>
            <Select
              size={inline ? 'lg' : 'md'}
              ariaLabel="Group"
              value={group}
              onChange={setGroup}
              options={[
                { value: 'all', label: 'All' },
                { value: 'joined', label: 'Joined' },
              ]}
            />
            <button
              type="button"
              className={styles.readAll}
              disabled={!posts.length}
              onClick={() => dispatch({ type: 'markPostsRead', ids: posts.map((p) => p.id) })}
            >
              <CheckRound type="read" checked={false} size={inline ? 20 : 14} />
              Read all
            </button>
          </div>
        )}
        {bottom === 'posts' ? (
          <div className={styles.posts}>
            {!posts.length && <p className={styles.empty}>No new posts.</p>}
            {posts.map((p) => (
              <div
                key={p.id}
                className={styles.postLink}
                role="link"
                tabIndex={0}
                aria-label={`Open ${p.name}'s post`}
                onClick={() => {
                    onClose?.();
                    dispatch({ type: 'showPost', id: p.id });
                  }}
                onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && (onClose?.(), dispatch({ type: 'showPost', id: p.id }))}
              >
                <ListItem
                  image={p.image}
                  label={
                    <span className={styles.itemText}>
                      <span className={styles.itemTitle}>{p.name}</span>
                      <span className={styles.postNote}>“{plainNote(p.note)}”</span>
                    </span>
                  }
                  iconButton={
                    <button
                      type="button"
                      className={styles.read}
                      aria-label={`Mark ${p.name}'s post read`}
                      onClick={(e) => {
                        e.stopPropagation();
                        dispatch({ type: 'markPostsRead', ids: [p.id] });
                      }}
                    >
                      <CheckRound type="read" checked={false} size={16} />
                    </button>
                  }
                />
              </div>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>No messages.</p>
        )}
      </div>
    </>
  );

  // On the web profile the same lists sit in the page, side by side, without the popup around them.
  if (inline) return <div className={styles.inline}>{sections}</div>;

  return (
    <div ref={backdrop} className={styles.backdrop} onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={styles.panel} role="dialog" aria-label="Notification">
        <SectionHeader size="sm" title="Notification" className={styles.header} />

        {sections}
      </div>
      {closePos && onClose && (
        <button type="button" className={styles.close} style={closePos} aria-label="Close" onClick={onClose}>
          <Icon name="close" size={24} />
        </button>
      )}
    </div>
  );
}
