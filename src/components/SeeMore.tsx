import { TintIcon } from './Icon';
import styles from './SeeMore.module.css';

/**
 * Figma Components → see-more (state=default | hover): link-small outline-all. Default is a 32px
 * circle with the arrow-right icon; on hover (and keyboard focus) it opens into a "See more" pill,
 * growing to the left so its right edge stays put.
 * muted: the calendar shelf's override (Home 17109:39209): Neutral/200 circle, 0.4px Border/disabled line,
 * Neutral/500 arrow; hover is the same outlined pill.
 */
export function SeeMore({ onClick, muted }: { onClick?: () => void; muted?: boolean }) {
  return (
    <button type="button" className={`${styles.seeMore} ${muted ? styles.muted : ''}`} aria-label="See more" onClick={onClick}>
      <TintIcon name="seeMoreArrow" size={16} className={styles.icon} />
      <span className={styles.label} aria-hidden="true">
        See more
      </span>
    </button>
  );
}
