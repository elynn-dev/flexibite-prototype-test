import { Icon } from './Icon';
import styles from './Toast.module.css';

/** Figma "toast" (node 16004:14311): one component, five variants (property1). */
export type ToastProps =
  | {
      variant: 'hint' | 'succeed' | 'failed';
      label: string;
      /** Shows the undo button (after a delete). */
      onUndo?: () => void;
    }
  | {
      variant: 'suggestion';
      /** e.g. "Every Mon" (Label/Sm/Medium) */
      pattern: string;
      /** e.g. "· 4 weeks" (Label/Sm/Regular) */
      ends: string;
      onAccept: () => void;
      onDismiss: () => void;
    }
  | {
      variant: 'inline-alert';
      /** The medium-weight lead, default "Next up" ("14th" for the how-was-your-meal prompt). */
      lead?: string;
      /** "Day · Meal time", e.g. "Tomorrow · Breakfast", or "How was your meal?" */
      text: string;
      /** Tapping it */
      onOpen: () => void;
      /** Figma dismissButton (off in calendar-base): shows the × */
      onDismiss?: () => void;
    };

export function Toast(props: ToastProps) {
  if (props.variant === 'suggestion') {
    return (
      <div className={`${styles.toast} ${styles.suggestion}`} role="status">
        <span className={styles.content}>
          <Icon name="sparkle" size={12} />
          <span className={styles.medium}>{props.pattern}</span>
          <span>{props.ends}</span>
        </span>
        <span className={styles.actions}>
          <button type="button" className={styles.action} aria-label="Accept" onClick={props.onAccept}>
            <Icon name="checkOrange" size={24} />
          </button>
          <button type="button" className={`${styles.action} ${styles.divided}`} aria-label="Dismiss" onClick={props.onDismiss}>
            <Icon name="closeBlack" size={24} />
          </button>
        </span>
      </div>
    );
  }
  if (props.variant === 'inline-alert') {
    const lead = props.lead ?? 'Next up';
    return (
      <div className={`${styles.toast} ${styles.inlineAlert}`} role="status">
        <button type="button" className={styles.content} onClick={props.onOpen} aria-label={`${lead}: ${props.text}. Show that day`}>
          <Icon name="nextUp" size={12} />
          <span className={styles.alertText}>
            <span className={styles.medium}>{lead}</span>
            <span className={styles.upper}>{props.text}</span>
          </span>
        </button>
        {props.onDismiss && (
          <button type="button" className={styles.dismiss} aria-label={`Dismiss ${lead}: ${props.text}`} onClick={props.onDismiss}>
            <Icon name="closeGrey" size={20} />
          </button>
        )}
      </div>
    );
  }
  return (
    <div className={`${styles.toast} ${styles.message} ${styles[props.variant]} label-xs-bold-upper`} role="status">
      <span>{props.label}</span>
      {props.onUndo && (
        <button type="button" className={styles.undo} aria-label="Undo delete" onClick={props.onUndo}>
          <Icon name="undo" size={20} />
        </button>
      )}
    </div>
  );
}
