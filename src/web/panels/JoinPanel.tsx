import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import avatar from '../../assets/images/posts/avatar-peachy.png';
import homeCooking from '../../assets/images/group-home-cooking.jpg';
import { CheckboxMark, SnackBar } from '../../components/Controls';
import { DataDisplay, GoalDots } from '../../components/DataDisplay';
import { PanelHeader } from '../../components/PanelHeader';
import { CheckIn } from '../../screens/join/CheckIn';
import { GOAL, cookedDays } from '../../screens/join/groupWeek';
import { GroupDetails } from '../../screens/join/GroupDetails';
import { GroupFeed } from '../../screens/join/GroupFeed';
import { JoinLists } from '../../screens/join/JoinLists';
import { JoinSearchRow } from '../../screens/join/JoinSearchRow';
import { JoinTabs } from '../../screens/join/JoinTabs';
import joinStyles from '../../screens/join/Join.module.css';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { SidePanel } from './SidePanel';
import styles from './JoinPanel.module.css';

/**
 * Figma "L1 · Home(open joinin)" and "(open joining)-1 / -3": the join-in / joining tabs in a 583px side panel.
 * The content is the phone Join in screens' shared pieces; check-in opens the same dialog.
 */
export function JoinPanel({ checkIn = false, group = false, onPlan, onClose }: { /** Opens the joining tab with its check-in. */ checkIn?: boolean; /** Opens the joining tab. */ group?: boolean; /** "Plan a meal" in the check-in when nothing is planned today. */ onPlan?: () => void; onClose: () => void }) {
  const state = usePlanner();
  const dispatch = usePlannerDispatch();
  const { focusPost } = state;
  const [tab, setTab] = useState<'join' | 'group'>(checkIn || group ? 'group' : 'join');
  const [checkInOpen, setCheckInOpen] = useState(checkIn);
  // Figma join-in-info state=shrink: once the feed is scrolled up the banner keeps only a small photo, the title and the details
  const [shrunk, setShrunk] = useState(false);
  const banner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = banner.current?.parentElement;
    if (tab !== 'group' || !box) return;
    const onScroll = () => setShrunk((was) => (was ? box.scrollTop > 20 : box.scrollTop > 140));
    box.addEventListener('scroll', onScroll);
    return () => {
      box.removeEventListener('scroll', onScroll);
      setShrunk(false);
    };
  }, [tab]);
  const cooked = cookedDays(state);
  const undoCheckIn = useRef<() => void>(() => {});
  const [snack, setSnack] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Opened from a notification: scroll the feed to that post, under the shrunk banner
  useEffect(() => {
    if (!focusPost || tab !== 'group') return;
    const t = setTimeout(() => {
      const box = banner.current?.parentElement;
      const el = box?.querySelector(`[data-post-id="${focusPost}"]`);
      if (box && el) {
        const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
        box.scrollTo({ top: top - 330, behavior: 'instant' });
      }
      dispatch({ type: 'clearFocusPost' });
    }, 50);
    return () => clearTimeout(t);
  }, [focusPost, tab, dispatch]);

  const days = cooked.length;

  const select = setTab;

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
    <SidePanel onClose={onClose} label="Join in" width={583} gap={0}>
      {tab === 'join' ? (
        <>
          <PanelHeader onCollapse={onClose} />
          {/* heading-container: tabs, then the search row 24px below; 36px above and below */}
          <div className={styles.heading}>
            <JoinTabs active="join" onSelect={select} className={styles.tabs} />
            <h1 className={joinStyles.title}>
              Find your
              <br />
              next meal with
              <br />
              others
            </h1>
            <JoinSearchRow web />
          </div>
          <JoinLists phone />
        </>
      ) : (
        <>
          {/* Figma: the header, tabs, details and check-in sit on one grey block across the panel's width */}
          <div ref={banner} className={`${styles.banner} ${shrunk ? styles.bannerShrunk : ''}`}>
          <PanelHeader onCollapse={onClose} />
          <div className={styles.tabContainer}>
            <JoinTabs active="group" onSelect={select} className={styles.tabs} />
          </div>
          {shrunk ? (
            <div className={`${styles.info} ${joinStyles.webInfo}`}>
              <div className={joinStyles.shrinkHeading}>
                <img src={homeCooking} alt="" />
                <h2 className={joinStyles.shrinkTitle}>Back to home cooking</h2>
              </div>
              <GroupDetails compact />
            </div>
          ) : (
            <>
          {/* join-in-info: image, heading, details 42px apart */}
          <div className={`${styles.info} ${joinStyles.webInfo}`}>
            <div className={joinStyles.hero}>
              <img src={homeCooking} alt="" />
            </div>
            <h2 className={joinStyles.groupTitle}>Back to home cooking</h2>
            <GroupDetails />
          </div>
          {/* button-container: 36px above; button- large instances (fixed 155 / hugging) */}
          <div className={styles.buttonContainer}>
            {/* joinin-check-in: data-display outline lg, the avatar in its 24px round image container */}
            <DataDisplay
              size="lg"
              marker={<img className={styles.avatar} src={avatar} alt="" />}
              label={days >= GOAL ? 'Keep on track!' : `${days} of ${GOAL} days`}
              trailing={days >= GOAL ? <CheckboxMark checked size={20} /> : <GoalDots done={days} />}
              onClick={() => setCheckInOpen(true)}
            />
          </div>
            </>
          )}
          </div>
          <div className={styles.feed}>
            <GroupFeed />
          </div>
        </>
      )}

      {/* The panel slides with a transform, so the bar goes to the page itself to span it (as on Home) */}
      {snack &&
        createPortal(
          <div className={styles.snack}>
            <SnackBar sidePadding={60} text="Your mission updated" onUndo={undo} />
          </div>,
          document.body,
        )}
      {checkInOpen && (
        <div className={styles.dialog}>
          <CheckIn onDone={finishCheckIn} onClose={() => setCheckInOpen(false)} onPlan={onPlan} />
        </div>
      )}
    </SidePanel>
  );
}
