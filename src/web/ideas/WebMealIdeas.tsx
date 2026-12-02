import { useState } from 'react';
import { Chip } from '../../components/Chip';
import { Icon, type IconName } from '../../components/Icon';
import { MealTile } from '../../components/MealCard';
import { PanelHeader } from '../../components/PanelHeader';
import { SectionHeader } from '../../components/SectionHeader';
import { Tabs } from '../../components/Tabs';
import { FAVOURITES, SIMILAR, VIDEOS } from '../../screens/ideas/exploreData';
import { usePlannerDispatch } from '../../state/PlannerContext';
import type { ReactNode } from 'react';
import styles from './WebMealIdeas.module.css';

const TAGS = ['ALL', 'Lunch meal idea', 'noodles', 'easy meal', 'Chicken curry', 'Mexican food', 'Snacks', 'Batch cooking', 'Cooking at home'];

/** Figma "R1 · Meal Ideas": the Explore tab as a page beside the nav-fab rail. */
export function WebMealIdeas({ onClose }: { onClose: () => void }) {
  const dispatch = usePlannerDispatch();
  const [tag, setTag] = useState(TAGS[0]);
  const hint = (text: string) => () => dispatch({ type: 'showToast', toast: { kind: 'hint', text, durationMs: 2200 } });

  return (
    <main className={styles.page}>
      <PanelHeader onCollapse={onClose} />
      <h1 className={`heading-h1 ${styles.title}`}>Meal Ideas</h1>

      {/* tabs-search: tabs, then search and tags 36px below */}
      <div className={styles.tabsSearch}>
        <Tabs
          type="meal-idea-nav"
          size="lg"
          className={styles.tabs}
          items={[
            { id: 'picked', label: 'Picked for you', icon: <Icon name="star" size={20} /> },
            { id: 'explore', label: 'Explore', icon: <Icon name="search" size={20} /> },
            { id: 'picks', label: 'Your picks', icon: <Icon name="bookmark" size={20} /> },
          ]}
          value="explore"
          onChange={(id) => id !== 'explore' && hint('Only Explore is built on the web')()}
        />
        <div className={styles.searchTags}>
          <label className={styles.search}>
            <Icon name="search" size={20} />
            <input type="text" placeholder="Find recipes" aria-label="Find recipes" />
          </label>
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
        <Section icon="trendingFlame" title="Trending">
          {VIDEOS.map((v) => (
            <div className={styles.video} key={v.title}>
              <MealTile label={v.title} image={v.image} noCaption className={styles.videoTile} />
              <div className={styles.videoMeta}>
                <div className={styles.videoInfo}>
                  <span className={styles.videoTitle}>{v.title}</span>
                  <Icon name="moreMenu" size={24} />
                </div>
                <span className={styles.views}>{v.views}</span>
              </div>
            </div>
          ))}
        </Section>

        <Section icon="heartHeader" title="More Ways to Enjoy Your Favorites" subtitle="Discover recipes using ingredients from your go-to meals">
          {FAVOURITES.map((f) => (
            <div className={styles.square} key={f.label}>
              <MealTile label={f.label} image={f.image} layout="square" size="lg" noCaption />
              <div className={styles.squareMeta}>
                <div className={styles.squareInfo}>
                  <span className={styles.squareName}>{f.name}</span>
                  {f.tags && <span className={styles.squareTags}>{f.tags}</span>}
                </div>
                <Icon name="moreMenu" size={26.328} />
              </div>
            </div>
          ))}
        </Section>

        <Section icon="starOutlined" title="People with Similar Taste Also Like" subtitle="Meals chosen by people who enjoy the same dishes as you.">
          {SIMILAR.map((img, i) => (
            <MealTile key={img} label={`Meal ${i + 1}`} image={img} layout="square" size="lg" noCaption />
          ))}
        </Section>
      </div>
    </main>
  );
}

/** section-container: header (section-header-lg + sub-title 7.44px below), then the row 20px below. */
function Section({ icon, title, subtitle, children }: { icon: IconName; title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <SectionHeader size="lg" icon={<Icon name={icon} size={24} />} title={title} />
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      <div className={styles.row}>{children}</div>
    </section>
  );
}
