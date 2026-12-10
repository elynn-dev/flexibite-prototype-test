import { SectionHeader } from '../../components/SectionHeader';
import { Chip } from '../../components/Chip';
import type { ReactNode } from 'react';

import { Icon, type IconName } from '../../components/Icon';
import { MealRow } from '../../components/MealRow';
import { RECIPES } from '../../data/recipes';
import type { RecipeId } from '../../data/types';
import { availability, mealIdeas, type Availability } from '../../data/history';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { IdeasHeader } from './IdeasHeader';
import styles from './Ideas.module.css';

/** Meal Ideas, "Picked for you" tab (Figma Meal Ideas-1): built from what's been eaten and how it was rated. */
export function MealIdeasScreen() {
  const state = usePlanner();
  const dispatch = usePlannerDispatch();
  const ideas = mealIdeas(state);
  const card = (id: RecipeId) => (
    <IdeaCard
      key={id}
      id={id}
      availability={availability(state, id)}
      onOpen={() => dispatch({ type: 'openRecipe', recipeId: id, returnTo: 'ideas' })}
    />
  );

  return (
    <section className={styles.screen} aria-label="Meal Ideas">
      <div className={styles.scroll}>
        <IdeasHeader active="picked" />
        {ideas.goTo.length > 0 && (
          <IdeaSection icon="repeat" title="Go-to meal" subtitle="You choose this meal repeatedly">
            {ideas.goTo.map(card)}
          </IdeaSection>
        )}
        {ideas.enjoyed.length > 0 && (
          <IdeaSection icon="heartSm" title="Enjoyed Meals" subtitle="You reviewed positively.">
            {ideas.enjoyed.map(card)}
          </IdeaSection>
        )}
        {ideas.backOnIt.length > 0 && (
          <IdeaSection icon="backOnIt" title="Back-on-it meal" subtitle="Often helps you get back on track">
            {ideas.backOnIt.map(card)}
          </IdeaSection>
        )}
      </div>
    </section>
  );
}

function IdeaSection({ icon, title, subtitle, children }: { icon: IconName; title: string; subtitle: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <SectionHeader className={styles.sectionHeader} icon={<Icon name={icon} size={16} />} title={title} />
      <p>{subtitle}</p>
      <div className={`${styles.row} hide-scrollbar`}>{children}</div>
    </section>
  );
}

function IdeaCard({ id, availability: a, onOpen }: { id: RecipeId; availability: Availability; onOpen: () => void }) {
  const { name, thumb } = RECIPES[id];
  const pill =
    a.kind === 'available' ? (
      <Chip type="default" label="Available" />
    ) : a.kind === 'needs' ? (
      <Chip type="outline" leftIcon={<Icon name="pantryNeeds" size={16} />} label="Needs" quantity={String(a.missing)} />
    ) : (
      <Chip disabled label="Unavailable" />
    );
  const label = a.kind === 'available' ? 'available' : a.kind === 'needs' ? `needs ${a.missing} ingredient${a.missing === 1 ? "" : "s"}` : 'unavailable';
  return (
    <div className={styles.card}>
      <MealRow name={name} image={thumb} trailing={pill} onClick={onOpen} ariaLabel={`${name}, ${label}`} />
    </div>
  );
}
