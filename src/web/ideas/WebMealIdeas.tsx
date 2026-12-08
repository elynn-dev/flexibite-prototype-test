import { useState } from 'react';
import { Chip } from '../../components/Chip';
import { Icon, type IconName } from '../../components/Icon';
import { MealTile } from '../../components/MealCard';
import { PanelHeader } from '../../components/PanelHeader';
import { SectionHeader } from '../../components/SectionHeader';
import { Tabs } from '../../components/Tabs';
import { TextInput } from '../../components/TextInput';
import { usePlannerDispatch } from '../../state/PlannerContext';
import type { ReactNode } from 'react';
import { FAVOURITES, SIMILAR, TRENDING, type MealIdea } from './ideasData';
import styles from './WebMealIdeas.module.css';

const TAGS = ['ALL', 'Lunch meal idea', 'noodles', 'easy meal', 'Chicken curry', 'Mexican food', 'Snacks', 'Batch cooking', 'Cooking at home'];

interface WebMealIdeasProps {
  /** The page slides in over the one it replaces; onEntered is called when it is in place. */
  entering: boolean;
  onEntered: () => void;
  /** The page slides out over the one that comes back (from where it was scrolled); onLeft is called when it is gone. */
  leaving: { scroll: number; rail: boolean } | null;
  onLeft: () => void;
  onClose: () => void;
}

/** Figma "R1 · Meal Ideas": the Explore tab as a page beside the nav-fab rail. */
export function WebMealIdeas({ entering, onEntered, leaving, onLeft, onClose }: WebMealIdeasProps) {
  const dispatch = usePlannerDispatch();
  const [tag, setTag] = useState(TAGS[0]);
  const hint = (text: string) => () => dispatch({ type: 'showToast', toast: { kind: 'hint', text, durationMs: 2200 } });

  return (
    <main
      className={`${styles.page} ${leaving ? styles.leaving : entering ? styles.entering : ''}`}
      style={leaving ? { top: -leaving.scroll, left: leaving.rail ? 84 : 0 } : undefined}
      inert={leaving !== null}
      onAnimationEnd={(e) => {
        if (e.target !== e.currentTarget) return;
        if (leaving) onLeft();
        else onEntered();
      }}
    >
      <PanelHeader onCollapse={onClose} />
      <h1 className={`heading-h1 ${styles.title}`}>Meal Ideas</h1>

      {/* tabs-search: tabs, then search and tags 36px below */}
      <div className={styles.tabsSearch}>
        <Tabs
          type="meal-idea-nav"
          size="lg"
          className={`${styles.tabs} hide-scrollbar`}
          items={[
            { id: 'picked', label: 'Picked for you', icon: <Icon name="star" size={20} /> },
            { id: 'explore', label: 'Explore', icon: <Icon name="search" size={20} /> },
            { id: 'picks', label: 'Your picks', icon: <Icon name="bookmark" size={20} /> },
          ]}
          value="explore"
          onChange={(id) => id !== 'explore' && hint('Only Explore is built on the web')()}
        />
        <div className={styles.searchTags}>
          <TextInput textSize="lg" placeholder="Find a recipe" aria-label="Find a recipe" />
          <div className={styles.tags} role="group" aria-label="Filter">
            {TAGS.map((t) => (
              <button key={t} type="button" className={styles.tag} aria-pressed={tag === t} onClick={() => setTag(t)}>
                <Chip size="lg" type={tag === t ? 'default' : 'outline'} label={t} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.content}>
        <Section icon="trendingFlame" title="Trending" columns={5}>
          {TRENDING.map((v) => (
            <div className={styles.card} key={v.title}>
              <MealTile label={v.title} image={v.image} noCaption className={styles.videoTile} />
              <Metadata label={v.title} detail={v.views} />
            </div>
          ))}
        </Section>

        <Section icon="heartHeader" title="More Ways to Enjoy Your Favorites" subtitle="Discover recipes using ingredients from your go-to meals" columns={6}>
          {FAVOURITES.map((meal, i) => (
            <MealIdeaCard key={meal.image} meal={meal} tight={i > 1} />
          ))}
        </Section>

        <Section icon="starOutlined" title="People with Similar Taste Also Like" subtitle="Meals chosen by people who enjoy the same dishes as you." columns={6}>
          {SIMILAR.map((meal) => (
            <MealIdeaCard key={meal.image} meal={meal} />
          ))}
        </Section>
      </div>
    </main>
  );
}

/** meal-card-container: square photo with its metadata. tight = the 11.28px gap some Figma cards have. */
function MealIdeaCard({ meal, tight }: { meal: MealIdea; tight?: boolean }) {
  return (
    <div className={`${styles.card} ${tight ? styles.tight : ''}`}>
      <MealTile label={meal.name.replace('\n', ' ')} image={meal.image} layout="square" size="lg" noCaption className={styles.squareTile} />
      <Metadata label={meal.name} detail={meal.tags} hashtag />
    </div>
  );
}

/** metadata: label over views or hashtags, more-menu on the right. */
function Metadata({ label, detail, hashtag }: { label: string; detail: string; hashtag?: boolean }) {
  return (
    <div className={styles.metadata}>
      <div className={styles.info}>
        <span className={styles.label}>{label}</span>
        <span className={`${styles.detail} ${hashtag ? styles.hashtag : ''}`}>{detail}</span>
      </div>
      <Icon name="moreMenu" size={26.328} />
    </div>
  );
}

/** section-container: header (section-header-lg + sub-title 7.44px below), then the row 20px below. */
function Section({ icon, title, subtitle, columns, children }: { icon: IconName; title: string; subtitle?: string; columns: 5 | 6; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <SectionHeader size="lg" icon={<Icon name={icon} size={24} />} title={title} />
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      <div className={`${styles.row} ${columns === 5 ? styles.five : styles.six} hide-scrollbar`}>{children}</div>
    </section>
  );
}
