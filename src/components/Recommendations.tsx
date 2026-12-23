import { useEffect, useRef, useState } from 'react';
import { Button } from './Button';
import { Icon } from './Icon';
import styles from './Recommendations.module.css';

interface RecommendationsProps {
  onAddWithSuggestions: () => void;
  onEditPlans: () => void;
  onMoreIdeas: () => void;
}

/**
 * Figma "recommendation" (9259:7012): a black + button. Open, it gives way to add with suggestions,
 * edit plans, Meal Ideas and a dark × that closes it again.
 */
export function Recommendations({ onAddWithSuggestions, onEditPlans, onMoreIdeas }: RecommendationsProps) {
  const [open, setOpen] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rowRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const then = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <div ref={rowRef} className={styles.row}>
      {open ? (
        <>
          <Button variant="outline" square className={styles.link} aria-label="Add with suggestions" onClick={then(onAddWithSuggestions)}>
            <Icon name="magicAdd" size={20} />
          </Button>
          <Button variant="outline" square className={styles.link} aria-label="Edit plans" onClick={then(onEditPlans)}>
            <Icon name="magicEdit" size={20} />
          </Button>
          <Button variant="outline" square className={styles.link} aria-label="Meal ideas" onClick={then(onMoreIdeas)}>
            <Icon name="searchRecommend" size={16} />
          </Button>
          <Button variant="default" square aria-label="Close recommendations" aria-expanded onClick={() => setOpen(false)}>
            <Icon name="closeWhite" size={20} />
          </Button>
        </>
      ) : (
        <Button variant="default" square className={styles.toggle} aria-label="Recommendations, open" aria-expanded={false} onClick={() => setOpen(true)}>
          <Icon name="plusRecommend" size={20} />
        </Button>
      )}
    </div>
  );
}
