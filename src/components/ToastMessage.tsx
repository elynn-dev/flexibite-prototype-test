import { useEffect } from 'react';
import type { Toast as AppToast } from '../data/types';
import { Toast } from './Toast';
import styles from './ToastMessage.module.css';

interface ToastMessageProps {
  toast: AppToast | null;
  onDismiss: () => void;
  onUndo?: () => void;
  /** Inside a slot that already places it (Calendar's toast): no own slot. */
  bare?: boolean;
}

const VARIANT = { hint: 'hint', ok: 'succeed', fail: 'failed' } as const;

/** Shows a timed app toast (hint, ok, fail) with the Figma "toast" component. */
export function ToastMessage({ toast, onDismiss, onUndo, bare }: ToastMessageProps) {
  useEffect(() => {
    if (!toast?.durationMs) return;
    const t = setTimeout(onDismiss, toast.durationMs);
    return () => clearTimeout(t);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const pill = <Toast variant={VARIANT[toast.kind]} label={toast.text} onUndo={toast.undo ? onUndo : undefined} />;
  return bare ? pill : <div className={styles.slot}>{pill}</div>;
}
