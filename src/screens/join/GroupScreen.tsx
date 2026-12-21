import { useEffect, useRef, useState, type UIEvent } from 'react';
import { SnackBar } from '../../components/Controls';
import { DataDisplay, GoalDots } from '../../components/DataDisplay';
import { MainTabBar } from '../../components/TabBar';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import homeCooking from '../../assets/images/group-home-cooking.jpg';
import avatar from '../../assets/images/posts/avatar-peachy.png';
import { CheckIn } from './CheckIn';
import { GroupDetails } from './GroupDetails';
import { GroupFeed } from './GroupFeed';
import { JoinTabs } from './JoinTabs';
import { TODAY } from '../../lib/dates';
import { GOAL, GROUP_RANGE, cookedDays } from './groupWeek';
import styles from './Join.module.css';

const OPEN_HEIGHT = 609;
const SHRINK_HEIGHT = 132;
/** The tool bar held under the small block: 36px, the 32px buttons, 36px. */
const TOOLS_HEIGHT = 104;

/** A group the user has joined (Figma Join in group): progress, check-in and the group feed. */
export function GroupScreen() {
  const state = usePlanner();
  const { justShared } = state;
  const dispatch = usePlannerDispatch();
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [snack, setSnack] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const cooked = cookedDays(state);
  const days = cooked.length;
  const undoCheckIn = useRef<() => void>(() => {});

  // join-in-info state=open (609px container) shrinks to the Log a meal-2-4 header (132px) as the feed scrolls up
  const [scrollTop, setScrollTop] = useState(0);
  const shrunk = scrollTop >= OPEN_HEIGHT - SHRINK_HEIGHT;
  // Once small, the block slides away while the feed scrolls down, so a whole post fits; scrolling up brings it back.
  const [hidden, setHidden] = useState(false);
  const lastTop = useRef(0);
  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const top = e.currentTarget.scrollTop;
    setScrollTop(top);
    const moved = top - lastTop.current;
    // Not before the feed reaches the top of the screen: hiding earlier would leave an empty space there.
    if (top < OPEN_HEIGHT) setHidden(false);
    else if (Math.abs(moved) > 4) setHidden(moved > 0);
    else return;
    lastTop.current = top;
  };

  // Just shared a post: the group opens, then the feed scrolls up and the header shrinks (Log a meal-2-3 → 2-4)
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!justShared) return;
    const t = setTimeout(() => {
      scroller.current?.scrollTo({ top: OPEN_HEIGHT - SHRINK_HEIGHT, behavior: 'smooth' });
      dispatch({ type: 'clearJustShared' });
    }, 1200);
    return () => clearTimeout(t);
  }, [justShared, dispatch]);

  // Opened from a notification: scroll the feed so that post sits just under the shrunk header
  const { focusPost } = state;
  useEffect(() => {
    if (!focusPost) return;
    const t = setTimeout(() => {
      const box = scroller.current;
      const el = box?.querySelector(`[data-post-id="${focusPost}"]`);
      if (box && el) {
        const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
        // this jump is not the user scrolling down: the block stays
        lastTop.current = top - SHRINK_HEIGHT - TOOLS_HEIGHT;
        box.scrollTo({ top: top - SHRINK_HEIGHT - TOOLS_HEIGHT, behavior: 'instant' });
      }
      dispatch({ type: 'clearFocusPost' });
    }, 0);
    return () => clearTimeout(t);
  }, [focusPost, dispatch]);

  const finishCheckIn = (undoIt: () => void) => {
    setCheckInOpen(false);
    undoCheckIn.current = undoIt;
    setSnack(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSnack(false), 5000);
  };

  const undo = () => {
    clearTimeout(timer.current);
    setSnack(false);
    undoCheckIn.current();
  };

  return (
    <section className={styles.screen} aria-label="Join in group">
      <div ref={scroller} className={styles.scroll} onScroll={onScroll}>
        <div className={styles.groupSpacer} />
        <div className={styles.feed}>
          <GroupFeed toolsHidden={hidden} />
        </div>
      </div>

      {/* Figma cheking-in-container: tabs, then join-in-info 36px below (state=open, then state=shrink) */}
      <div className={styles.groupTopWrap}>
        <div className={`${styles.groupTop} ${shrunk ? styles.groupTopShrunk : ''} ${hidden ? styles.groupTopHidden : ''}`} style={{ height: shrunk ? SHRINK_HEIGHT : OPEN_HEIGHT - scrollTop }}>
          {!shrunk && <JoinTabs active="group" />}
          <div className={`${styles.info} ${shrunk ? styles.infoShrunk : ''}`}>
            {shrunk ? (
              <div className={styles.shrinkHeading}>
                <img src={homeCooking} alt="" />
                <div className={styles.shrinkText}>
                  <h1 className={styles.shrinkTitle}>Back to home cooking</h1>
                  <p className={styles.shrinkInfo}>
                    <span>{GROUP_RANGE}</span>
                    <span className={styles.shrinkDivider} />
                    <span className={styles.shrinkGoal}>3 days / week</span>
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className={styles.hero}>
                  <img src={homeCooking} alt="" />
                </div>
                <h1 className={styles.groupTitle}>
                  Back to
                  <br />
                  home cooking
                </h1>
                <GroupDetails />
                {/* joinin-check-in: data-display outline lg, the avatar in its 24px round image container */}
                <DataDisplay
                  size="lg"
                  marker={<img className={styles.avatar} src={avatar} alt="" />}
                  label={days >= GOAL ? 'Keep on track!' : `${days} of ${GOAL} days`}
                  trailing={<GoalDots done={days} />}
                  onClick={() => setCheckInOpen(true)}
                />
              </>
            )}
          </div>
        </div>
      </div>

      <div className={styles.dock}>
        {snack && <SnackBar text="Your mission updated" onUndo={undo} />}
        <MainTabBar active="join-in" />
      </div>

      {checkInOpen && <CheckIn onDone={finishCheckIn} onClose={() => setCheckInOpen(false)} onPlan={() => dispatch({ type: 'startDraft', day: TODAY })} />}
    </section>
  );
}
