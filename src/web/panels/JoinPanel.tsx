import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import avatar from '../../assets/images/posts/avatar-peachy.png';
import homeCooking from '../../assets/images/group-home-cooking.jpg';
import { CheckboxMark, SnackBar } from '../../components/Controls';
import { DataDisplay, GoalDots } from '../../components/DataDisplay';
import { Icon } from '../../components/Icon';
import { PanelHeader } from '../../components/PanelHeader';
import { CheckIn } from '../../screens/join/CheckIn';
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
export function JoinPanel({ checkIn = false, onClose }: { /** Opens the joining tab with its check-in. */ checkIn?: boolean; onClose: () => void }) {
  const { join } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [tab, setTab] = useState<'join' | 'group'>(checkIn ? 'group' : 'join');
  const [checkInOpen, setCheckInOpen] = useState(checkIn);
  const [checkedIn, setCheckedIn] = useState(join.done);
  const [snack, setSnack] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const days = 1 + join.checked.filter(Boolean).length;
  const notBuilt = (what: string) => () =>
    dispatch({ type: 'showToast', toast: { kind: 'hint', text: `${what} isn't built yet`, durationMs: 2200 } });

  const select = (t: 'join' | 'group') => {
    // Opening the group starts today's check-in fresh, as on the phone.
    if (t === 'group' && tab !== 'group') {
      dispatch({ type: 'updateJoin', join: { done: false, checked: [true, false] } });
      setCheckedIn(false);
    }
    setTab(t);
  };

  const finishCheckIn = () => {
    setCheckInOpen(false);
    setCheckedIn(true);
    if (!join.done && join.checked[0] && join.checked[1]) dispatch({ type: 'updateJoin', join: { done: true } });
    setSnack(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSnack(false), 5000);
  };

  const undo = () => {
    clearTimeout(timer.current);
    setSnack(false);
    setCheckedIn(false);
    dispatch({ type: 'updateJoin', join: { done: false, checked: [true, false] } });
  };

  return (
    <SidePanel onClose={onClose} label="Join in" width={583} gap={0}>
      <PanelHeader
        onCollapse={onClose}
        actions={[
          { icon: 'share', label: 'Share', onClick: notBuilt('Sharing') },
          { icon: 'bookmark', label: 'Bookmark', onClick: notBuilt('Bookmarks') },
        ]}
      />

      {tab === 'join' ? (
        <>
          {/* heading-container: tabs, then the search row 24px below; 36px above and below */}
          <div className={styles.heading}>
            <JoinTabs active="join" onSelect={select} className={styles.tabs} />
            <JoinSearchRow />
          </div>
          <JoinLists />
        </>
      ) : (
        <>
          <div className={styles.tabContainer}>
            <JoinTabs active="group" onSelect={select} className={styles.tabs} />
          </div>
          {/* join-in-info: image, heading, details 42px apart */}
          <div className={styles.info}>
            <div className={joinStyles.hero}>
              <img src={homeCooking} alt="" />
            </div>
            <h2 className={joinStyles.groupTitle}>
              Back to
              <br />
              home cooking
            </h2>
            <GroupDetails>
              {!checkedIn && (
                <span className={`${joinStyles.indicator} ${styles.indicator}`} aria-hidden="true">
                  <Icon name="arrowIndicator" size={16} />
                  80%
                </span>
              )}
            </GroupDetails>
          </div>
          {/* button-container: 36px above; button- large instances (fixed 155 / hugging) */}
          <div className={styles.buttonContainer}>
            {/* joinin-check-in: data-display outline lg, the avatar in its 24px round image container */}
            <DataDisplay
              size="lg"
              marker={<img className={styles.avatar} src={avatar} alt="" />}
              label={join.done ? 'Keep on track!' : `${days} of 3 days`}
              trailing={join.done ? <CheckboxMark checked size={20} /> : <GoalDots done={days} />}
              onClick={() => setCheckInOpen(true)}
            />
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
          <CheckIn onDone={finishCheckIn} onClose={() => setCheckInOpen(false)} />
        </div>
      )}
    </SidePanel>
  );
}
