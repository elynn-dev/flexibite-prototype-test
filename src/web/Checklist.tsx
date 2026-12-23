import { DataDisplay } from '../components/DataDisplay';
import { Icon } from '../components/Icon';
import { SectionHeader } from '../components/SectionHeader';
import { ingredientCutout } from '../data/ingredients';
import styles from './Checklist.module.css';

export type Need = [name: string, quantity: string, unit: string];

interface ChecklistProps {
  icon: 'pantry' | 'basketCart';
  title: string;
  items: Need[];
  /** 16px between the title and the items instead of 12. */
  wide?: boolean;
  /** Quantities in Text/action instead of red (Figma meal-card type=pantry hover). */
  plainQuantity?: boolean;
}

/** Figma "checklist-item-container": "You have" / "You may need" with the ingredients as 32px pills. */
export function Checklist({ icon, title, items, wide, plainQuantity }: ChecklistProps) {
  return (
    <div className={`${styles.group} ${wide ? styles.groupWide : ''}`}>
      <SectionHeader as="h3" titleStyle="label-md-medium" icon={<Icon name={icon} size={16} />} title={title} />
      <div className={`${styles.items} hide-scrollbar`}>
        {items.map(([name, quantity, unit], i) => (
          <DataDisplay
            key={`${name}-${i}`}
            type="transparent"
            pill
            image={ingredientCutout(name).src}
            imageStyle={ingredientCutout(name).crop}
            label={name}
            quantity={quantity}
            quantityClassName={plainQuantity ? undefined : styles.quantity}
            unit={unit}
          />
        ))}
      </div>
    </div>
  );
}
