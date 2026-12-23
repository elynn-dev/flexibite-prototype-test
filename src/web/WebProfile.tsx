import { ProfileMonthScreen } from '../screens/profile/ProfileMonthScreen';
import { ProfileChipsScreen } from '../screens/profile/ProfileChipsScreen';
import { ProfileSettingsScreen } from '../screens/profile/ProfileSettingsScreen';
import { usePlanner } from '../state/PlannerContext';
import styles from './WebProfile.module.css';

/**
 * Figma "Profile – Your month (web)": the rail on the left and the profile as a page. It shows the same
 * Summary / Log / Saved as the phone, from the same data; Setting and its pages open here too.
 */
export function WebProfile() {
  const { screen } = usePlanner();
  return (
    <main className={styles.main}>
      {screen === 'profile' || screen === 'recipe' ? (
        <ProfileMonthScreen web />
      ) : (
        <div className={styles.narrow}>
          {screen === 'profileSettings' ? <ProfileSettingsScreen /> : screen === 'profileDiet' ? <ProfileChipsScreen key="diet" page="diet" /> : <ProfileChipsScreen key="allergies" page="allergies" />}
        </div>
      )}
    </main>
  );
}
