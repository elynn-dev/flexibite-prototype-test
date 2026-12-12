import { useState, type ReactNode } from 'react';
import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { CroppedImage } from '../../components/CroppedImage';
import { Icon } from '../../components/Icon';
import { SectionHeader } from '../../components/SectionHeader';
import type { Recipe } from '../../data/types';
import { IngredientStock } from './IngredientStock';
import { ServingSelect } from './ServingSelect';
import { StepList } from './StepList';
import styles from './RecipeBody.module.css';
import { usePlanner } from '../../state/PlannerContext';
import { pantryStock, sameIngredient } from '../../data/pantryUse';
import { INGREDIENT_CATALOG } from '../../data/ingredients';
import { recipeCategory } from '../../data/history';
import { recipePhoto } from '../../data/recipes';
import { IngredientSheet } from '../pantry/IngredientSheet';
import { pantryItemFor } from '../pantry/pantryData';
import { usePantryEdits } from '../pantry/usePantryEdits';

interface RecipeBodyProps {
  recipe: Recipe;
  servings: number;
  onServings: (n: number) => void;
  note: string;
  onNote: (note: string) => void;
  onAddIngredient: () => void;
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
}

/** Recipe title, tags, photo, steps, ingredients and note (Figma card-detail). */
/** Recipe ingredients show how much the pantry holds. */
export function RecipeBody({ recipe, servings, onServings, note, onNote, onAddIngredient, titleAction, perRow = 3, size = 'sm', stockOrientation = 'horizontal' }: RecipeBodyProps) {
  const state = usePlanner();
  const { pantry } = state;
  const category = recipeCategory(state, recipe.id);
  const { saveItem, removeItem } = usePantryEdits();
  // Phone recipe: tapping an ingredient opens its pantry sheet (the one already stored, or a new one).
  const [openIng, setOpenIng] = useState<string | null>(null);
  const canOpen = size === 'sm' && stockOrientation === 'horizontal';
  const sheetItem = () => {
    const stored = pantry.find((p) => sameIngredient(p.name, openIng!));
    if (stored) return stored;
    const c = INGREDIENT_CATALOG.find((x) => sameIngredient(x.name, openIng!));
    if (!c) return null;
    // Not in the pantry yet: a staple opens at Out, as its card says, until the user says otherwise.
    const item = pantryItemFor(c, pantry, 'fridge');
    return item.level ? { ...item, level: 'out' as const } : item;
  };
  const stock = (ing: Recipe['ingredients'][number]) => (
    <IngredientStock
      key={ing.id}
      ingredient={ing}
      servings={servings}
      inPantry={pantryStock(pantry, ing.name, ing.unit)}
      orientation={stockOrientation}
      onOpen={canOpen ? () => setOpenIng(ing.name) : undefined}
    />
  );
  const lg = size === 'lg';
  // Rows of at most perRow cards; the rest wrap to the next row. The add button ends the last row.
  const rows: (typeof recipe.ingredients)[] = [];
  for (let i = 0; i < recipe.ingredients.length; i += perRow) rows.push(recipe.ingredients.slice(i, i + perRow));
  if (rows.length === 0) rows.push([]);

  return (
    <>
      <div className={`${styles.head} ${lg ? styles.lg : ''}`}>
        <div className={styles.titleBlock}>
          <div className={styles.title}>
            <h1 className={lg ? 'heading-h2' : 'heading-h4'}>{recipe.name}</h1>
            {titleAction && <span className={styles.titleAction}>{titleAction}</span>}
          </div>
          {/* Figma recipe-info: the meal-history tag is outlined (left out when there is none), time and kcal have no border */}
          <div className={styles.info}>
            {category && <Chip type="outline" size={lg ? 'lg' : 'sm'} upperLabel={lg} label={category} className={styles.infoChip} />}
            {recipe.info.map((t) => (
              <Chip key={t} type="outline" size={lg ? 'lg' : 'sm'} upperLabel={lg} label={t} className={lg ? styles.infoChip : `${styles.infoChip} ${styles.plain}`} />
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

      <div className={`${styles.sections} ${lg ? styles.lg : ''}`}>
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
                      <Button variant="default" className={styles.addIngredient} aria-label="Add ingredient" onClick={onAddIngredient}>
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
            className={`${styles.note} ${lg ? 'body-regular-16' : 'body-sm-regular'}`}
            placeholder="Placeholder"
            aria-label="Note"
            value={note}
            onChange={(e) => onNote(e.target.value)}
          />
        </section>
      </div>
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
