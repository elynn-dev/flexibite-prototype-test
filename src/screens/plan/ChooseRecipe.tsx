import { useState } from 'react';
import type { CSSProperties } from 'react';
import { AvailabilityChip } from '../../components/AvailabilityChip';
import { Chip } from '../../components/Chip';
import { Button } from '../../components/Button';
import { Icon, type IconName } from '../../components/Icon';
import { ListItem } from '../../components/ListItem';
import { MealRow } from '../../components/MealRow';
import { SearchDropdown } from '../../components/SearchDropdown';
import { SectionHeader } from '../../components/SectionHeader';
import { Tabs } from '../../components/Tabs';
import { prepMinutes, suits } from '../../data/avoid';
import { availability, availabilityLabel, fromYourStaples, mealIdeas, onBreak, recentMeals, usesFromPantry } from '../../data/history';
import { rushedWeekday } from '../../data/patterns';
import { WEEKDAY_NAMES } from '../../lib/dates';
import { PREP_OPTIONS, type PrepLimit } from '../../data/recipeFilters';
import { RECIPES } from '../../data/recipes';
import { RECIPE_TAGS } from '../../data/recipeTags';
import type { RecipeId } from '../../data/types';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { RecipeFilter } from './RecipeFilter';
import styles from './ChooseRecipe.module.css';

interface Choice {
  name: string;
  image: string;
  recipeId: RecipeId;
}

const choice = (id: RecipeId): Choice => ({ name: RECIPES[id].name, image: RECIPES[id].thumb, recipeId: id });

interface ChooseRecipeProps {
  /** A recipe was picked (a search row, a tile or a Use what you have card). */
  onChoose: (id: RecipeId) => void;
  /** Phone: pads itself with the page padding. Web side panel: it is padded already. */
  flush?: boolean;
  /** Height of the open search list; the phone sizes it to the screen. */
  listHeight?: number;
  /** Web: every recipe in each For you section (the phone shows the first three). */
  showAll?: boolean;
}

/**
 * Figma "Choosing dates-10/11": the search bar ("Choosing a recipe", Recent then A–Z) with the filter button, then the
 * tabs For you (Go-to, Enjoyed, Back-on-it as tiles), Use what you have (Pantry cards) and Saved. Shared by the phone's
 * plan builder and the web's Create a plan panel, so both offer the same recipes the same way.
 */
