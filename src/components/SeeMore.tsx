import { TintIcon } from './Icon';
import styles from './SeeMore.module.css';

/**
 * Figma Components → see-more (17123:64031, state=default | hover): link-small, Neutral/200 with a 0.4px
 * Border/disabled line. Default is a 32px circle with the Neutral/500 arrow-right; on hover (and keyboard
 * focus) it opens into a 72px "See more" pill (smart animate, ease-out 0.3s), growing to the left so its
 * right edge stays put.
 */
export function SeeMore({ onClick }: { onClick?: () => void }) {
  return (
    <button type="button" className={styles.seeMore} aria-label="See more" onClick={onClick}>
      <TintIcon name="seeMoreArrow" size={16} className={styles.icon} />
      <span className={styles.label} aria-hidden="true">
        See more
      </span>
    </button>
  );
}
