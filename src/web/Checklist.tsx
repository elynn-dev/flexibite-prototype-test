import type { CSSProperties } from 'react';
import avocadoImg from '../assets/ingredients/no-bg/avocado.png';
import breadImg from '../assets/ingredients/no-bg/bread.png';
import carrotImg from '../assets/ingredients/no-bg/carrot.png';
import eggImg from '../assets/ingredients/no-bg/egg.png';
import lemonImg from '../assets/ingredients/no-bg/lemon.png';
import onionImg from '../assets/ingredients/no-bg/onion.png';
import tomatoImg from '../assets/ingredients/no-bg/tomato.png';
import { DataDisplay } from '../components/DataDisplay';
import { Icon } from '../components/Icon';
import { SectionHeader } from '../components/SectionHeader';
import styles from './Checklist.module.css';

/** Ingredient pictures ("…-no-background" image styles) with their Figma crops. */
const crop = (width: string, left: string, top: string): CSSProperties => ({ width, height: width, left, top });
const INGREDIENT: Record<string, { src: string; crop: CSSProperties }> = {
  Avocado: { src: avocadoImg, crop: crop('137.14%', '-18.6%', '-18.53%') },
  Bread: { src: breadImg, crop: crop('117.79%', '-5.49%', '-8.89%') },
  Lemon: { src: lemonImg, crop: { top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' } },
  Carrot: { src: carrotImg, crop: crop('121.77%', '-6.12%', '-7.48%') },
  Egg: { src: eggImg, crop: crop('137.74%', '-18.88%', '-14.11%') },
  Tomato: { src: tomatoImg, crop: crop('134.01%', '-17%', '-12.24%') },
  Onion: { src: onionImg, crop: crop('131.56%', '-15.81%', '-11.7%') },
};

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

/** Figma "checklist-item-container": "You have" / "You need" with the ingredients as 32px pills. */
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
            image={INGREDIENT[name].src}
            imageStyle={INGREDIENT[name].crop}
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
