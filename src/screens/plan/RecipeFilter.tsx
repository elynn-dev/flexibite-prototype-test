import { useEffect, useRef } from 'react';
import { Chip } from '../../components/Chip';
import { Icon, TintIcon } from '../../components/Icon';
import { SectionHeader } from '../../components/SectionHeader';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { DIET_ROWS, PREP_OPTIONS, type PrepLimit } from '../../data/recipeFilters';
import styles from './RecipeFilter.module.css';

interface RecipeFilterProps {
  prep: PrepLimit;
  onPrep: (limit: PrepLimit) => void;
  onClose: () => void;
  /** Web: slides in from the right over the side panel instead of a popup. */
  side?: boolean;
}

const PREP_ROWS = [PREP_OPTIONS.slice(0, 2), PREP_OPTIONS.slice(2)];

/**
 * Figma "notification-incomplete" (17269:79683), the filter sheet: overlay header with close, the "Filter" section
 * header, the chosen filters as small chips with a close, then Prep time and Diet as rows of large chips. Picking a
 * diet changes the profile's, so lists everywhere follow it.
 */
export function RecipeFilter({ prep, onPrep, onClose, side }: RecipeFilterProps) {
  const { profile } = usePlanner();
  const dispatch = usePlannerDispatch();
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    // The popover has no dark page behind it: a press anywhere outside closes it (the filter button toggles it itself).
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (side && !card.current?.contains(t) && !t.closest('[data-filter-toggle]')) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [onClose, side]);

  const setDiet = (diet: string) => dispatch({ type: 'updateProfile', profile: { diet } });
  const prepLabel = PREP_OPTIONS.find((o) => o.value === prep)?.label ?? 'Any';
  const left = [...profile.allergies, ...profile.dislikes];

  return (
    <div className={side ? styles.popoverWrap : styles.backdrop} onClick={side ? undefined : (e) => e.target === e.currentTarget && onClose()}>
      <div ref={card} className={side ? styles.popover : styles.card} role="dialog" aria-label="Filter recipes">
        {!side && (
          <div className={styles.overlayHeader}>
            <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
              <Icon name="close" size={24} />
            </button>
          </div>
        )}
        <SectionHeader as="h2" title="Filter" className={styles.header} />

        <div className={styles.lists}>
          <div className={styles.tab}>
            <button type="button" className={styles.chipButton} aria-label={`Prep time: ${prepLabel}. Reset`} onClick={() => onPrep(null)}>
              <Chip size="lg" type="default" label={prepLabel === 'Any' ? 'Any' : prepLabel} rightIcon={<TintIcon name="close16" size={16} className={styles.lightClose} />} />
            </button>
            <button type="button" className={styles.chipButton} aria-label={`Diet: ${profile.diet}. Reset`} onClick={() => setDiet('No restrictions')}>
              <Chip size="lg" type="default" label={profile.diet} rightIcon={<TintIcon name="close16" size={16} className={styles.lightClose} />} />
            </button>
          </div>

          <div className={styles.checkList}>
            <p className={styles.label}>Prep time</p>
            <div className={styles.rows} role="radiogroup" aria-label="Prep time">
              {PREP_ROWS.map((row, i) => (
                <div key={i} className={styles.row}>
                  {row.map((o) => (
                    <button key={o.label} type="button" className={styles.chipButton} role="radio" aria-checked={prep === o.value} onClick={() => onPrep(o.value)}>
                      <Chip size="lg" type={prep === o.value ? 'default' : 'outline'} label={o.label} />
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className={styles.checkList}>
            <p className={styles.label}>Diet</p>
            <div className={styles.rows} role="radiogroup" aria-label="Diet">
              {DIET_ROWS.map((row, i) => (
                <div key={i} className={styles.row}>
                  {row.map((d) => (
                    <button key={d} type="button" className={styles.chipButton} role="radio" aria-checked={profile.diet === d} onClick={() => setDiet(d)}>
                      <Chip size="lg" type={profile.diet === d ? 'default' : 'outline'} label={d} />
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {left.length > 0 && <p className={`${styles.note} label-sm-regular`}>Already left out: {left.join(', ').toLowerCase()}.</p>}
        </div>
      </div>
    </div>
  );
}
