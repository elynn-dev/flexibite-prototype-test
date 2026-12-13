import avatar from '../../assets/profile/avatar.png';
import { OverlayHeader } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { ListItem } from '../../components/ListItem';
import { SectionHeader } from '../../components/SectionHeader';
import { Select } from '../../components/Select';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import type { UserProfile } from '../../state/plannerReducer';
import styles from './Profile.module.css';

const HOUSEHOLD = [1, 2, 3, 4, 5, 6].map((n) => ({ value: n, quantity: n, label: '' }));
const UNITS: { value: UserProfile['units']; label: string }[] = [
  { value: 'metric', label: 'g, ml' },
  { value: 'imperial', label: 'oz, cups' },
];

/** Figma "Profile": the picture, name and email, then the Preferences list (personalization-lists):
 *  household size and units pick in place, diet and allergies open their own page. */
export function ProfileSettingsScreen() {
  const { profile } = usePlanner();
  const dispatch = usePlannerDispatch();
  const update = (p: Partial<UserProfile>) => dispatch({ type: 'updateProfile', profile: p });
  const go = (screen: 'profile' | 'profileDiet' | 'profileAllergies') => dispatch({ type: 'navigate', screen });

  const arrow = (label: string, screen: 'profileDiet' | 'profileAllergies') => (
    <button type="button" className={styles.arrowButton} aria-label={`Edit ${label}`} onClick={() => go(screen)}>
      <Icon name="arrowRight16" size={16} />
    </button>
  );

  return (
    <section className={styles.screen} aria-label="Profile">
      <OverlayHeader onClose={() => go('profile')} />

      <div className={styles.page}>
        <div className={styles.settingsPersonal}>
          <img className={styles.avatar} src={avatar} alt="" width={76} height={76} />
          <div className={styles.nameContainer}>
            <span className="heading-h5">{profile.name}</span>
            <span className={`${styles.caption} label-sm-regular`}>{profile.email}</span>
          </div>
          <button type="button" className={styles.editButton} aria-label="Edit name and email">
            <Icon name="edit16" size={16} />
          </button>
        </div>

        <SectionHeader title="Preferences" />

        <ListItem
          className={styles.prefRow}
          icon={<Icon name="householdSize" size={20} />}
          label="Household size"
          iconButton={
            <Select
              className={styles.prefSelect}
              fit
              ariaLabel="Household size"
              value={profile.householdSize}
              options={HOUSEHOLD}
              onChange={(householdSize) => update({ householdSize })}
            />
          }
        />
        <ListItem
          className={styles.prefRow}
          icon={<Icon name="dietPreferences" size={20} />}
          label="Diet & preferences"
          iconButton={arrow('diet and preferences', 'profileDiet')}
        />
        <ListItem
          className={styles.prefRow}
          icon={<Icon name="allergies" size={20} />}
          label="Allergies"
          iconButton={arrow('allergies', 'profileAllergies')}
        />
        <ListItem
          className={styles.prefRow}
          icon={<Icon name="measurementUnits" size={20} />}
          label="Measurement units"
          iconButton={
            <Select
              className={styles.prefSelect}
              fit
              ariaLabel="Measurement units"
              value={profile.units}
              options={UNITS}
              onChange={(units) => update({ units })}
            />
          }
        />
      </div>
    </section>
  );
}
