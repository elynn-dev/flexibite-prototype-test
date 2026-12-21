import { useState, type ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import { MealMarker } from '../../components/MealTime';
import { RatingLabel } from '../../components/RatingLabel';
import { Select } from '../../components/Select';
import { RECIPES } from '../../data/recipes';
import type { DayKey, MealTime } from '../../data/types';
import { MONTH_SHORT, TODAY, fromKey, weekdayName } from '../../lib/dates';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import styles from './Profile.module.css';

type Filter = MealTime | 'all';
type Order = 'recent' | 'oldest';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
];
const ORDERS: { value: Order; label: string }[] = [
  { value: 'recent', label: 'Recent' },
  { value: 'oldest', label: 'Oldest' },
];

const dayLabel = (day: DayKey) => {
  const d = fromKey(day);
  return `${day === TODAY ? 'Today' : weekdayName(day).slice(0, 3)}, ${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
};

/** Figma "Profile – Your month", Log tab: every meal cooked, by day, with its note, rating and the group it was shared to. */
export function LogTab({ web }: { /** Web page: the month pill in front of the two selects, and that month's meals only. */ web?: { picker: ReactNode; month: DayKey; monthName: string } }) {
  const { plans, posts } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [filter, setFilter] = useState<Filter>('all');
  const [order, setOrder] = useState<Order>('recent');
  const days = Object.entries(plans)
    .filter(([day]) => day <= TODAY && (!web || day.startsWith(web.month.slice(0, 8))))
    .map(([day, meals]) => ({ day, meals: meals.filter((m) => m.done && (filter === 'all' || m.meal === filter)) }))
    .filter((d) => d.meals.length > 0)
    .sort((a, b) => (order === 'recent' ? b.day.localeCompare(a.day) : a.day.localeCompare(b.day)));

  return (
    <>
      <div className={styles.logTools}>
        {web?.picker}
        <Select fit={!web} size={web && 'lg'} ariaLabel="Meals to show" value={filter} options={FILTERS} onChange={setFilter} />
        <Select fit={!web} size={web && 'lg'} icon="orderDescending" ariaLabel="Order" value={order} options={ORDERS} onChange={setOrder} />
      </div>
      {web && !days.length && <p className={`${styles.savedEmpty} label-sm-regular`}>No meals logged in {web.monthName}.</p>}
      <div className={styles.sections}>
        {days.map(({ day, meals }) => (
          <section key={day} className={styles.logDay}>
            <h3 className={`${styles.logDayLabel} label-xs-regular-upper`}>{dayLabel(day)}</h3>
            {meals.map((m, i) => {
              const sub = m.note ? `\u201c${m.note}\u201d` : m.feeling ? '' : 'Not rated';
              // Only a meal that really went to the group shows it: the label opens that post.
              const post = m.shared ? posts.find((p) => p.day === day && p.meal === m.meal && p.recipeId === m.recipeId) : undefined;
              const open = () => dispatch({ type: 'openRecipe', recipeId: m.recipeId, returnTo: 'profile', tab: 'log' });
              return (
                <div
                  key={`${m.meal}${m.recipeId}${i}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open the log of ${RECIPES[m.recipeId].name}`}
                  className={styles.logCard}
                  onClick={open}
                  onKeyDown={(e) => {
                    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      open();
                    }
                  }}
                >
                  <img className={styles.logImage} src={m.photo ?? RECIPES[m.recipeId].thumb} alt="" />
                  <span className={styles.logContent}>
                    <span className={styles.logHeader}>
                      <span className={styles.logTitle}>
                        <MealMarker meal={m.meal} size={web ? 'xs' : 'md'} />
                        {RECIPES[m.recipeId].name}
                      </span>
                      {sub && <span className={styles.logNote}>{sub}</span>}
                    </span>
                    <span className={styles.logLabels}>
                      {m.feeling && <RatingLabel feeling={m.feeling} text face20={!!web} />}
                      {post && (
                        <button
                          type="button"
                          className={styles.logGroup}
                          onClick={(e) => {
                            e.stopPropagation();
                            dispatch({ type: 'showPost', id: post.id });
                          }}
                        >
                          <Icon name="audience" size={16} />
                          Back to home cooking
                        </button>
                      )}
                    </span>
                  </span>
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </>
  );
}
