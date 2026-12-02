import styles from './Profile.module.css';

/** Figma "profile": 24px avatar ring + "Hello, NAME" (Label/Md/Regular | Uppercase). */
export function Profile({ name = 'name' }: { name?: string }) {
  return (
    <div className={`${styles.profile} label-md-regular-upper`}>
      <span className={styles.avatar} aria-hidden="true" />
      <span>Hello, {name}</span>
    </div>
  );
}
