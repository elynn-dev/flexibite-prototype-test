import type { ReactNode } from 'react';
import avatar from '../../assets/profile/avatar.png';
import break1 from '../../assets/profile/break.svg';
import break2 from '../../assets/profile/break1.svg';
import cameBack from '../../assets/profile/came-back.svg';
import cookedFirst from '../../assets/profile/cooked-on.svg';
import cooked from '../../assets/profile/cooked.svg';
import cooking1 from '../../assets/profile/cooking.svg';
import cooking2 from '../../assets/profile/cooking1.svg';
import { Chip } from '../../components/Chip';
import { OverlayHeader } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { MealTile } from '../../components/MealCard';
import { RECIPES } from '../../data/recipes';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { COLLECTION, COMEBACK, RHYTHM, TIMELINE } from './yourMonth';
import styles from './Profile.module.css';

/** Figma "Profile – Your month": who you are, then April the way it went — coming back after
 *  breaks, the dishes cooked, the comeback meal and the usual cooking days. */
export function ProfileMonthScreen() {
  const { profile } = usePlanner();
  const dispatch = usePlannerDispatch();
  const go = (screen: 'profileSettings') => dispatch({ type: 'navigate', screen });
  const openRecipe = (recipeId: (typeof COLLECTION)[number]['recipeId']) =>
    dispatch({ type: 'openRecipe', recipeId, returnTo: 'profile' });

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

        {/* your-month → section-heading: month (Heading/H3) and "See past" */}
        <div className={styles.monthHeading}>
          <span className={styles.month}>
            <span>Apr</span>
            <Icon name="chevronDownSm" size={16} />
          </span>
          <button type="button" className={styles.chipButton}>
            <Chip type="outline" label="See past" />
          </button>
        </div>

        <div className={styles.sections}>
          <Section eyebrow="Coming back" statement={<>You picked things back up<br /><em>twice</em> this month.</>}>
            <div className={styles.timeline} aria-label="Cooked on Apr 2, 5, 9, 12, 16, 26 and 30. Came back on Apr 2 and Apr 26.">
              <img src={break1} alt="" className={styles.line} style={{ left: 8, width: 11 }} />
              <img src={cooking1} alt="" className={styles.line} style={{ left: 19, width: 159 }} />
              <img src={break2} alt="" className={styles.line} style={{ left: 178, width: 114 }} />
              <img src={cooking2} alt="" className={styles.line} style={{ left: 265, width: 33 }} />
              {TIMELINE.cameBack.map((c) => (
                <img key={c.label} src={cameBack} alt="" className={styles.ring} style={{ left: c.x }} />
              ))}
              {TIMELINE.cooked.map((c) => (
                <img key={c.x} src={c.first ? cookedFirst : cooked} alt="" className={styles.dot} style={{ left: c.x }} />
              ))}
              <span className={`${styles.tick} label-xs-regular`} style={{ left: 0 }}>{TIMELINE.start}</span>
              <span className={`${styles.tick} label-xs-regular`} style={{ left: 268 }}>{TIMELINE.end}</span>
              {TIMELINE.cameBack.map((c) => (
                <span key={c.label} className={`${styles.tick} ${styles.back} label-xs-regular`} style={{ left: c.labelX }}>
                  {c.label}
                </span>
              ))}
            </div>
            <p className={`${styles.caption} label-sm-regular`}>Breaks are part of it. What counts is that you came back.</p>
          </Section>

          <Section
            eyebrow="April collection"
            statement={<><span className={styles.accent}>8</span> meals, <span className={styles.accent}>7</span> different dishes.</>}
          >
            <div className={styles.gallery}>
              {COLLECTION.map((c) => (
                <div className={styles.piece} key={c.recipeId}>
                  <MealTile
                    layout="square"
                    label={c.name}
                    image={RECIPES[c.recipeId].thumb}
                    className={styles.tile}
                    badgeRight
                    badge={c.times ? <span className={styles.times}>{c.times}</span> : undefined}
                    onClick={() => openRecipe(c.recipeId)}
                  />
                  <span className={`${styles.pieceName} label-sm-regular`}>{c.name}</span>
                  <span className={`${styles.caption} label-xs-regular`}>{c.date}</span>
                </div>
              ))}
            </div>
          </Section>

          <Section eyebrow="Your comeback meal" statement={<>Helped you get back<br />on track <em>twice.</em></>}>
            <div className={styles.feature}>
              <MealTile
                layout="square"
                label={COMEBACK.name}
                image={RECIPES[COMEBACK.recipeId].thumb}
                className={styles.tile}
                badgeRight
                badge={<Icon name="arrowUpCircle20" size={20} />}
                onClick={() => openRecipe(COMEBACK.recipeId)}
              />
              <div className={styles.placard}>
                <div className={styles.placardText}>
                  <span className="label-lg-regular">{COMEBACK.name}</span>
                  <span className={`${styles.info} label-xs-regular`}>Last time · {COMEBACK.last}</span>
                </div>
                <Link variant="default" className={styles.cta} onClick={() => openRecipe(COMEBACK.recipeId)}>
                  Plan it again
                </Link>
              </div>
            </div>
          </Section>

          <Section
            eyebrow="Your rhythm"
            statement={<>You usually cook on <em>Thursdays</em> and <em>Sundays.</em></>}
          >
            <div className={styles.rhythm}>
              <div className={styles.rhythmTop}>
                <div className={styles.week}>
                  {RHYTHM.map((d, i) => (
                    <div className={styles.day} key={i}>
                      <span className={`${styles.caption} label-xs-regular`}>{d.day}</span>
                      <span className={`${styles.slot} ${d.usual ? styles.usual : ''} label-xs-regular`}>{d.usual}</span>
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
