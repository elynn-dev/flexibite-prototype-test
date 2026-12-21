import styles from './UserListItem.module.css';

interface UserListItemProps {
  name: string;
  avatar: string;
  /** Colour behind the picture (Figma avatar styles). */
  avatarBackground?: string;
  /** Figma "how-you-cook": servings, cooking time, ingredients. */
  details: string[];
  disabled?: boolean;
  onClick?: () => void;
}

/**
 * Design-system list item, type=user (Figma Components → .list-items): a pill with a round picture,
 * the username and how they cook. States: default, hover, action, focus, disabled.
 */
export function UserListItem({ name, avatar, avatarBackground, details, disabled, onClick }: UserListItemProps) {
  return (
    <button type="button" className={styles.item} disabled={disabled} onClick={onClick}>
      <span className={styles.image} style={{ background: avatarBackground }}>
        <img src={avatar} alt="" />
      </span>
      <span className={styles.text}>
        <span className={styles.name}>{name}</span>
        <span className={styles.details}>{details.join(' · ')}</span>
      </span>
    </button>
  );
}
