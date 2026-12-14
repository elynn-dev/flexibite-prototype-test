import styles from './Profile.module.css';

/** Figma "profile": the 24px image (avatar style, e.g. avatar/Female 02: #DCC3A4 under the photo, round),
 *  then "Hello," and the name, 6px apart (Label/Md/Regular | Uppercase, Text/Caption). A tap on the image opens
 *  the profile (Figma Home → image: Navigate to Profile – Your month). With no photo, the empty ring. */
export function Profile({ name = 'name', photo, onClick }: { name?: string; photo?: string; onClick?: () => void }) {
  const cls = `${styles.avatar} ${photo ? styles.photo : ''}`;
  const picture = photo ? <img src={photo} alt="" /> : null;
  return (
    <div className={`${styles.profile} label-md-regular-upper`}>
      {onClick ? (
        <button type="button" className={`${cls} ${styles.avatarButton}`} aria-label="Open your profile" onClick={onClick}>
          {picture}
        </button>
      ) : (
        <span className={cls} aria-hidden="true">
          {picture}
        </span>
      )}
      <span>Hello,</span>
      <span>{name}</span>
    </div>
  );
}
