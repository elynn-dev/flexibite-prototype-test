import { useMemo, useState, type ReactNode } from 'react';
import avatar from '../../assets/profile/avatar.png';
import { OverlayHeader } from '../../components/Controls';
import { PanelHeader } from '../../components/PanelHeader';
import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { MealTile } from '../../components/MealCard';
import { Chip } from '../../components/Chip';
import { IconButton } from '../../components/IconButton';
import { Select } from '../../components/Select';
import { Tabs } from '../../components/Tabs';
import { LogTab } from './LogTab';
import { WebMonthCards, type MonthDetail } from './WebMonthCards';
import { MonthTimeline } from './MonthTimeline';
import { NotificationPanel } from '../../overlays/NotificationPanel';
import { SavedTab } from './SavedTab';
import { mealHistory } from '../../data/history';
import { RECIPES } from '../../data/recipes';
import type { DayKey, RecipeId } from '../../data/types';
import { MONTH_LONG, MONTH_SHORT, TODAY, fromKey, monthStart } from '../../lib/dates';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { monthsWithHistory, timesWord, yourMonth } from './yourMonth';
import styles from './Profile.module.css';

const DETAIL_TITLE: Record<MonthDetail, string> = {
  back: 'Coming back',
  collection: 'Month collection',
  comeback: 'Your comeback meal',
  rhythm: 'Your rhythm',
};

/** Figma "Profile – Your month": who you are, then April the way it went — coming back after
 *  breaks, the dishes cooked, the comeback meal and the usual cooking days. */
