import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { CroppedImage } from '../../components/CroppedImage';
import { Icon } from '../../components/Icon';
import { SectionHeader } from '../../components/SectionHeader';
import type { Recipe } from '../../data/types';
import { IngredientPicker } from './IngredientPicker';
import { IngredientStock } from './IngredientStock';
import { ServingSelect } from './ServingSelect';
import { StepList } from './StepList';
import styles from './RecipeBody.module.css';
import { usePlanner } from '../../state/PlannerContext';
import { mealIngredients, pantryStock, sameIngredient } from '../../data/pantryUse';
import { INGREDIENT_CATALOG } from '../../data/ingredients';
import { cookedLog, recipeCategory } from '../../data/history';
import { recipePhoto } from '../../data/recipes';
import { IngredientSheet } from '../pantry/IngredientSheet';
import { pantryItemFor } from '../pantry/pantryData';
import { usePantryEdits } from '../pantry/usePantryEdits';
import { Tabs } from '../../components/Tabs';
import { RecipeLog } from './RecipeLog';

interface RecipeBodyProps {
  recipe: Recipe;
  servings: number;
  onServings: (n: number) => void;
  /** Ingredient amounts edited for this meal, one serving's worth, by ingredient id. */
  amounts?: Record<string, number>;
  /** The need on each ingredient card is editable; the per-serving amount, or undefined to put it back. */
  onAmount?: (id: string, perServing: number | undefined) => void;
  note: string;
  onNote: (note: string) => void;
  /** Web panels: the + button's action. The phone recipe adds and swaps ingredients itself (onAmount). */
  onAddIngredient?: () => void;
  /** Shown at the end of the title row (web panel: search link). */
  titleAction?: ReactNode;
  /** Ingredient cards in the first row: 3 on the phone, 4 in the web panel (Figma serving-pantry). */
  perRow?: number;
  /**
   * lg = the wide web Create-a-plan recipe (Figma "create a plan-3"): Heading/H2 title, chip size=lg
   * (all outlined), section-header-lg, larger steps, Body/Regular 16 note.
   */
  size?: 'sm' | 'lg';
  /** Figma stock orientation for the ingredient cards: horizontal (phone) or vertical (web recipe panel,
   *  Figma serving-pantry → pantry orientation=vertical: cards 16px apart). */
  stockOrientation?: 'horizontal' | 'vertical';
  /** The web panel opened from the profile's Log: the phone's Recipe / Log tabs under the photo. */
  withLog?: boolean;
  /** Scroll to the note and put the cursor in it (web: from a note on the Notes list). */
  focusNote?: boolean;
}

