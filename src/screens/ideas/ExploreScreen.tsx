import { SectionHeader } from '../../components/SectionHeader';
import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import { MainTabBar } from '../../components/TabBar';
import { FAVOURITES, SIMILAR, VIDEOS } from './exploreData';
import { IdeasHeader } from './IdeasHeader';
import styles from './Ideas.module.css';

/** Meal Ideas, "Explore" tab (Figma Meal Ideas-0). */
export function ExploreScreen() {
  return (
    <section className={styles.screen} aria-label="Meal Ideas, Explore">
      <div className={styles.scroll}>
        <IdeasHeader active="explore" />
        <label className={styles.search}>
          <Icon name="search" size={20} />
          <input type="text" placeholder="Find recipes" aria-label="Find recipes" />
        </label>

        <ExploreSection icon="trendingFlame" title="Trending" first>
          {VIDEOS.map((v) => (
            <div className={styles.video} key={v.title}>
              <button type="button" className={styles.tile} aria-label={v.title}>
                <img src={v.image} alt="" />
              </button>
              <div className={styles.videoInfo}>
                <span className={styles.videoTitle}>{v.title}</span>
                <Icon name="dots" size={16} />
              </div>
              <span className={styles.views}>{v.views}</span>
            </div>
          ))}
        </ExploreSection>

        <ExploreSection
          icon="heartHeader"
          title="More ways to Enjoy"
          subtitle="Discover recipes using ingredients from your go-to meals"
        >
          {FAVOURITES.map((f) => (
            <div className={`${styles.square} ${f.tight ? styles.tight : ''}`} key={f.label}>
              <button type="button" className={`${styles.tile} ${styles.squareTile}`} aria-label={f.label}>
                <img src={f.image} alt="" />
              </button>
              <div className={styles.squareInfo}>
                <span className={styles.squareName}>{f.name}</span>
                {f.tags && <span className={styles.tags}>{f.tags}</span>}
                <span className={styles.squareDots}>
                  <Icon name="dots" size={14} />
                </span>
              </div>
            </div>
          ))}
        </ExploreSection>

        <ExploreSection
          icon="starOutlined"
          title="People with Similar Taste"
          subtitle="Meals chosen by people who enjoy the same dishes as you."
        >
          {SIMILAR.map((img, i) => (
            <div className={styles.square} key={img}>
              <button type="button" className={`${styles.tile} ${styles.squareTile}`} aria-label={`Meal ${i + 1}`}>
                <img src={img} alt="" />
              </button>
            </div>
          ))}
        </ExploreSection>
      </div>
      <div className={styles.tabBar}>
        <MainTabBar active={null} />
      </div>
    </section>
  );
}

function ExploreSection({
  icon,
  title,
  subtitle,
  first,
  children,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  first?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={`${styles.exploreSection} ${first ? styles.firstSection : ''}`}>
      <SectionHeader className={styles.sectionHeader} icon={<Icon name={icon} size={16} />} title={title} />
      {subtitle && <p>{subtitle}</p>}
      <div className={`${styles.exploreRow} hide-scrollbar`}>{children}</div>
    </section>
  );
}
