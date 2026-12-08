import type { ReactNode } from 'react';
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
export function RecipeBody({ recipe, servings, onServings, note, onNote, onAddIngredient, titleAction, perRow = 3, size = 'sm', stockOrientation = 'horizontal' }: RecipeBodyProps) {
  const lg = size === 'lg';
  const firstRow = recipe.ingredients.slice(0, perRow);
  const secondRow = recipe.ingredients.slice(perRow);

  return (
    <>
      <div className={`${styles.head} ${lg ? styles.lg : ''}`}>
        <div className={styles.titleBlock}>
          <div className={styles.title}>
            <h1 className={lg ? 'heading-h2' : 'heading-h4'}>{recipe.name}</h1>
            {titleAction && <span className={styles.titleAction}>{titleAction}</span>}
          </div>
          {/* Figma recipe-info: the first chip is outlined, the others have no border */}
          <div className={styles.info}>
            {recipe.info.map((t, i) => (
              <Chip key={t} type="outline" size={lg ? 'lg' : 'sm'} upperLabel={lg} label={t} className={i === 0 || lg ? styles.infoChip : `${styles.infoChip} ${styles.plain}`} />
            ))}
          </div>
        </div>
        <div className={styles.photo}>
          {recipe.photo ? <CroppedImage src={recipe.photo.image} crop={recipe.photo.crop} alt={recipe.name} /> : <img src={recipe.image} alt={recipe.name} />}
          {/* Uploading a photo isn't built yet: the button has no action */}
          <Button variant="outline" size="sm" className={styles.upload} aria-label="Upload a photo">
            <Icon name="plusUpload" size={lg ? 17.143 : 13.714} />
          </Button>
        </div>
      </div>

      <div className={`${styles.sections} ${lg ? styles.lg : ''}`}>
        <section className={`${styles.section} ${styles.steps}`}>
          <SectionHeader size={size} title="Steps" trailing={<Icon name="editSteps" size={lg ? 24 : 16} />} />
          <StepList steps={recipe.steps} size={size} />
        </section>

        <section className={styles.section}>
          <SectionHeader size={size} title="Ingredients" />
          <div className={`${styles.ingredients} ${stockOrientation === 'vertical' ? styles.verticalIngredients : ''}`}>
            <ServingSelect value={servings} onChange={onServings} />
            <div className={`${styles.pantry} hide-scrollbar`}>
              <div className={`${styles.pantryRows} ${stockOrientation === 'vertical' ? styles.verticalRows : ''}`}>
                <div className={styles.pantryRow}>
                  {firstRow.map((ing) => (
                    <IngredientStock key={ing.id} ingredient={ing} servings={servings} orientation={stockOrientation} />
                  ))}
                </div>
                <div className={styles.pantryRow}>
                  {secondRow.map((ing) => (
                    <IngredientStock key={ing.id} ingredient={ing} servings={servings} orientation={stockOrientation} />
                  ))}
                  <Button variant="default" className={styles.addIngredient} aria-label="Add ingredient" onClick={onAddIngredient}>
                    <Icon name="plusWhite" size={20} />
                  </Button>
                </div>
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
    </>
  );
}
