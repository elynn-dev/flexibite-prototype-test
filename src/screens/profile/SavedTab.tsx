import { useState, type ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import { Select } from '../../components/Select';
import { iconUrl } from '../../assets/icons/stroke';
import heartInfo from '../../assets/icons/heart-info.svg';
import heartSaved from '../../assets/icons/heart-saved.svg';
import type { DayKey } from '../../data/types';
import { MONTH_SHORT, TODAY, fromKey, toKey, weekdayName } from '../../lib/dates';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { feedPosts } from '../join/feedPosts';
import styles from './Profile.module.css';

type Order = 'recent' | 'oldest';

const FILTERS = [{ value: 'all', label: 'All' }] as const;
const ORDERS: { value: Order; label: string }[] = [
  { value: 'recent', label: 'Recent' },
  { value: 'oldest', label: 'Oldest' },
];

const dayLabel = (day: DayKey) => {
  const d = fromKey(day);
  return `${day === TODAY ? 'Today' : weekdayName(day).slice(0, 3)}, ${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
};

/** Figma "Profile – saved": the group posts the user bookmarked, by the day they were saved. */
export function SavedTab({ web }: { web?: { picker: ReactNode; month: DayKey; monthName: string } }) {
  const state = usePlanner();
  const dispatch = usePlannerDispatch();
  const [order, setOrder] = useState<Order>('recent');
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const posts = feedPosts(state);
  const items = state.saved
    .map((s) => ({ ...s, post: posts.find((p) => p.id === s.id), day: toKey(new Date(s.at)) }))
    .filter((s): s is typeof s & { post: NonNullable<typeof s.post> } => !!s.post)
    .filter((s) => !web || s.day.startsWith(web.month.slice(0, 8)))
    .sort((a, b) => (order === 'recent' ? b.at - a.at : a.at - b.at));
  const days = [...new Set(items.map((i) => i.day))];

  return (
    <>
      <div className={styles.logTools}>
        {web?.picker}
        <Select fit={!web} size={web && 'lg'} ariaLabel="Posts to show" value="all" options={[...FILTERS]} onChange={() => {}} />
        <Select fit={!web} size={web && 'lg'} icon="orderDescending" ariaLabel="Order" value={order} options={ORDERS} onChange={setOrder} />
      </div>
      {items.length === 0 ? (
        <p className={`${styles.savedEmpty} label-sm-regular`}>{web && state.saved.length ? `Nothing saved in ${web.monthName}.` : 'Nothing saved yet. Tap the bookmark on a post in Join in to keep it here.'}</p>
      ) : (
        <div className={`${styles.sections} ${styles.savedDays}`}>
          {days.map((day) => (
            <section key={day} className={styles.logDay}>
              <h3 className={`${styles.logDayLabel} label-xs-regular-upper`}>{dayLabel(day)}</h3>
              {items
                .filter((i) => i.day === day)
                .map(({ id, post }) => (
                  <div key={id} className={`${styles.logCard} ${styles.savedCard}`}>
                    <img className={styles.logImage} src={post.image} alt={post.imageAlt} />
                    <span className={styles.logContent}>
                      <span className={styles.logHeader}>
                        <span className={styles.savedUser}>
                          <span className={styles.savedAvatar} style={{ background: post.avatarBackground }}>
                            {post.avatar && <img src={post.avatar} alt="" />}
                          </span>
                          {post.name}
                        </span>
                        <span className={styles.logNote}>{'\u201c'}{post.note}{'\u201d'}</span>
                      </span>
                      <span className={styles.logLabels}>
                        <span className={styles.savedLikes}>
                          <img src={web ? heartSaved : iconUrl(heartInfo, 16)} alt="" width={web ? 20 : 16} height={web ? 20 : 16} />
                          {post.likes ?? 0}
                        </span>
                      </span>
                    </span>
                    <button
                      type="button"
                      className={styles.savedMenu}
                      aria-label={`More options for ${post.name}'s post`}
                      aria-expanded={menuFor === id}
                      onClick={() => setMenuFor(menuFor === id ? null : id)}
                    >
                      <Icon name="moreMenu" size={17} />
                    </button>
                    {menuFor === id && (
                      <button
                        type="button"
                        className={styles.savedRemove}
                        onClick={() => {
                          setMenuFor(null);
                          dispatch({ type: 'toggleSavedPost', id });
                        }}
                      >
                        Remove from saved
                      </button>
                    )}
                  </div>
                ))}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
