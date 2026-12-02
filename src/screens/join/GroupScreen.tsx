import { Button } from '../../components/Button';
import { useEffect, useRef, useState } from 'react';
import { SnackBar } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { MainTabBar } from '../../components/TabBar';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import homeCooking from '../../assets/images/group-home-cooking.jpg';
import avatar from '../../assets/images/posts/avatar-peachy.png';
import { CheckIn } from './CheckIn';
import { GroupDetails } from './GroupDetails';
import { GroupFeed } from './GroupFeed';
import { JoinTabs } from './JoinTabs';
import styles from './Join.module.css';

/** A group the user has joined (Figma Join in group): progress, check-in and the group feed. */
export function GroupScreen() {
  const { join } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [snack, setSnack] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // One day done earlier this week, plus each meal checked today.
  const days = 1 + join.checked.filter(Boolean).length;
  // The 80% marker shows until the user has checked in (Figma Join-in group screen 1 vs 2/3).
  const [checkedIn, setCheckedIn] = useState(join.done);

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
    <section className={styles.screen} aria-label="Join in group">
      <div className={styles.scroll}>
        {/* Figma cheking-in-container: tabs, then join-in-info 36px below */}
        <div className={styles.groupTop}>
          <JoinTabs active="group" />
          <div className={styles.info}>
            <div className={styles.hero}>
              <img src={homeCooking} alt="" />
            </div>
            <h1 className={styles.groupTitle}>
              Back to
              <br />
              home cooking
            </h1>
            <GroupDetails />
            {join.done ? (
              <Button variant="outline" className={`${styles.checkInButton} ${styles.keep}`} onClick={() => setCheckInOpen(true)}>
                <img className={styles.avatar} src={avatar} alt="" />
                <span className={styles.upper}>Keep on track!</span>
                <Icon name="checkboxSquareOn" size={20} />
              </Button>
            ) : (
              <Button variant="default" className={styles.checkInButton} onClick={() => setCheckInOpen(true)}>
                <img className={styles.avatar} src={avatar} alt="" />
                {days} of 3 days
              </Button>
            )}
          </div>
          {/* indicator: ▲ 80% under the gauge, before checking in */}
          {!checkedIn && (
            <span className={styles.indicator} aria-hidden="true">
              <Icon name="arrowIndicator" size={16} />
              80%
            </span>
          )}
        </div>

        <div className={styles.feed}>
          <GroupFeed />
        </div>
      </div>

      <div className={styles.dock}>
        {snack && <SnackBar text="Your mission updated" onUndo={undo} />}
        <MainTabBar active="join-in" />
      </div>

      {checkInOpen && <CheckIn onDone={finishCheckIn} onClose={() => setCheckInOpen(false)} />}
    </section>
  );
}
