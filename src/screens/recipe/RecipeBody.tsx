import type { ReactNode } from 'react';
import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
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
}

/** Recipe title, tags, photo, steps, ingredients and note (Figma card-detail). */
export function RecipeBody({ recipe, servings, onServings, note, onNote, onAddIngredient, titleAction, perRow = 3 }: RecipeBodyProps) {
  const firstRow = recipe.ingredients.slice(0, perRow);
  const secondRow = recipe.ingredients.slice(perRow);

  return (
    <>
      <div className={styles.head}>
        <div className={styles.titleBlock}>
          <div className={styles.title}>
            <h1 className="heading-h4">{recipe.name}</h1>
            {titleAction}
          </div>
          {/* Figma recipe-info: the first chip is outlined, the others have no border */}
          <div className={styles.info}>
            {recipe.info.map((t, i) => (
              <Chip key={t} type="outline" label={t} className={i === 0 ? styles.infoChip : `${styles.infoChip} ${styles.plain}`} />
            ))}
          </div>
        </div>
        <div className={styles.photo}>
          <img src={recipe.image} alt={recipe.name} />
          {/* Uploading a photo isn't built yet: the button has no action */}
          <button type="button" className={styles.upload} aria-label="Upload a photo">
            <Icon name="plusUpload" size={13.714} />
          </button>
        </div>
      </div>

      <div className={styles.sections}>
        <section className={`${styles.section} ${styles.steps}`}>
          <SectionHeader title="Steps" trailing={<Icon name="editSteps" size={16} />} />
          <StepList steps={recipe.steps} />
        </section>

        <section className={styles.section}>
          <SectionHeader title="Ingredients" />
          <div className={styles.ingredients}>
            <ServingSelect value={servings} onChange={onServings} />
            <div className={`${styles.pantry} hide-scrollbar`}>
              <div className={styles.pantryRows}>
                <div className={styles.pantryRow}>
                  {firstRow.map((ing) => (
                    <IngredientStock key={ing.id} ingredient={ing} servings={servings} />
                  ))}
                </div>
                <div className={styles.pantryRow}>
                  {secondRow.map((ing) => (
                    <IngredientStock key={ing.id} ingredient={ing} servings={servings} />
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
          <SectionHeader title="Note" />
          <textarea
            className={`${styles.note} body-sm-regular`}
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
