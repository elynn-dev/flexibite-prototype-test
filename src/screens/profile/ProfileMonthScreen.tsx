import { useMemo, useState, type ReactNode } from 'react';
import avatar from '../../assets/profile/avatar.png';
import cameBack from '../../assets/profile/came-back.svg';
import cookedFirst from '../../assets/profile/cooked-on.svg';
import cooked from '../../assets/profile/cooked.svg';
import { Chip } from '../../components/Chip';
import { OverlayHeader } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { MealTile } from '../../components/MealCard';
import { Select } from '../../components/Select';
import { mealHistory } from '../../data/history';
import { RECIPES } from '../../data/recipes';
import type { DayKey, RecipeId } from '../../data/types';
import { MONTH_LONG, TODAY, fromKey, monthStart } from '../../lib/dates';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { monthsWithHistory, timesWord, yourMonth } from './yourMonth';
import styles from './Profile.module.css';

/** Figma "Profile – Your month": who you are, then April the way it went — coming back after
 *  breaks, the dishes cooked, the comeback meal and the usual cooking days. */
export function ProfileMonthScreen() {
  const state = usePlanner();
  const { profile } = state;
  const dispatch = usePlannerDispatch();
  const go = (screen: 'profileSettings') => dispatch({ type: 'navigate', screen });
  const openRecipe = (recipeId: RecipeId) => dispatch({ type: 'openRecipe', recipeId, returnTo: 'profile' });

  const history = useMemo(() => mealHistory(state), [state]);
  const months = useMemo(() => monthsWithHistory(history), [history]);
  // Opens on last month (a whole month to look back on); the current month fills in as you cook.
  const [month, setMonth] = useState<DayKey>(() => (months.includes(monthStart(TODAY, -1)) ? monthStart(TODAY, -1) : months[0]));
  const planned = useMemo(
    () => Object.entries(state.plans).flatMap(([day, meals]) => meals.map((p) => ({ day, done: !!p.done }))),
    [state.plans],
  );
  const m = useMemo(() => yourMonth(history, month, planned), [history, month, planned]);
  const thisYear = fromKey(TODAY).getFullYear();
  const monthLabel = (key: DayKey) => {
    const d = fromKey(key);
    return d.getFullYear() === thisYear ? MONTH_LONG[d.getMonth()] : `${MONTH_LONG[d.getMonth()]} ${d.getFullYear()}`;
  };
  const usual = m.rhythm.filter((d) => d.usual).sort((a, b) => b.weeks - a.weeks);
  const tl = m.timeline;

  return (
    <section className={styles.screen} aria-label="Your month">
      <OverlayHeader onClose={() => dispatch({ type: 'goHome' })} />

      <div className={styles.page}>
        {/* personal details: 48px picture, name (H6) and a summary of the preferences */}
        <div className={styles.personal}>
          <img className={styles.avatar} src={avatar} alt="" width={48} height={48} />
          <div className={styles.nameContainer}>
            <span className="heading-h6">{profile.name}</span>
            <span className={`${styles.caption} label-sm-regular`}>
              {profile.householdSize} {profile.householdSize === 1 ? 'person' : 'people'} · {profile.diet} ·{' '}
              {profile.units === 'metric' ? 'Metric' : 'Imperial'}
            </span>
          </div>
          <button type="button" className={styles.chipButton} onClick={() => go('profileSettings')}>
            <Chip type="outline" label="Setting" />
          </button>
        </div>

        {/* Figma select (fit): the month, its options the months with meals, newest first */}
        <Select
          className={styles.monthSelect}
          fit
          ariaLabel="Month"
          value={month}
          options={months.map((k) => ({ value: k, label: monthLabel(k) }))}
          onChange={setMonth}
        />

        <div className={styles.sections}>
          <Section
            eyebrow="Coming back"
            statement={
              m.comebacks ? (
                <>
                  You picked things back up
                  <br />
                  <em>{timesWord(m.comebacks)}</em> this month.
                </>
              ) : m.meals ? (
                <>
                  No breaks to come back from
                  <br />
                  this month.
                </>
              ) : (
                <>
                  Nothing cooked yet
                  <br />
                  this month.
                </>
              )
            }
          >
            <div
              className={styles.timeline}
              aria-label={
                m.meals
                  ? `Cooked on ${tl.cooked.map((c) => c.label).join(', ')}.` +
                    (m.comebacks
                      ? ` Came back on ${tl.cooked
                          .filter((c) => c.back)
                          .map((c) => c.label)
                          .join(' and ')}.`
                      : '')
                  : 'Nothing cooked yet.'
              }
            >
              {tl.lines.map((l, i) => (
                <span
                  key={i}
                  className={`${styles.line} ${l.cooking ? styles.cookingLine : styles.breakLine}`}
                  style={{
                    left: tl.x(l.from),
                    width: tl.x(l.to) - tl.x(l.from),
                  }}
                />
              ))}
              {tl.cooked
                .filter((c) => c.back)
                .map((c) => (
                  <img key={`r${c.day}`} src={cameBack} alt="" className={styles.ring} style={{ left: tl.x(c.day) - 7.5 }} />
                ))}
              {tl.cooked.map((c) => (
                <img
                  key={c.day}
                  src={c.back ? cookedFirst : cooked}
                  alt=""
                  className={styles.dot}
                  style={{ left: tl.x(c.day) - 3.5 }}
                />
              ))}
              <span className={`${styles.tick} label-xs-regular`} style={{ left: 0 }}>
                {tl.start}
              </span>
              <span className={`${styles.tick} label-xs-regular`} style={{ right: 345 - tl.endX }}>
                {tl.end}
              </span>
              {tl.cooked
                .filter((c) => c.back)
                .map((c) => (
                  <span
                    key={`l${c.day}`}
                    className={`${styles.tick} ${styles.back} ${tl.x(c.day) < 40 ? '' : styles.centred} label-xs-regular`}
                    style={{
                      left: tl.x(c.day) < 40 ? tl.x(c.day) + 4.5 : tl.x(c.day),
                    }}
                  >
                    {c.label}
                  </span>
                ))}
            </div>
            <p className={`${styles.caption} label-sm-regular`}>Breaks are part of it. What counts is that you came back.</p>
          </Section>

          <Section
            eyebrow={`${m.name} collection`}
            statement={
              <>
                <span className={styles.accent}>{m.meals}</span> {m.meals === 1 ? 'meal' : 'meals'},{' '}
                <span className={styles.accent}>{m.dishes}</span> different {m.dishes === 1 ? 'dish' : 'dishes'}.
              </>
            }
          >
            {m.collection.length > 0 && (
              <div className={styles.gallery}>
                {m.collection.map((c) => (
                  <div className={styles.piece} key={c.recipeId}>
                    <MealTile
                      layout="square"
                      noCaption
                      label={c.name}
                      image={RECIPES[c.recipeId].thumb}
                      className={styles.tile}
                      badgeRight
                      badge={c.times > 1 ? <span className={styles.times}>{c.times}</span> : undefined}
                      onClick={() => openRecipe(c.recipeId)}
                    />
                    <span className={`${styles.pieceName} label-sm-regular`}>{c.name}</span>
                    <span className={`${styles.caption} label-xs-regular`}>{c.date}</span>
                  </div>
                ))}
              </div>
            )}
          </Section>

          <Section
            eyebrow="Your comeback meal"
            statement={
              m.comeback ? (
                <>
                  Helped you get back
                  <br />
                  on track <em>{timesWord(m.comeback.times)}.</em>
                </>
              ) : (
                // No data: no comeback this month
                <>
                  No comeback meal
                  <br />
                  this month.
                </>
              )
            }
          >
            {m.comeback ? (
              <div className={styles.feature}>
                <MealTile
                  layout="square"
                  noCaption
                  label={m.comeback.name}
                  image={RECIPES[m.comeback.recipeId].thumb}
                  className={styles.tile}
                  badgeRight
                  badge={<Icon name="arrowUpCircle20" size={20} />}
                  onClick={() => openRecipe(m.comeback!.recipeId)}
                />
                <div className={styles.placard}>
                  <div className={styles.placardText}>
                    <span className="label-lg-regular">{m.comeback.name}</span>
                    <span className={`${styles.info} label-xs-regular`}>Last time · {m.comeback.last}</span>
                  </div>
                  <Link variant="default" className={styles.cta} onClick={() => openRecipe(m.comeback!.recipeId)}>
                    Plan it again
                  </Link>
                </div>
              </div>
            ) : (
              // Zero state, like Your rhythm's: an empty slot where the meal goes, no name, the link off
              <div className={styles.feature}>
                <span className={styles.emptyTile} aria-hidden="true" />
                <div className={styles.placard}>
                  <div className={styles.placardText}>
                    <span className={`${styles.caption} label-lg-regular`}>No data</span>
                  </div>
                  <Link variant="default" className={styles.cta} disabled>
                    Plan it again
                  </Link>
                </div>
              </div>
            )}
          </Section>

          <Section
            eyebrow="Your rhythm"
            statement={
              m.rhythmReady ? (
                <>
                  You usually cook on{' '}
                  {usual.map((d, i) => (
                    <span key={d.name}>
                      {i > 0 && (i === usual.length - 1 ? ' and ' : ', ')}
                      <em>{d.name}s</em>
                    </span>
                  ))}
                  <em>.</em>
                </>
              ) : (
                // Empty state: not enough weeks yet, so no days, and nothing to make a recurring plan from
                <>
                  Your usual days show
                  <br />
                  after <em>4 weeks</em> of cooking.
                </>
              )
            }
          >
            <div className={styles.rhythm}>
              <div className={styles.rhythmTop}>
                <div className={styles.week}>
                  {m.rhythm.map((d) => (
                    <div className={styles.day} key={d.name}>
                      <span className={`${styles.caption} label-xs-regular`}>{d.letter}</span>
                      <span className={`${styles.slot} ${m.rhythmReady && d.usual ? styles.usual : ''} label-xs-regular`}>
                        {m.rhythmReady && d.usual ? `${d.weeks}/${m.cookedWeeks}` : ''}
                      </span>
                    </div>
                  ))}
                </div>
                <p className={`${styles.caption} label-sm-regular`}>
                  Based on the weeks you cooked in the last 8. Weeks off don't count against it.
                </p>
              </div>
              <div className={styles.suggestion}>
                <span className="label-md-regular">Make a recurring plan</span>
                <Link
                  variant="default"
                  className={styles.cta}
                  disabled={!m.rhythmReady}
                  onClick={() => {
                    dispatch({ type: 'startDraft' });
                  }}
                >
                  Go to choose a meal
                </Link>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </section>
  );
}

/** One part of the month: eyebrow (Label/Xs | Uppercase, orange), statement (H6), then its box. */
function Section({ eyebrow, statement, children }: { eyebrow: string; statement: ReactNode; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionText}>
        <span className={`${styles.eyebrow} label-xs-regular-upper`}>{eyebrow}</span>
        <h2 className={`${styles.statement} heading-h6`}>{statement}</h2>
      </div>
      <div className={styles.box}>{children}</div>
    </section>
  );
}
