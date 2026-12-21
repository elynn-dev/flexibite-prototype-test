/**
 * Cooking units and how they convert. One table for the recipe card and the pantry sheet, so an ingredient
 * is offered the same units everywhere. (What a thing is *bought* by, bag, pack, jar, stays in shopUnits.)
 */

/** Each unit: how many of it make one of the next bigger step. Families only convert inside themselves. */
const FAMILIES: Record<string, number>[] = [
  // Counted by the piece
  { whole: 1, half: 2 },
  // Spoons and cups: 1 cup = 16 tbs = 48 ts
  { cup: 1, tbs: 16, ts: 48 },
];

/** What a cup of a measured ingredient weighs (g), or a liquid's ml (240). The metric setting shows these by
 *  weight or volume; imperial adds ounces to the list. Approximate kitchen values. */
const LIQUIDS = ['milk', 'cream', 'olive-oil', 'vegetable-oil'];
const GRAMS_PER_CUP: Record<string, number> = {
  almond: 140, 'rolled-oats': 90, rice: 185, pasta: 100, sugar: 200, 'sesame-seeds': 150, kale: 65, basil: 25,
  parsley: 60, spinach: 30, mushroom: 70, 'red-cabbage': 90, prawn: 150, 'greek-yogurt': 245, butter: 227,
  'cream-cheese': 230, parmesan: 100, honey: 340, salt: 290, cumin: 110, 'curry-powder': 100, gochujang: 290,
};
const ML_PER_CUP = 240;
const G_PER_OZ = 28.35;

export type UnitSystem = 'metric' | 'imperial';
const slug = (name: string) => name.trim().toLowerCase().replace(/\s+/g, '-');

/** The units an ingredient can be shown in, the first being what it opens in. Each comes with how many of it
 *  make one of `unit` (half: 2 per whole, ts: 3 per tbs). A unit with no family (can, bunch, loaf, tray) has only
 *  itself. Metric puts g or ml first for what is measured by the cup or spoon; imperial lists its own unit
 *  first and adds oz for what has a weight. */
export function unitChoices(unit: string, system: UnitSystem = 'imperial', ingredient?: string): [name: string, perOne: number][] {
  const family = FAMILIES.find((f) => unit in f);
  if (!family) return [[unit, 1]];
  const own = family[unit];
  const same = [[unit, 1], ...Object.entries(family).filter(([u]) => u !== unit).map(([u, n]): [string, number] => [u, n / own])] as [string, number][];
  const id = ingredient ? slug(ingredient) : '';
  if (!family.cup || !id) return same;
  const liquid = LIQUIDS.includes(id);
  const grams = GRAMS_PER_CUP[id];
  if (!liquid && !grams) return same;
  // How many g (or ml) make one `unit`: a cup's worth over how many of the unit make a cup.
  const perUnit = (liquid ? ML_PER_CUP : grams) / own;
  if (system === 'metric') return [[liquid ? 'ml' : 'g', perUnit], ...same];
  // Imperial opens in cups: the cup first, then the spoons, then the rest of its own family.
  const cups = ['cup', 'tbs', 'ts'].filter((u) => u in family);
  const ordered = [...cups.map((u) => same.find(([n]) => n === u)!), ...same.filter(([n]) => !cups.includes(n))];
  return liquid ? ordered : [...ordered, ['oz', perUnit / G_PER_OZ]];
}

export const roundAmount = (n: number) => Math.round(n * 100) / 100;

/** What one of a counted unit comes to in wholes (a half is 0.5, a loaf of bread one), and how many eggs a tray holds. */
const WHOLES_PER: Record<string, number> = { whole: 1, half: 0.5, loaf: 1 };
const EGGS_PER_TRAY = 12;

/**
 * An amount of something counted, in another counted unit: 1 whole = 2 half, a loaf is one bread, a tray is
 * 12 eggs. Null when the two can't be compared (a can isn't a whole; a bunch isn't a count), so the caller
 * can leave the amount alone rather than guess. No unit means whole.
 */
export function convertCount(name: string, amount: number, from: string, to: string): number | null {
  const f = from.trim().toLowerCase() || 'whole';
  const t = to.trim().toLowerCase() || 'whole';
  if (f === t) return amount;
  const eggs = /^eggs?$/.test(name.trim().toLowerCase());
  const wholes = (unit: string): number | null => (unit === 'tray' ? (eggs ? EGGS_PER_TRAY : null) : (WHOLES_PER[unit] ?? null));
  const a = wholes(f);
  const b = wholes(t);
  if (a === null || b === null) return null;
  return Math.round(((amount * a) / b) * 100) / 100;
}