export function ProfileMonthScreen({ web = false }: { /** The web page: same data and tabs, laid out wide (Figma Profile – Your month (web)). */ web?: boolean }) {
  const state = usePlanner();
  const { profile } = state;
  const dispatch = usePlannerDispatch();
  const go = (screen: 'profileSettings') => dispatch({ type: 'navigate', screen });
  const openRecipe = (recipeId: RecipeId) => dispatch({ type: 'planRecipe', recipeId, from: 'profile' });

  // Phone Summary: the card whose page is open
  const [detail, setDetail] = useState<MonthDetail | null>(null);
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

  // Web: the month in a pill with arrows to the month before and after (Figma date-picker), on all three tabs
  const monthPicker = web && (
    <div className={styles.webMonth}>
      <Select
        className={styles.webMonthSelect}
        fit
        ariaLabel="Month"
        value={month}
        options={months.map((k) => ({ value: k, label: MONTH_SHORT[fromKey(k).getMonth()] }))}
        onChange={setMonth}
      />
      <IconButton icon="chevronLeft16" size={24} label="Month before" disabled={months.indexOf(month) >= months.length - 1} onClick={() => setMonth(months[months.indexOf(month) + 1])} />
      <IconButton icon="chevronRight16" size={24} label="Month after" disabled={months.indexOf(month) <= 0} onClick={() => setMonth(months[months.indexOf(month) - 1])} />
    </div>
  );
  const webLists = web ? { picker: monthPicker, month, monthName: monthLabel(month) } : undefined;

  // Each card of the Summary opens its own page (the part of the month it sums up), with a way back.
  const detailBody = detail && (
          <div className={`${styles.sections} ${styles.monthSections}`}>
        {detail === 'back' && (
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
            <MonthTimeline m={m} />
            <p className={`${styles.caption} label-sm-regular`}>Breaks are part of it. What counts is that you came back.</p>
          </Section>
        )}
        {detail === 'collection' && (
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
        )}
        {detail === 'comeback' && (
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
        )}
        {detail === 'rhythm' && (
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
        )}
          </div>
  );

  if (!web && detail) {
    return (
      <section className={styles.screen} aria-label={DETAIL_TITLE[detail]}>
        <OverlayHeader onBack={() => setDetail(null)} onClose={() => dispatch({ type: 'goHome' })} />
        <div className={styles.page}>{detailBody}</div>
      </section>
    );
  }

  return (
    <section className={`${styles.screen} ${web ? styles.web : ''}`} aria-label="Your month">
      {web ? (
        <PanelHeader onCollapse={() => dispatch({ type: 'goHome' })} />
      ) : (
        <OverlayHeader onClose={() => dispatch({ type: 'goHome' })} />
      )}

      <div className={styles.page}>
        {/* personal details: 48px picture, name (H6) and a summary of the preferences */}
        {web ? (
          /* Web: a 148px picture, the name (H2) with the three preference chips under it, Setting on the right */
          <div className={styles.webPersonal}>
            <img className={styles.webAvatar} src={avatar} alt="" width={148} height={148} />
            <div className={styles.webName}>
              <h1 className="heading-h2">{profile.name}</h1>
              <div className={styles.webChips}>
                <Chip size="lg" type="outline" label={`${profile.householdSize} ${profile.householdSize === 1 ? 'person' : 'people'}`} />
                <Chip size="lg" type="outline" label={profile.diet} />
                <Chip size="lg" type="outline" label={profile.units === 'metric' ? 'Metric' : 'Imperial'} />
              </div>
            </div>
            {/* The web Setting page isn't built yet: the button has no action */}
            <Link variant="default" size="md" className={styles.webSetting}>
              <Icon name="setting" size={20} />
              Setting
            </Link>
          </div>
        ) : (
        <div className={styles.personal}>
          <img className={styles.avatar} src={avatar} alt="" width={48} height={48} />
          <div className={styles.nameContainer}>
            <span className="heading-h6">{profile.name}</span>
            <span className={`${styles.caption} label-sm-regular`}>
              {profile.householdSize} {profile.householdSize === 1 ? 'person' : 'people'} · {profile.diet} ·{' '}
              {profile.units === 'metric' ? 'Metric' : 'Imperial'}
            </span>
          </div>
          <Link variant="outline-all" className={styles.settingLink} onClick={() => go('profileSettings')}>
            Setting
          </Link>
        </div>
        )}

        {/* Figma tabs: Summary, Log, Saved */}
        <Tabs
          type={web ? 'pantry-nav' : 'meal-idea-nav'}
          className={styles.tabs}
          value={state.profileTab}
          onChange={(id) => dispatch({ type: 'openProfileTab', tab: id })}
          items={[
            { id: 'summary', label: 'Summary' },
            { id: 'log', label: 'Log' },
            { id: 'saved', label: 'Saved' },
          ] as const}
        />

        {state.profileTab === 'log' ? (
          <LogTab web={webLists} />
        ) : state.profileTab === 'saved' ? (
          <SavedTab web={webLists} />
        ) : (
          <>
        {/* Figma select (fit): the month, its options the months with meals, newest first */}
        {web ? (
          <div className={styles.webTools}>{monthPicker}</div>
        ) : (
        <Select
          className={styles.monthSelect}
          fit
          ariaLabel="Month"
          value={month}
          options={months.map((k) => ({ value: k, label: monthLabel(k) }))}
          onChange={setMonth}
        />
        )}

        {web && detail && (
          <div className={styles.webDetail}>
            <Link variant="default" size="md" onClick={() => setDetail(null)}>
              Back
            </Link>
            {detailBody}
          </div>
        )}
        {web && !detail && (
          <WebMonthCards
            m={m}
            usual={usual.map((d) => d.name)}
            onLog={() => dispatch({ type: 'openProfileTab', tab: 'log' })}
            onPlanAgain={openRecipe}
            onRecurring={() => dispatch({ type: 'startDraft' })}
            // The web detail pages aren't finished: the arrows have no action for now (setDetail opens them)
            onDetail={() => undefined}
          />
        )}

        {!web && (
          <div className={styles.cardsPhone}>
            <WebMonthCards
              compact
              m={m}
              usual={usual.map((d) => d.name)}
              onLog={() => dispatch({ type: 'openProfileTab', tab: 'log' })}
              onPlanAgain={openRecipe}
              onRecurring={() => dispatch({ type: 'startDraft' })}
              onDetail={setDetail}
            />
          </div>
        )}
        {web && (
          <div className={styles.webNotifications}>
            <NotificationPanel inline />
          </div>
        )}
          </>
        )}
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
