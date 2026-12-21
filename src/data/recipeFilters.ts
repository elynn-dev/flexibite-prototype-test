/** Longest cook time a recipe may take; null = any. */
export type PrepLimit = number | null;

export const PREP_OPTIONS: { value: PrepLimit; label: string }[] = [
  { value: null, label: 'Any' },
  { value: 15, label: 'Up to 15 min' },
  { value: 30, label: 'Up to 30 min' },
  { value: 45, label: 'Up to 45 min' },
];

/** The diet chips in Figma's rows (17269:79683). */
export const DIET_ROWS = [
  ['No restrictions', 'Vegetarian', 'Vegan'],
  ['Pescatarian', 'Keto', 'Flexitarian'],
  ['Low-carb', 'Halal', 'Mediterranean'],
];
export const DIETS = DIET_ROWS.flat();
