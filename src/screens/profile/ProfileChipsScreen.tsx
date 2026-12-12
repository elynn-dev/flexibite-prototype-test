import { Chip } from '../../components/Chip';
import { OverlayHeader } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { SectionHeader } from '../../components/SectionHeader';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import type { UserProfile } from '../../state/plannerReducer';
import styles from './Profile.module.css';

const DIETS = ['No restrictions', 'Vegetarian', 'Vegan', 'Pescatarian', 'Flexitarian', 'Keto', 'Low-carb', 'Mediterranean', 'Halal'];
const DISLIKES = ['Mushrooms', 'Olives', 'Cilantro', 'Onions', 'Eggplant', 'Seafood', 'Spicy food', 'Bitter foods', 'Liver', 'Tofu'];
const ALLERGIES = ['Peanuts', 'Tree nuts', 'Milk', 'Eggs', 'Soy', 'Wheat', 'Fish', 'Shellfish', 'Sesame'];

const toggle = (list: string[], item: string) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

/** A row of lg chips: the picked ones are type=default (black), the rest outline; then the info chip to add one. */
function ChipGroup({ title, options, picked, onPick, addLabel, onAdd, single }: {
  title: string;
  options: string[];
  picked: string[];
  onPick: (item: string) => void;
  addLabel?: string;
  onAdd?: (item: string) => void;
  single?: boolean;
}) {
  // Options the user added themselves show after the list.
  const all = [...options, ...picked.filter((p) => !options.includes(p))];
  return (
    <div className={styles.rows}>
      <p className={styles.subTitle}>{title}</p>
      <div className={styles.chips} role={single ? 'radiogroup' : 'group'} aria-label={title}>
        {all.map((o) => {
          const on = picked.includes(o);
          return (
            <button
              key={o}
              type="button"
              className={styles.chipButton}
              role={single ? 'radio' : undefined}
              aria-checked={single ? on : undefined}
              aria-pressed={single ? undefined : on}
              onClick={() => onPick(o)}
            >
              <Chip size="lg" type={on ? 'default' : 'outline'} label={o} />
            </button>
          );
        })}
        {addLabel && onAdd && (
          <button
            type="button"
            className={styles.chipButton}
            onClick={() => {
              const name = window.prompt(addLabel)?.trim();
              if (name) onAdd(name);
            }}
          >
            <Chip size="lg" type="info" label={addLabel} leftIcon={<Icon name="addInfo" size={16} />} />
          </button>
        )}
      </div>
    </div>
  );
}

/** Figma "Diet & preferences" and "Allergies": back to Profile, the section header, then chip groups. */
export function ProfileChipsScreen({ page }: { page: 'diet' | 'allergies' }) {
  const { profile } = usePlanner();
  const dispatch = usePlannerDispatch();
  const update = (p: Partial<UserProfile>) => dispatch({ type: 'updateProfile', profile: p });
  const diet = page === 'diet';

  return (
    <section className={styles.screen} aria-label={diet ? 'Diet & preferences' : 'Allergies'}>
      <OverlayHeader
        onBack={() => dispatch({ type: 'navigate', screen: 'profileSettings' })}
        onClose={() => dispatch({ type: 'navigate', screen: 'profile' })}
      />
      <div className={styles.chipsPage}>
        <SectionHeader
          icon={<Icon name={diet ? 'dietPreferences16' : 'allergies'} size={16} />}
          title={diet ? 'Diet & preferences' : 'Allergies'}
        />
        {diet ? (
          <div className={styles.rowsContainer}>
            <ChipGroup title="How do you eat?" options={DIETS} picked={[profile.diet]} single onPick={(d) => update({ diet: d })} />
            <ChipGroup
              title="Foods you'd rather skip"
              options={DISLIKES}
              picked={profile.dislikes}
              onPick={(f) => update({ dislikes: toggle(profile.dislikes, f) })}
              addLabel="Add a food"
              onAdd={(f) => update({ dislikes: [...new Set([...profile.dislikes, f])] })}
            />
          </div>
        ) : (
          <ChipGroup
            title="We'll never suggest these"
            options={ALLERGIES}
            picked={profile.allergies}
            onPick={(a) => update({ allergies: toggle(profile.allergies, a) })}
            addLabel="Add an allergy"
            onAdd={(a) => update({ allergies: [...new Set([...profile.allergies, a])] })}
          />
        )}
      </div>
    </section>
  );
}
