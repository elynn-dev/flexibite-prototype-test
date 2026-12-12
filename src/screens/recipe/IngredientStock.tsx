import { TintIcon } from '../../components/Icon';
import type { RecipeIngredient } from '../../data/types';
import { ingredientPhoto } from '../../data/ingredients';
import { LEVEL_LABEL, type Stock } from '../../data/pantryUse';
import styles from './IngredientStock.module.css';

interface IngredientStockProps {
  ingredient: RecipeIngredient;
  servings: number;
  /** How many the user has in the pantry, or a staple's level (Plenty / Low / Out). */
  inPantry?: Stock;
  /** Figma "orientation": horizontal (phone recipe) or vertical (web recipe panel, 104 wide, photo on top). */
  orientation?: 'horizontal' | 'vertical';
  /** Tapping the card opens the ingredient (Figma states: hover, action, focus, disabled). */
  onOpen?: () => void;
  disabled?: boolean;
}

/** Figma "stock" (location=in-recipe, size=sm): ingredient picture, name, how much the recipe needs and how much is in the pantry. */
export function IngredientStock({ ingredient, servings, inPantry = 0, orientation = 'horizontal', onOpen, disabled }: IngredientStockProps) {
  const need = Math.round(ingredient.amount * servings * 100) / 100;
  const have = typeof inPantry === 'number' ? String(inPantry) : LEVEL_LABEL[inPantry];
  return (
    <button
      type="button"
      className={`${styles.stock} ${orientation === 'vertical' ? styles.vertical : ''}`}
      onClick={onOpen}
      disabled={disabled}
      aria-label={`${ingredient.name}: need ${need} ${ingredient.unit}, ${have.toLowerCase()} in pantry`}
    >
      {/* image-container: 82px photo (66px tall when vertical) on the ingredient colour style */}
      <span className={styles.picture}>
        {ingredientPhoto(ingredient.id) && <img src={ingredientPhoto(ingredient.id)} alt="" />}
      </span>
      <div className={styles.content}>
        <div className={styles.name}>{ingredient.name}</div>
        <div className={styles.amounts}>
          <div className={styles.need}>
            <span className="label-sm-regular">Need</span>
            <span className={styles.quantity}>
              <b>{need}</b>
              <span className="label-xs-regular">{ingredient.unit}</span>
            </span>
          </div>
          <div className={styles.pantry}>
            <TintIcon name="pantry" size={16} />
            <span className={`${styles.count} ${typeof inPantry === 'number' ? '' : styles.word}`}>{have}</span>
          </div>
        </div>
      </div>
    </button>
  );
}
