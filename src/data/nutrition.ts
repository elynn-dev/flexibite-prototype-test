/**
 * Nutrition for every catalog ingredient, per the amount it is usually counted in: one of a thing you count,
 * a slice of bread, a spoon or cup of what is measured. Typical reference values, rounded; approximate.
 */

/** [amount, what kind, kcal, carbs g, protein g, fat g] */
type Row = [amount: string, kind: string, kcal: number, carbs: number, protein: number, fat: number];

const NUTRITION: Record<string, Row> = {
  almond: ['1 cup', 'Whole', 830, 31, 30, 72],
  apple: ['1 whole', 'Medium', 95, 25, 0, 0],
  avocado: ['1 whole', 'Medium', 240, 13, 3, 22],
  banana: ['1 whole', 'Medium', 105, 27, 1, 0],
  basil: ['1 cup', 'Leaves', 6, 1, 1, 0],
  'bell-pepper': ['1 whole', 'Medium', 31, 7, 1, 0],
  'bell-tomato': ['1 whole', 'Medium', 22, 5, 1, 0],
  bread: ['1 slice', 'Medium', 80, 15, 3, 1],
  broccoli: ['1 whole', 'Head', 200, 40, 17, 2],
  butter: ['1 tbs', 'Spoonful', 100, 0, 0, 12],
  carrot: ['1 whole', 'Medium', 25, 6, 1, 0],
  'chicken-breast': ['1 whole', 'Skinless', 280, 0, 53, 6],
  cream: ['1 cup', 'Heavy', 820, 7, 5, 88],
  'cream-cheese': ['1 tbs', 'Spoonful', 50, 1, 1, 5],
  cucumber: ['1 whole', 'Medium', 45, 11, 2, 0],
  cumin: ['1 ts', 'Ground', 8, 1, 0, 0],
  'curry-powder': ['1 tbs', 'Spoonful', 20, 4, 1, 1],
  egg: ['1 whole', 'Large', 70, 0, 6, 5],
  eggplant: ['1 whole', 'Medium', 135, 32, 5, 1],
  gochujang: ['1 tbs', 'Spoonful', 35, 7, 1, 0],
  'greek-yogurt': ['1 cup', 'Plain', 150, 9, 23, 4],
  honey: ['1 tbs', 'Spoonful', 64, 17, 0, 0],
  kale: ['1 cup', 'Chopped', 33, 6, 3, 1],
  lemon: ['1 whole', 'Medium', 17, 5, 1, 0],
  milk: ['1 cup', 'Whole milk', 150, 12, 8, 8],
  mushroom: ['1 cup', 'Sliced', 15, 2, 2, 0],
  'olive-oil': ['1 tbs', 'Spoonful', 120, 0, 0, 14],
  onion: ['1 whole', 'Medium', 44, 10, 1, 0],
  parmesan: ['1 tbs', 'Grated', 21, 0, 2, 1],
  parsley: ['1 cup', 'Chopped', 22, 4, 2, 0],
  pasta: ['1 cup', 'Dry', 370, 75, 13, 2],
  pineapple: ['1 can', 'Drained', 230, 60, 2, 0],
  prawn: ['1 cup', 'Raw', 130, 1, 30, 2],
  pumpkin: ['1 whole', 'Small', 260, 65, 10, 1],
  'red-cabbage': ['1 cup', 'Shredded', 28, 7, 1, 0],
  rice: ['1 cup', 'Dry', 675, 148, 13, 1],
  'rolled-oats': ['1 cup', 'Dry', 340, 60, 12, 6],
  salt: ['1 ts', 'Spoonful', 0, 0, 0, 0],
  'sesame-seeds': ['1 ts', 'Spoonful', 17, 1, 1, 1],
  spinach: ['1 cup', 'Raw', 7, 1, 1, 0],
  sugar: ['1 ts', 'Spoonful', 16, 4, 0, 0],
  tomato: ['1 whole', 'Medium', 22, 5, 1, 0],
  'vegetable-oil': ['1 tbs', 'Spoonful', 120, 0, 0, 14],
  'white-bread': ['1 slice', 'Medium', 75, 14, 2, 1],
};

/** The nutrition row for a pantry name ("Eggs", "Olive Oil") as [value, label] pairs. */
export function nutritionFor(name: string): [value: string, label: string][] | undefined {
  const id = name.trim().toLowerCase().replace(/\s+/g, '-');
  const row = NUTRITION[id] ?? NUTRITION[id.replace(/s$/, '')];
  if (!row) return undefined;
  const [amount, kind, kcal, carbs, protein, fat] = row;
  return [
    [amount, kind],
    [`${kcal} Kcal`, 'Total'],
    [`${carbs}g`, 'Carbs'],
    [`${protein}g`, 'Protein'],
    [`${fat}g`, 'Fat'],
  ];
}
