import { sameIngredient } from './pantryUse';

/**
 * What a grocery item is bought by, per kind of ingredient: the first is how it's usually sold (its default
 * on the list), the rest the other ways it comes. The basket's unit dropdown offers only these.
 */
const KINDS: { units: string[]; items: string[] }[] = [
  // Fruit and vegetables, one by one or by the bag
  {
    units: ['WHOLE', 'BAG'],
    items: [
      'Apple',
      'Avocado',
      'Bell Pepper',
      'Bell Tomato',
      'Broccoli',
      'Carrot',
      'Cucumber',
      'Eggplant',
      'Lemon',
      'Onion',
      'Pumpkin',
      'Red Cabbage',
      'Tomato',
    ],
  },
  { units: ['BUNCH', 'WHOLE'], items: ['Banana'] },
  // Herbs and leaves
  { units: ['BUNCH', 'BAG'], items: ['Basil', 'Kale', 'Parsley'] },
  { units: ['BAG', 'BUNCH'], items: ['Spinach'] },
  { units: ['TRAY', 'WHOLE'], items: ['Egg'] },
  { units: ['LOAF', 'PACK'], items: ['Bread', 'White Bread'] },
  { units: ['CAN'], items: ['Pineapple'] },
  // Milk, cream and oils
  { units: ['CARTON', 'BOTTLE'], items: ['Milk', 'Cream'] },
  { units: ['BOTTLE'], items: ['Olive Oil', 'Vegetable Oil'] },
  // Spreads, sauces and spices
  { units: ['BOTTLE', 'JAR'], items: ['Honey'] },
  { units: ['JAR', 'PACK'], items: ['Gochujang', 'Cumin', 'Curry Powder'] },
  { units: ['PACK', 'JAR'], items: ['Salt'] },
  // Dry goods
  { units: ['PACK', 'BAG'], items: ['Almond', 'Rolled Oats', 'Pasta', 'Sesame Seeds', 'Mushroom'] },
  { units: ['BAG', 'PACK'], items: ['Rice', 'Sugar'] },
  // Dairy, meat and fish
  { units: ['PACK', 'TUB'], items: ['Butter', 'Parmesan'] },
  { units: ['TUB', 'PACK'], items: ['Cream Cheese', 'Greek Yogurt'] },
  { units: ['PACK', 'WHOLE'], items: ['Chicken Breast'] },
  { units: ['PACK', 'BAG'], items: ['Prawn'] },
];

/** Anything not listed comes in a pack, or one by one. */
const OTHER = ['PACK', 'WHOLE'];

/** The ways an item is bought, the usual one first. */
export function buyUnits(name: string): string[] {
  return KINDS.find((k) => k.items.some((i) => sameIngredient(i, name)))?.units ?? OTHER;
}

/** How an item is usually bought. */
export const buyUnit = (name: string) => buyUnits(name)[0];
