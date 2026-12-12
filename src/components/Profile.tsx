import styles from './Profile.module.css';

/** Figma "profile": 24px avatar ring + "Hello, NAME" (Label/Md/Regular | Uppercase). A tap on the
 *  picture opens the profile (Figma Home → image: Navigate to Profile – Your month). */
export function Profile({ name = 'name', onClick }: { name?: string; onClick?: () => void }) {
  return (
    <div className={`${styles.profile} label-md-regular-upper`}>
      {onClick ? (
        <button type="button" className={`${styles.avatar} ${styles.avatarButton}`} aria-label="Open your profile" onClick={onClick} />
      ) : (
        <span className={styles.avatar} aria-hidden="true" />
      )}
      <span>Hello, {name}</span>
    </div>
  );
}