/** Recipe title, tags, photo, steps, ingredients and note (Figma card-detail). */
/** Recipe ingredients show how much the pantry holds. */
export function RecipeBody({ recipe, servings, onServings, amounts, onAmount, note, onNote, onAddIngredient, titleAction, perRow = 3, size = 'sm', stockOrientation = 'horizontal', withLog, focusNote }: RecipeBodyProps) {
  const state = usePlanner();
  const { pantry } = state;
  const noteBox = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!focusNote) return;
    const box = noteBox.current;
    if (!box) return;
    box.scrollIntoView({ block: 'center' });
    box.focus({ preventScroll: true });
    box.setSelectionRange(box.value.length, box.value.length);
  }, [focusNote]);
  const category = recipeCategory(state, recipe.id);
  const { saveItem, removeItem } = usePantryEdits();
  // Phone recipe: tapping an ingredient opens its pantry sheet (the one already stored, or a new one).
  const [openIng, setOpenIng] = useState<string | null>(null);
  const canOpen = size === 'sm' && stockOrientation === 'horizontal';
  // Phone recipe: Recipe / Log tabs under the photo.
  const [tab, setTab] = useState<'recipe' | 'log'>(state.recipeTab);
  const tabbed = canOpen || !!withLog;
  const cooked = cookedLog(state.plans, recipe.id).length;
  const sheetItem = () => {
    const stored = pantry.find((p) => sameIngredient(p.name, openIng!));
    if (stored) return stored;
    const c = INGREDIENT_CATALOG.find((x) => sameIngredient(x.name, openIng!));
    if (!c) return null;
    // Not in the pantry yet: a staple opens at Out, as its card says, until the user says otherwise.
    const item = pantryItemFor(c, pantry, 'fridge');
    return item.level ? { ...item, level: 'out' as const } : item;
  };
  // Phone: ingredients can be added, swapped and taken out for this meal. A taken-out recipe ingredient is an
  // amount of 0, an added one an amount under its own id (see mealIngredients).
  const [picker, setPicker] = useState(false);
  const editable = canOpen && !!onAmount;
  // The need on each card is editable on the phone and in the web panels (amount and unit); adding and taking out stay on the phone.
  const needEditable = size === 'sm' && !!onAmount;
  const list = needEditable ? mealIngredients(recipe.id, amounts) : recipe.ingredients;
  const baseAmount = (id: string) => recipe.ingredients.find((r) => r.id === id)?.amount;
  const takeOut = (id: string) => onAmount?.(id, baseAmount(id) === undefined ? undefined : 0);
  const pick = (id: string) => {
    onAmount?.(id, baseAmount(id) === 1 ? undefined : 1);
    setPicker(false);
  };
  const stock = (ing: Recipe['ingredients'][number]) => (
    <IngredientStock
      key={ing.id}
      ingredient={ing}
      need={Math.round(ing.amount * servings * 100) / 100}
      inPantry={pantryStock(pantry, ing.name, ing.unit)}
      orientation={stockOrientation}
      onNeed={
        needEditable
          ? (n) => {
              const per = Math.round((n / servings) * 10000) / 10000;
              onAmount(ing.id, per === baseAmount(ing.id) ? undefined : per);
            }
          : undefined
      }
      onOpen={canOpen ? () => setOpenIng(ing.name) : undefined}
      onRemove={editable ? () => takeOut(ing.id) : undefined}
    />
  );
  const lg = size === 'lg';
  // A name of three words or more goes on two lines: the first two words, then the rest.
  const words = recipe.name.split(' ');
  // Rows of at most perRow cards; the rest wrap to the next row. The add button ends the last row.
  const rows: (typeof recipe.ingredients)[] = [];
  // Vertical cards (web panel) are one row that wraps to the room there is.
  const per = stockOrientation === 'vertical' ? Math.max(1, list.length) : perRow;
  for (let i = 0; i < list.length; i += per) rows.push(list.slice(i, i + per));
  if (rows.length === 0) rows.push([]);

  return (
    <>
      <div className={`${styles.head} ${lg ? styles.lg : ''}`}>
        <div className={styles.titleBlock}>
          <div className={styles.title}>
            <h1 className={lg ? 'heading-h2' : 'heading-h4'}>
              {words.length > 2 ? (
                <>
                  {words.slice(0, 2).join(' ')} <br />
                  {words.slice(2).join(' ')}
                </>
              ) : (
                recipe.name
              )}
            </h1>
            {titleAction && <span className={styles.titleAction}>{titleAction}</span>}
          </div>
          {/* Figma recipe-info: every tag is outlined, on the web as on the phone (the meal-history tag is left out when there is none) */}
          <div className={`${styles.info} hide-scrollbar`}>
            <Chip type="info" size={lg ? 'lg' : 'sm'} upperLabel={lg} label={recipe.difficulty} />
            {category && <Chip type="outline" size={lg ? 'lg' : 'sm'} upperLabel={lg} label={category} className={styles.infoChip} />}
            {recipe.info.map((t) => (
              <Chip key={t} type="outline" size={lg ? 'lg' : 'sm'} upperLabel={lg} label={t} className={styles.infoChip} />
            ))}
          </div>
        </div>
        <div className={styles.photo}>
          {recipePhoto(recipe.id) ? (
            <img src={recipePhoto(recipe.id)} alt={recipe.name} />
          ) : recipe.photo ? (
            <CroppedImage src={recipe.photo.image} crop={recipe.photo.crop} alt={recipe.name} />
          ) : (
            <img src={recipe.image} alt={recipe.name} />
          )}
          {/* Uploading a photo isn't built yet: the button has no action */}
          <Button variant="outline" size="sm" className={styles.upload} aria-label="Upload a photo">
            <Icon name="plusUpload" size={lg ? 17.143 : 13.714} />
          </Button>
        </div>
      </div>

      {tabbed && (
        <Tabs
          type="meal-idea-nav"
          className={styles.tabs}
          value={tab}
          onChange={setTab}
          items={[
            { id: 'recipe', label: 'Recipe' },
            {
              id: 'log',
              label: (
                <>
                  Log{cooked > 0 && <span className={styles.count}>({cooked})</span>}
                </>
              ),
            },
          ] as const}
        />
      )}
      {tabbed && tab === 'log' && <RecipeLog plans={state.plans} recipeId={recipe.id} />}

      <div className={`${styles.sections} ${lg ? styles.lg : ''}`} hidden={tabbed && tab === 'log'}>
        <section className={`${styles.section} ${styles.steps}`}>
          {/* Steps edit button hidden for now: trailing={<Icon name="editSteps" size={lg ? 24 : 16} />} */}
          <SectionHeader size={size} title="Steps" />
          <StepList steps={recipe.steps} size={size} />
        </section>

        <section className={styles.section}>
          <SectionHeader size={size} title="Ingredients" />
          <div className={`${styles.ingredients} ${stockOrientation === 'vertical' ? styles.verticalIngredients : ''}`}>
            <ServingSelect value={servings} onChange={onServings} />
            <div className={`${styles.pantry} hide-scrollbar`}>
              <div className={`${styles.pantryRows} ${stockOrientation === 'vertical' ? styles.verticalRows : ''}`}>
                {rows.map((row, r) => (
                  <div key={r} className={styles.pantryRow}>
                    {row.map(stock)}
                    {r === rows.length - 1 && (
                      <Button variant="default" className={styles.addIngredient} aria-label="Add ingredient" onClick={editable ? () => setPicker(true) : onAddIngredient}>
                        <Icon name="plusWhite" size={20} />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <SectionHeader size={size} title="Note" />
          <textarea
            ref={noteBox}
            className={`${styles.note} ${lg ? 'body-regular-16' : 'body-sm-regular'}`}
            placeholder="Placeholder"
            aria-label="Note"
            value={note}
            onChange={(e) => onNote(e.target.value)}
          />
        </section>
      </div>
      {picker && (
        <IngredientPicker
          title="Add an ingredient"
          taken={list.map((i) => i.id)}
          onPick={pick}
          onClose={() => setPicker(false)}
        />
      )}
      {openIng && (
        <IngredientSheet
          item={sheetItem()}
          location={sheetItem()?.location ?? 'fridge'}
          pantry={pantry}
          onClose={() => setOpenIng(null)}
          onSave={saveItem}
          onDelete={removeItem}
        />
      )}
    </>
  );
}
