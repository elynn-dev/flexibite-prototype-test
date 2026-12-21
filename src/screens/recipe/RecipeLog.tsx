import { useState } from 'react';
import groupImage from '../../assets/images/group-home-cooking.jpg';
import { MealMarker } from '../../components/MealTime';
import { RatingLabel } from '../../components/RatingLabel';
import { Select } from '../../components/Select';
import { ratingOf } from '../../data/ratings';
import { RECIPES } from '../../data/recipes';
import type { DayKey, Feeling, RecipeId } from '../../data/types';
import { cookedLog } from '../../data/history';
import { MONTH_SHORT, fromKey } from '../../lib/dates';
import type { PlannerState } from '../../state/plannerReducer';
import styles from './RecipeLog.module.css';

type Order = 'recent' | 'oldest';
const ORDERS: { value: Order; label: string }[] = [
  { value: 'recent', label: 'Recent' },
  { value: 'oldest', label: 'Oldest' },
];

const dateLabel = (day: DayKey) => {
  const d = fromKey(day);
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
};

/** The rating given most often (the latest one on a tie). */
function usual(log: { feeling?: Feeling; day: DayKey }[]): Feeling | undefined {
  const counts = new Map<Feeling, number>();
  for (const m of [...log].sort((a, b) => b.day.localeCompare(a.day))) if (m.feeling) counts.set(m.feeling, (counts.get(m.feeling) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
}

/** Recipe page, Log tab (Figma 17210:39063): how often it was cooked, how it usually went, and each time. */
export function RecipeLog({ plans, recipeId }: { plans: PlannerState['plans']; recipeId: RecipeId }) {
  const [order, setOrder] = useState<Order>('recent');
  const log = cookedLog(plans, recipeId).sort((a, b) => (order === 'recent' ? b.day.localeCompare(a.day) : a.day.localeCompare(b.day)));
  if (!log.length) return <p className={`${styles.empty} label-sm-regular`}>Meals you cook from this recipe will show up here.</p>;
  const feeling = usual(log);

  return (
    <div className={styles.log}>
      <div className={styles.summary}>
        <div className={styles.stat}>
          <span className={`${styles.statLabel} label-xs-regular-upper`}>Cooked</span>
          <span className={styles.statValue}>
            <em>{log.length}</em> {log.length === 1 ? 'Time' : 'Times'}
          </span>
        </div>
        <div className={styles.stat}>
          <span className={`${styles.statLabel} label-xs-regular-upper`}>Usually</span>
          <span className={styles.statValue}>
            {feeling ? (
              <>
                <RatingLabel feeling={feeling} face20 />
                {ratingOf(feeling).label}
              </>
            ) : (
              'Not rated'
            )}
          </span>
        </div>
      </div>

      <div>
        <Select fit ariaLabel="Order" value={order} options={ORDERS} onChange={setOrder} />
      </div>

      <div className={styles.lists}>
        {log.map((m) => (
          <div key={`${m.day}|${m.meal}`} className={styles.entry}>
            <div className={styles.card}>
              <img className={styles.image} src={m.photo ?? RECIPES[recipeId].thumb} alt="" />
              <div className={styles.content}>
                <div className={styles.header}>
                  <span className={styles.title}>
                    <MealMarker meal={m.meal} size="md" />
                    {dateLabel(m.day)}
                  </span>
                  {m.note && <span className={`${styles.note} label-xs-regular`}>{`\u201c${m.note}\u201d`}</span>}
                </div>
                <div className={styles.rating}>
                  {m.feeling ? <RatingLabel feeling={m.feeling} text /> : <span className={`${styles.note} label-xs-regular`}>Not rated</span>}
                </div>
              </div>
            </div>
            {m.shared && (
              <div className={styles.shared}>
                <p className="label-xs-regular">↪ Shared to group</p>
                <div className={styles.group}>
                  <img src={groupImage} alt="" />
                  <span>Back to home cooking</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