export function ChooseRecipe({ onChoose, flush, listHeight, showAll }: ChooseRecipeProps) {
  const planner = usePlanner();
  const dispatch = usePlannerDispatch();
  const { draft } = planner;
  const [query, setQuery] = useState('');
  const [filtering, setFiltering] = useState(false);
  const [prep, setPrep] = useState<PrepLimit>(null);

  const prepLabel = PREP_OPTIONS.find((o) => o.value === prep)?.label ?? 'Any';
  const q = query.trim().toLowerCase();
  const match = (c: Choice) => !q || c.name.toLowerCase().includes(q);
  const tab = draft.tab ?? 'for-you';
  // A recipe is offered when it suits the profile (allergies, dislikes, diet) and cooks within the prep time.
  const fits = (id: RecipeId) => suits(planner.profile, id) && (prep === null || (prepMinutes(id) ?? Infinity) <= prep);
  // Search: the three latest cooked, then every recipe that suits the profile, by name.
  const recent = recentMeals(planner, 3).filter((c) => fits(c)).map(choice).filter(match);
  const all = (Object.keys(RECIPES) as RecipeId[])
    .filter(fits)
    .map(choice)
    .sort((a, b) => a.name.localeCompare(b.name))
    .filter(match);
  // The filter only narrows the search; For you and Use what you have always show their sections.
  const ideas = mealIdeas({ ...planner, profile: { ...planner.profile, diet: 'No restrictions' } }, Infinity);
  // Suggestion rules (data/patterns): on a weekday often skipped for lack of time the Go-to meals go quickest
  // first (Enjoyed and Back-on-it have nothing to do with time), and after a break the Back-on-it meals lead.
  // (pendingDay: the web panel's date before its meal time is picked.)
  const rushed = rushedWeekday(planner, draft.pendingDay ? [...draft.dates, draft.pendingDay] : draft.dates);
  const pick = (ids: RecipeId[]) => (showAll ? ids : ids.slice(0, 4)); // 4 a group, as on the home shelf
  const quickest = (ids: RecipeId[]) => [...ids].sort((a, b) => (prepMinutes(a) ?? Infinity) - (prepMinutes(b) ?? Infinity));
  /** Meals picked by time say their time: it takes the first hashtag's place beside one other. */
  const tags = (id: RecipeId, timed: boolean) => {
    const minutes = prepMinutes(id);
    if (!timed || minutes === null) return RECIPE_TAGS[id];
    return [`#${minutes}mintocook`, ...RECIPE_TAGS[id].filter((t) => !t.endsWith('mintocook')).slice(0, 1)];
  };
  const forYou = [
    { icon: 'repeat', title: 'Go-to meal', subtitle: 'You choose this meal repeatedly', ids: pick(rushed === null ? ideas.goTo : quickest(ideas.goTo)) },
    { icon: 'heartSm', title: 'Enjoyed Meals', subtitle: 'You reviewed positively.', ids: pick(ideas.enjoyed) },
    { icon: 'backOnIt', title: 'Back-on-it meal', subtitle: 'Often helps you get back on track', ids: pick(ideas.backOnIt) },
  ].filter((s) => s.ids.length > 0) as { icon: IconName; title: string; subtitle: string; ids: RecipeId[] }[];
  if (onBreak(planner)) forYou.sort((a, b) => Number(b.icon === 'backOnIt') - Number(a.icon === 'backOnIt'));
  const timed = rushed === null ? undefined : forYou.find((s) => s.icon === 'repeat');
  if (timed && rushed !== null) timed.subtitle = `Quickest first, you often skip ${WEEKDAY_NAMES[rushed]}s for time`;
  const staples = fromYourStaples(planner, Infinity);

  const item = (c: Choice) => <ListItem key={c.name} label={c.name} image={c.image} onClick={() => onChoose(c.recipeId)} />;
  /** For you: Figma card container (16164:19357), a 98px photo over the name and its tags. */
  const tile = (id: RecipeId, timed: boolean) => (
    <button type="button" className={styles.tile} key={id} onClick={() => onChoose(id)}>
      <span className={styles.tilePhoto}>
        <img src={RECIPES[id].thumb} alt="" />
      </span>
      <span className={styles.tileInfo}>
        <span className={styles.tileText}>
          <span className={`${styles.tileName} label-sm-medium`}>{RECIPES[id].name}</span>
          <span className={styles.tileTags}>
            {tags(id, timed).map((t) => (
              <span key={t}>{t}</span>
            ))}
          </span>
        </span>
        <Icon name="dots" size={14} />
      </span>
    </button>
  );
  /** Use what you have: the Pantry's recipe card; tapping it picks the recipe for the plan. */
  const card = (id: RecipeId, description?: string) => {
    const a = availability(planner, id);
    return (
      <MealRow
        key={id}
        name={RECIPES[id].name}
        image={RECIPES[id].thumb}
        description={description}
        trailing={<AvailabilityChip availability={a} />}
        ariaLabel={`${RECIPES[id].name}, ${availabilityLabel(a)}`}
        onClick={() => onChoose(id)}
      />
    );
  };

  const style = { ...(flush ? { '--choose-pad': '0px' } : {}), ...(listHeight ? { '--dropdown-max-height': `${listHeight}px` } : {}) } as CSSProperties;

  return (
    <div className={styles.root} style={style}>
      <div className={styles.searchRow}>
        <SearchDropdown
          className={styles.searchArea}
          value={query}
          onChange={setQuery}
          placeholder="Choosing a recipe"
          ariaLabel="Search recipes"
          header={
            (prep !== null || planner.profile.diet !== 'No restrictions') && (
              <div className={styles.activeFilters}>
                {prep !== null && (
                  <button type="button" className={styles.activeChip} aria-label={`Prep time: ${prepLabel}. Reset`} onClick={() => setPrep(null)}>
                    <Chip size="lg" type="outline" label={prepLabel} rightIcon={<Icon name="close16" size={16} />} />
                  </button>
                )}
                {planner.profile.diet !== 'No restrictions' && (
                  <button type="button" className={styles.activeChip} aria-label={`Diet: ${planner.profile.diet}. Reset`} onClick={() => dispatch({ type: 'updateProfile', profile: { diet: 'No restrictions' } })}>
                    <Chip size="lg" type="outline" label={planner.profile.diet} rightIcon={<Icon name="close16" size={16} />} />
                  </button>
                )}
              </div>
            )
          }
          sections={[
            { title: 'Recent', items: recent.map(item) },
            { title: 'A–Z', items: all.map(item) },
          ]}
        />
        <Button
          data-filter-toggle
          variant="outline"
          className={styles.filterButton}
          aria-label={prep === null ? 'Filter recipes' : `Filter recipes, up to ${prep} minutes`}
          aria-haspopup="dialog"
          onClick={() => setFiltering((f) => !f)}
        >
          <Icon name="filter" size={20} />
        </Button>
        {filtering && <RecipeFilter side prep={prep} onPrep={setPrep} onClose={() => setFiltering(false)} />}
      </div>

      {/* The same tabs as Profile (Summary / Log / Gallery). Saved waits for bookmarks. */}
      <Tabs
        type="meal-idea-nav"
        className={styles.chooseTabs}
        value={tab}
        onChange={(id) => id !== 'saved' && dispatch({ type: 'updateDraft', draft: { tab: id } })}
        items={[
          { id: 'for-you', label: 'For you' },
          { id: 'pantry', label: 'Use what you have' },
          { id: 'saved', label: 'Saved' },
        ] as const}
      />

      {tab === 'pantry' ? (
        <div className={styles.staples}>
          {staples.length ? (
            staples.map((id) => card(id, usesFromPantry(planner, id)))
          ) : (
            <p className={`${styles.chooseEmpty} label-sm-regular`}>Add what's in your kitchen to see what you can make.</p>
          )}
        </div>
      ) : forYou.length ? (
        forYou.map((s) => (
          <section className={styles.ideaSection} key={s.title}>
            <SectionHeader className={styles.ideaHeader} icon={<Icon name={s.icon} size={16} />} title={s.title} />
            <p>{s.subtitle}</p>
            <div className={`${styles.ideaRow} ${showAll ? styles.wrap : ''} hide-scrollbar`}>{s.ids.map((id) => tile(id, s === timed))}</div>
          </section>
        ))
      ) : (
        <p className={`${styles.chooseEmpty} ${styles.staples} label-sm-regular`}>Meals you cook and rate will show up here.</p>
      )}
    </div>
  );
}
