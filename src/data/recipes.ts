import type { Recipe, RecipeId } from './types';

// Figma Color styles recipe-3:4 / recipe-1:1 / recipe-2:1, exported from Figma (3:4 at 496 × 656,
// 1:1 at 600 × 600, 2:1 at 1380 × 652), so every card shows the styled photo without a crop.
import granolaYogurtBowlTall from '../assets/images/styled/granola-yogurt-bowl-3x4.jpg';
import granolaYogurtBowlSq from '../assets/images/styled/granola-yogurt-bowl-1x1.jpg';
import granolaYogurtBowlWide from '../assets/images/recipe-2x1/granola-yogurt-bowl.jpg';
import avocadoToastTall from '../assets/images/styled/avocado-toast-3x4.jpg';
import avocadoToastSq from '../assets/images/styled/avocado-toast-1x1.jpg';
import avocadoToastWide from '../assets/images/recipe-2x1/avocado-toast.jpg';
import pineappleFriedRiceTall from '../assets/images/styled/pineapple-fried-rice-3x4.jpg';
import pineappleFriedRiceSq from '../assets/images/styled/pineapple-fried-rice-1x1.jpg';
import pineappleFriedRiceWide from '../assets/images/recipe-2x1/pineapple-fried-rice.jpg';
import bakedChickenSaladTall from '../assets/images/styled/baked-chicken-salad-3x4.jpg';
import bakedChickenSaladSq from '../assets/images/styled/baked-chicken-salad-1x1.jpg';
import bakedChickenSaladWide from '../assets/images/recipe-2x1/baked-chicken-salad.jpg';
import frenchToastTall from '../assets/images/styled/french-toast-3x4.jpg';
import frenchToastSq from '../assets/images/styled/french-toast-1x1.jpg';
import frenchToastWide from '../assets/images/recipe-2x1/french-toast.jpg';
import grilledSkewersTall from '../assets/images/styled/grilled-skewers-3x4.jpg';
import grilledSkewersSq from '../assets/images/styled/grilled-skewers-1x1.jpg';
import grilledSkewersWide from '../assets/images/recipe-2x1/grilled-skewers.jpg';
import roastedVeggiSaladTall from '../assets/images/styled/roasted-veggi-salad-3x4.jpg';
import roastedVeggiSaladSq from '../assets/images/styled/roasted-veggi-salad-1x1.jpg';
import roastedVeggiSaladWide from '../assets/images/recipe-2x1/roasted-veggi-salad.jpg';
import pestoPastaTall from '../assets/images/styled/pesto-pasta-3x4.jpg';
import pestoPastaSq from '../assets/images/styled/pesto-pasta-1x1.jpg';
import pestoPastaWide from '../assets/images/recipe-2x1/pesto-pasta.jpg';
import cucumberSandwichTall from '../assets/images/styled/cucumber-sandwich-3x4.jpg';
import cucumberSandwichSq from '../assets/images/styled/cucumber-sandwich-1x1.jpg';
import cucumberSandwichWide from '../assets/images/recipe-2x1/cucumber-sandwich.jpg';
import bibimbapTall from '../assets/images/bibimbap.jpg';
import bibimbapSq from '../assets/images/bibimbap-sq.jpg';
import bibimbapWide from '../assets/images/recipe-2x1/bibimbap.jpg';
import butterChickenCurryTall from '../assets/images/styled/butter-chicken-curry-3x4.jpg';
import butterChickenCurrySq from '../assets/images/styled/butter-chicken-curry-1x1.jpg';
import butterChickenCurryWide from '../assets/images/recipe-2x1/butter-chicken-curry.jpg';
import tomatoSoupTall from '../assets/images/styled/tomato-soup-3x4.jpg';
import tomatoSoupSq from '../assets/images/styled/tomato-soup-1x1.jpg';
import tomatoSoupWide from '../assets/images/recipe-2x1/tomato-soup.jpg';
import rainbowSaladTall from '../assets/images/rainbow-salad-tall.jpg';
import rainbowSaladSq from '../assets/images/rainbow-salad.jpg';
import rainbowSaladWide from '../assets/images/recipe-2x1/rainbow-salad.jpg';
import shakshukaTall from '../assets/images/styled/shakshuka-3x4.jpg';
import shakshukaSq from '../assets/images/styled/shakshuka-1x1.jpg';
import shakshukaWide from '../assets/images/recipe-2x1/shakshuka.jpg';
// Placeholders for now: the main ingredient's photo, at the same three sizes. The dish photos replace these files.
import bananaOatPancakesTall from '../assets/images/styled/banana-oat-pancakes-3x4.jpg';
import bananaOatPancakesSq from '../assets/images/styled/banana-oat-pancakes-1x1.jpg';
import bananaOatPancakesWide from '../assets/images/recipe-2x1/banana-oat-pancakes.jpg';
import bakedAppleAlmondOatsTall from '../assets/images/styled/baked-apple-almond-oats-3x4.jpg';
import bakedAppleAlmondOatsSq from '../assets/images/styled/baked-apple-almond-oats-1x1.jpg';
import bakedAppleAlmondOatsWide from '../assets/images/recipe-2x1/baked-apple-almond-oats.jpg';
import kaleOmeletteTall from '../assets/images/styled/kale-omelette-3x4.jpg';
import kaleOmeletteSq from '../assets/images/styled/kale-omelette-1x1.jpg';
import kaleOmeletteWide from '../assets/images/recipe-2x1/kale-omelette.jpg';
import honeyRoastedCarrotsTall from '../assets/images/styled/honey-roasted-carrots-3x4.jpg';
import honeyRoastedCarrotsSq from '../assets/images/styled/honey-roasted-carrots-1x1.jpg';
import honeyRoastedCarrotsWide from '../assets/images/recipe-2x1/honey-roasted-carrots.jpg';
import pumpkinSoupTall from '../assets/images/styled/pumpkin-soup-3x4.jpg';
import pumpkinSoupSq from '../assets/images/styled/pumpkin-soup-1x1.jpg';
import pumpkinSoupWide from '../assets/images/recipe-2x1/pumpkin-soup.jpg';
import lemonButterPrawnsTall from '../assets/images/styled/lemon-butter-prawns-3x4.jpg';
import lemonButterPrawnsSq from '../assets/images/styled/lemon-butter-prawns-1x1.jpg';
import lemonButterPrawnsWide from '../assets/images/recipe-2x1/lemon-butter-prawns.jpg';
import step1 from '../assets/images/step-1.jpg';
import step2 from '../assets/images/step-2.jpg';
import step3 from '../assets/images/step-3.jpg';
import step4 from '../assets/images/step-4.jpg';
import friedRiceStep1 from '../assets/images/steps/pineapple-fried-rice-1.jpg';
import friedRiceStep2 from '../assets/images/steps/pineapple-fried-rice-2.jpg';
import friedRiceStep3 from '../assets/images/steps/pineapple-fried-rice-3.jpg';
import friedRiceStep4 from '../assets/images/steps/pineapple-fried-rice-4.jpg';
import granolaStep1 from '../assets/images/steps/granola-yogurt-bowl-1.jpg';
import granolaStep2 from '../assets/images/steps/granola-yogurt-bowl-2.jpg';
import granolaStep3 from '../assets/images/steps/granola-yogurt-bowl-3.jpg';
import granolaStep4 from '../assets/images/steps/granola-yogurt-bowl-4.jpg';
import chickenSaladStep1 from '../assets/images/steps/baked-chicken-salad-1.jpg';
import chickenSaladStep2 from '../assets/images/steps/baked-chicken-salad-2.jpg';
import chickenSaladStep3 from '../assets/images/steps/baked-chicken-salad-3.jpg';
import chickenSaladStep4 from '../assets/images/steps/baked-chicken-salad-4.jpg';
import frenchToastStep1 from '../assets/images/steps/french-toast-1.jpg';
import frenchToastStep2 from '../assets/images/steps/french-toast-2.jpg';
import frenchToastStep3 from '../assets/images/steps/french-toast-3.jpg';
import frenchToastStep4 from '../assets/images/steps/french-toast-4.jpg';
import tomatoSoupStep1 from '../assets/images/steps/tomato-soup-1.jpg';
import tomatoSoupStep2 from '../assets/images/steps/tomato-soup-2.jpg';
import tomatoSoupStep3 from '../assets/images/steps/tomato-soup-3.jpg';
import tomatoSoupStep4 from '../assets/images/steps/tomato-soup-4.jpg';
import pestoStep1 from '../assets/images/steps/pesto-pasta-1.jpg';
import pestoStep2 from '../assets/images/steps/pesto-pasta-2.jpg';
import pestoStep3 from '../assets/images/steps/pesto-pasta-3.jpg';
import pestoStep4 from '../assets/images/steps/pesto-pasta-4.jpg';
import skewersStep1 from '../assets/images/steps/grilled-skewers-1.jpg';
import skewersStep2 from '../assets/images/steps/grilled-skewers-2.jpg';
import skewersStep3 from '../assets/images/steps/grilled-skewers-3.jpg';
import skewersStep4 from '../assets/images/steps/grilled-skewers-4.jpg';
import veggiStep1 from '../assets/images/steps/roasted-veggi-salad-1.jpg';
import veggiStep2 from '../assets/images/steps/roasted-veggi-salad-2.jpg';
import veggiStep3 from '../assets/images/steps/roasted-veggi-salad-3.jpg';
import veggiStep4 from '../assets/images/steps/roasted-veggi-salad-4.jpg';
import cucumberStep1 from '../assets/images/steps/cucumber-sandwich-1.jpg';
import cucumberStep2 from '../assets/images/steps/cucumber-sandwich-2.jpg';
import cucumberStep3 from '../assets/images/steps/cucumber-sandwich-3.jpg';
import cucumberStep4 from '../assets/images/steps/cucumber-sandwich-4.jpg';
import bibimbapStep1 from '../assets/images/steps/bibimbap-1.jpg';
import bibimbapStep2 from '../assets/images/steps/bibimbap-2.jpg';
import bibimbapStep3 from '../assets/images/steps/bibimbap-3.jpg';
import bibimbapStep4 from '../assets/images/steps/bibimbap-4.jpg';
import curryStep1 from '../assets/images/steps/butter-chicken-curry-1.jpg';
import curryStep2 from '../assets/images/steps/butter-chicken-curry-2.jpg';
import curryStep3 from '../assets/images/steps/butter-chicken-curry-3.jpg';
import curryStep4 from '../assets/images/steps/butter-chicken-curry-4.jpg';
import curryStep5 from '../assets/images/steps/butter-chicken-curry-5.jpg';
import curryStep6 from '../assets/images/steps/butter-chicken-curry-6.jpg';
import rainbowStep1 from '../assets/images/steps/rainbow-salad-1.jpg';
import rainbowStep2 from '../assets/images/steps/rainbow-salad-2.jpg';
import rainbowStep3 from '../assets/images/steps/rainbow-salad-3.jpg';
import rainbowStep4 from '../assets/images/steps/rainbow-salad-4.jpg';
import rainbowStep5 from '../assets/images/steps/rainbow-salad-5.jpg';
import shakshukaStep1 from '../assets/images/steps/shakshuka-1.jpg';
import shakshukaStep2 from '../assets/images/steps/shakshuka-2.jpg';
import shakshukaStep3 from '../assets/images/steps/shakshuka-3.jpg';
import shakshukaStep4 from '../assets/images/steps/shakshuka-4.jpg';
import shakshukaStep5 from '../assets/images/steps/shakshuka-5.jpg';

// Step photos by file name (<recipe id>-<step number>.jpg): a step without one yet shows the plain ingredient colour.
const STEP_PHOTOS = import.meta.glob<string>('../assets/images/steps/*.jpg', { eager: true, import: 'default' });
const steps = (id: RecipeId, texts: string[]) => texts.map((text, i) => ({ text, image: STEP_PHOTOS[`../assets/images/steps/${id}-${i + 1}.jpg`] }));

export const RECIPES: Record<RecipeId, Recipe> = {
  'granola-yogurt-bowl': {
    id: 'granola-yogurt-bowl',
    name: 'Granola Yogurt Bowl',
    difficulty: 'Easy',
    info: ['5min to cook', '310kcal'],
    image: granolaYogurtBowlTall,
    wide: { image: granolaYogurtBowlWide },
    thumb: granolaYogurtBowlSq,
    steps: [
      { text: '1. Toast oats and almonds in a pan until golden', image: granolaStep1 },
      { text: '2. Stir in honey and a pinch of salt', image: granolaStep2 },
      { text: '3. Spoon Greek yogurt into a bowl', image: granolaStep3 },
      { text: '4. Top the yogurt with the granola and a drizzle of honey', image: granolaStep4 },
    ],
    ingredients: [
      { id: 'almond', name: 'Almond', amount: 0.25, unit: 'cup' },
      { id: 'rolled-oats', name: 'Rolled Oats', amount: 1, unit: 'cup' },
      { id: 'greek-yogurt', name: 'Greek Yogurt', amount: 1, unit: 'cup' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
      { id: 'honey', name: 'Honey', amount: 1, unit: 'tbs' },
    ],
  },
  'avocado-toast': {
    id: 'avocado-toast',
    name: 'Avocado Toast',
    difficulty: 'Easy',
    info: ['20min to cook', '234kcal'],
    image: avocadoToastTall,
    wide: { image: avocadoToastWide },
    thumb: avocadoToastSq,
    steps: [
      { text: '1. Mash avocado and season with a salt and olive oil', image: step1 },
      { text: '2. Cook a poached egg', image: step2 },
      { text: '3. Toast a piece of bread until golden', image: step3 },
      { text: '4. Spread avocado on toast, add the egg on top', image: step4 },
    ],
    ingredients: [
      { id: 'avocado', name: 'Avocado', amount: 1, unit: 'whole' },
      { id: 'bread', name: 'Bread', amount: 1, unit: 'whole' },
      { id: 'egg', name: 'Egg', amount: 2, unit: 'whole' },
      { id: 'olive-oil', name: 'Olive Oil', amount: 1, unit: 'tbs' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
    ],
  },
  'pineapple-fried-rice': {
    id: 'pineapple-fried-rice',
    name: 'Pineapple Fried Rice',
    difficulty: 'Medium',
    info: ['25min to cook', '420kcal'],
    image: pineappleFriedRiceTall,
    wide: { image: pineappleFriedRiceWide },
    thumb: pineappleFriedRiceSq,
    steps: [
      { text: '1. Dice the onion, carrot and pineapple', image: friedRiceStep1 },
      { text: '2. Fry the prawns in oil until pink', image: friedRiceStep2 },
      { text: '3. Add the vegetables and cooked rice, stir-fry for 5 minutes', image: friedRiceStep3 },
      { text: '4. Fold in the pineapple and serve hot', image: friedRiceStep4 },
    ],
    ingredients: [
      { id: 'pineapple', name: 'Pineapple', amount: 1, unit: 'can' },
      { id: 'carrot', name: 'Carrot', amount: 1, unit: 'whole' },
      { id: 'onion', name: 'Onion', amount: 1, unit: 'Half' },
      { id: 'prawn', name: 'Prawn', amount: 1, unit: 'cup' },
      { id: 'vegetable-oil', name: 'Vegetable Oil', amount: 1, unit: 'tbs' },
    ],
  },
  'baked-chicken-salad': {
    id: 'baked-chicken-salad',
    name: 'Baked Chicken Salad',
    difficulty: 'Medium',
    info: ['30min to cook', '380kcal'],
    image: bakedChickenSaladTall,
    wide: { image: bakedChickenSaladWide },
    thumb: bakedChickenSaladSq,
    steps: [
      { text: '1. Season the chicken with olive oil and bake for 20 minutes', image: chickenSaladStep1 },
      { text: '2. Slice the avocado and tomatoes', image: chickenSaladStep2 },
      { text: '3. Toss the kale with a little olive oil', image: chickenSaladStep3 },
      { text: '4. Slice the chicken and lay it on the salad', image: chickenSaladStep4 },
    ],
    ingredients: [
      { id: 'avocado', name: 'Avocado', amount: 1, unit: 'whole' },
      { id: 'chicken-breast', name: 'Chicken Breast', amount: 1, unit: 'whole' },
      { id: 'bell-tomato', name: 'Bell Tomato', amount: 2, unit: 'whole' },
      { id: 'kale', name: 'Kale', amount: 1, unit: 'ts' },
      { id: 'olive-oil', name: 'Olive Oil', amount: 1, unit: 'tbs' },
    ],
  },
  // Only on the web calendar.
  'french-toast': {
    id: 'french-toast',
    name: 'French Toast',
    difficulty: 'Easy',
    info: ['15min to cook', '350kcal'],
    image: frenchToastTall,
    wide: { image: frenchToastWide },
    thumb: frenchToastSq,
    steps: [
      { text: '1. Whisk egg, milk, sugar and a pinch of salt', image: frenchToastStep1 },
      { text: '2. Soak the bread in the egg mix', image: frenchToastStep2 },
      { text: '3. Fry the bread in butter until golden on both sides', image: frenchToastStep3 },
      { text: '4. Stack on a plate and serve warm', image: frenchToastStep4 },
    ],
    ingredients: [
      { id: 'white-bread', name: 'White Bread', amount: 2, unit: 'Pieces' },
      { id: 'egg', name: 'Egg', amount: 1, unit: 'whole' },
      { id: 'milk', name: 'Milk', amount: 1, unit: 'cup' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
      { id: 'butter', name: 'Butter', amount: 1, unit: 'tbs' },
      { id: 'sugar', name: 'Sugar', amount: 1, unit: 'ts' },
    ],
  },
  // Web recommendations (Figma "recipe-1:1" image styles; no 4:3 style = centred).
  'grilled-skewers': {
    id: 'grilled-skewers',
    name: 'Grilled Skewers',
    difficulty: 'Medium',
    info: ['25min to cook', '320kcal'],
    image: grilledSkewersTall,
    wide: { image: grilledSkewersWide },
    thumb: grilledSkewersSq,
    steps: [
      { text: '1. Cut the chicken, pepper and onion into chunks', image: skewersStep1 },
      { text: '2. Toss everything with olive oil and salt', image: skewersStep2 },
      { text: '3. Thread the pieces onto skewers', image: skewersStep3 },
      { text: '4. Grill for 10 minutes, turning until charred', image: skewersStep4 },
    ],
    ingredients: [
      { id: 'chicken-breast', name: 'Chicken Breast', amount: 1, unit: 'whole' },
      { id: 'bell-pepper', name: 'Bell Pepper', amount: 1, unit: 'whole' },
      { id: 'onion', name: 'Onion', amount: 1, unit: 'whole' },
      { id: 'olive-oil', name: 'Olive Oil', amount: 1, unit: 'tbs' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
    ],
  },
  'roasted-veggi-salad': {
    id: 'roasted-veggi-salad',
    name: 'Roasted Veggi Salad',
    difficulty: 'Easy',
    info: ['40min to cook', '260kcal'],
    image: roastedVeggiSaladTall,
    wide: { image: roastedVeggiSaladWide },
    thumb: roastedVeggiSaladSq,
    steps: [
      { text: '1. Cut the pumpkin, eggplant, carrots and broccoli into chunks', image: veggiStep1 },
      { text: '2. Toss with olive oil and salt on a tray', image: veggiStep2 },
      { text: '3. Roast for 30 minutes until golden', image: veggiStep3 },
      { text: '4. Pile into a bowl with shredded red cabbage and sliced bell pepper', image: veggiStep4 },
    ],
    ingredients: [
      { id: 'pumpkin', name: 'Pumpkin', amount: 1, unit: 'whole' },
      { id: 'eggplant', name: 'Eggplant', amount: 1, unit: 'whole' },
      { id: 'broccoli', name: 'Broccoli', amount: 1, unit: 'whole' },
      { id: 'carrot', name: 'Carrot', amount: 2, unit: 'whole' },
      { id: 'bell-pepper', name: 'Bell Pepper', amount: 1, unit: 'whole' },
      { id: 'red-cabbage', name: 'Red Cabbage', amount: 1, unit: 'cup' },
      { id: 'olive-oil', name: 'Olive Oil', amount: 2, unit: 'tbs' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
    ],
  },
  'pesto-pasta': {
    id: 'pesto-pasta',
    name: 'Pesto Pasta',
    difficulty: 'Easy',
    info: ['15min to cook', '520kcal'],
    image: pestoPastaTall,
    wide: { image: pestoPastaWide },
    thumb: pestoPastaSq,
    steps: [
      { text: '1. Boil the pasta in salted water', image: pestoStep1 },
      { text: '2. Blend basil, parmesan and olive oil into a pesto', image: pestoStep2 },
      { text: '3. Drain the pasta, keeping a little water', image: pestoStep3 },
      { text: '4. Stir the pesto through the pasta', image: pestoStep4 },
    ],
    ingredients: [
      { id: 'pasta', name: 'Pasta', amount: 1, unit: 'cup' },
      { id: 'basil', name: 'Basil', amount: 1, unit: 'cup' },
      { id: 'parmesan', name: 'Parmesan', amount: 2, unit: 'tbs' },
      { id: 'olive-oil', name: 'Olive Oil', amount: 3, unit: 'tbs' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
    ],
  },
  'cucumber-sandwich': {
    id: 'cucumber-sandwich',
    name: 'Cucumber Sandwich',
    difficulty: 'Easy',
    info: ['10min to cook', '280kcal'],
    image: cucumberSandwichTall,
    wide: { image: cucumberSandwichWide },
    thumb: cucumberSandwichSq,
    steps: [
      { text: '1. Slice the cucumber thinly', image: cucumberStep1 },
      { text: '2. Mix cream cheese with lemon juice and salt', image: cucumberStep2 },
      { text: '3. Spread the cream cheese on both slices of bread', image: cucumberStep3 },
      { text: '4. Layer the cucumber, close and cut into halves', image: cucumberStep4 },
    ],
    ingredients: [
      { id: 'bread', name: 'Bread', amount: 2, unit: 'whole' },
      { id: 'cucumber', name: 'Cucumber', amount: 1, unit: 'whole' },
      { id: 'cream-cheese', name: 'Cream Cheese', amount: 2, unit: 'tbs' },
      { id: 'lemon', name: 'Lemon', amount: 1, unit: 'whole' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
    ],
  },
  'bibimbap': {
    id: 'bibimbap',
    name: 'Bibimbap',
    difficulty: 'Hard',
    info: ['30min to cook', '560kcal'],
    image: bibimbapTall,
    wide: { image: bibimbapWide },
    thumb: bibimbapSq,
    steps: [
      { text: '1. Cook the rice and put it in a bowl', image: bibimbapStep1 },
      { text: '2. Fry the carrot, spinach and mushrooms separately', image: bibimbapStep2 },
      { text: '3. Fry an egg, sunny side up', image: bibimbapStep3 },
      { text: '4. Arrange the vegetables and egg on the rice, add gochujang', image: bibimbapStep4 },
    ],
    ingredients: [
      { id: 'rice', name: 'Rice', amount: 1, unit: 'cup' },
      { id: 'egg', name: 'Egg', amount: 1, unit: 'whole' },
      { id: 'carrot', name: 'Carrot', amount: 1, unit: 'whole' },
      { id: 'spinach', name: 'Spinach', amount: 1, unit: 'cup' },
      { id: 'mushroom', name: 'Mushroom', amount: 1, unit: 'cup' },
      { id: 'gochujang', name: 'Gochujang', amount: 1, unit: 'tbs' },
    ],
  },
  'butter-chicken-curry': {
    id: 'butter-chicken-curry',
    name: 'Butter Chicken Curry',
    difficulty: 'Hard',
    info: ['40min to cook', '610kcal'],
    image: butterChickenCurryTall,
    wide: { image: butterChickenCurryWide },
    thumb: butterChickenCurrySq,
    steps: [
      { text: '1. Cut the chicken into pieces and brown in butter, then set aside', image: curryStep1 },
      { text: '2. Soften the onion in the same pan', image: curryStep2 },
      { text: '3. Stir in the curry powder and cook for 1 minute', image: curryStep3 },
      { text: '4. Add chopped tomatoes and simmer for 10 minutes', image: curryStep4 },
      { text: '5. Stir in the cream and the chicken, simmer until thick', image: curryStep5 },
      { text: '6. Serve with rice', image: curryStep6 },
    ],
    ingredients: [
      { id: 'chicken-breast', name: 'Chicken Breast', amount: 2, unit: 'whole' },
      { id: 'tomato', name: 'Tomato', amount: 2, unit: 'whole' },
      { id: 'onion', name: 'Onion', amount: 1, unit: 'whole' },
      { id: 'butter', name: 'Butter', amount: 2, unit: 'tbs' },
      { id: 'cream', name: 'Cream', amount: 1, unit: 'cup' },
      { id: 'curry-powder', name: 'Curry Powder', amount: 2, unit: 'tbs' },
      { id: 'rice', name: 'Rice', amount: 1, unit: 'cup' },
    ],
  },
  'tomato-soup': {
    id: 'tomato-soup',
    name: 'Tomato Soup',
    difficulty: 'Easy',
    info: ['25min to cook', '180kcal'],
    image: tomatoSoupTall,
    wide: { image: tomatoSoupWide },
    thumb: tomatoSoupSq,
    steps: [
      { text: '1. Chop the tomatoes and onion', image: tomatoSoupStep1 },
      { text: '2. Soften the onion in olive oil', image: tomatoSoupStep2 },
      { text: '3. Add the tomatoes and a pinch of salt, simmer for 15 minutes and blend', image: tomatoSoupStep3 },
      { text: '4. Pour into a bowl and swirl in the cream', image: tomatoSoupStep4 },
    ],
    ingredients: [
      { id: 'tomato', name: 'Tomato', amount: 4, unit: 'whole' },
      { id: 'onion', name: 'Onion', amount: 1, unit: 'whole' },
      { id: 'olive-oil', name: 'Olive Oil', amount: 1, unit: 'tbs' },
      { id: 'cream', name: 'Cream', amount: 1, unit: 'tbs' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
    ],
  },
  'rainbow-salad': {
    id: 'rainbow-salad',
    name: 'Rainbow Salad',
    difficulty: 'Medium',
    info: ['10min to cook', '150kcal'],
    image: rainbowSaladTall,
    wide: { image: rainbowSaladWide },
    thumb: rainbowSaladSq,
    steps: [
      { text: '1. Brush the chicken with olive oil and salt, grill for 12 minutes, then cut into chunks', image: rainbowStep1 },
      { text: '2. Shred the carrot and red cabbage', image: rainbowStep2 },
      { text: '3. Slice the pepper and apple thinly', image: rainbowStep3 },
      { text: '4. Whisk lemon juice, olive oil and a pinch of salt', image: rainbowStep4 },
      { text: '5. Toss the vegetables with the dressing, top with the chicken and sesame seeds', image: rainbowStep5 },
    ],
    ingredients: [
      { id: 'chicken-breast', name: 'Chicken Breast', amount: 1, unit: 'whole' },
      { id: 'carrot', name: 'Carrot', amount: 1, unit: 'whole' },
      { id: 'bell-pepper', name: 'Bell Pepper', amount: 1, unit: 'whole' },
      { id: 'red-cabbage', name: 'Red Cabbage', amount: 1, unit: 'cup' },
      { id: 'apple', name: 'Apple', amount: 1, unit: 'whole' },
      { id: 'lemon', name: 'Lemon', amount: 1, unit: 'whole' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
      { id: 'olive-oil', name: 'Olive Oil', amount: 2, unit: 'tbs' },
      { id: 'sesame-seeds', name: 'Sesame Seeds', amount: 1, unit: 'ts' },
    ],
  },
  'shakshuka': {
    id: 'shakshuka',
    name: 'Shakshuka',
    difficulty: 'Medium',
    info: ['25min to cook', '290kcal'],
    image: shakshukaTall,
    wide: { image: shakshukaWide },
    thumb: shakshukaSq,
    steps: [
      { text: '1. Soften the onion and pepper in olive oil', image: shakshukaStep1 },
      { text: '2. Stir in the cumin and a pinch of salt, add chopped tomatoes and simmer into a sauce', image: shakshukaStep2 },
      { text: '3. Make two wells and crack an egg into each', image: shakshukaStep3 },
      { text: '4. Cover and cook until the eggs are set', image: shakshukaStep4 },
      { text: '5. Scatter with chopped parsley and serve in the pan', image: shakshukaStep5 },
    ],
    ingredients: [
      { id: 'tomato', name: 'Tomato', amount: 3, unit: 'whole' },
      { id: 'onion', name: 'Onion', amount: 1, unit: 'whole' },
      { id: 'bell-pepper', name: 'Bell Pepper', amount: 1, unit: 'whole' },
      { id: 'egg', name: 'Egg', amount: 2, unit: 'whole' },
      { id: 'olive-oil', name: 'Olive Oil', amount: 1, unit: 'tbs' },
      { id: 'cumin', name: 'Cumin', amount: 1, unit: 'ts' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
      { id: 'parsley', name: 'Parsley', amount: 1, unit: 'cup' },
    ],
  },
  'banana-oat-pancakes': {
    id: 'banana-oat-pancakes',
    name: 'Banana Oat Pancakes',
    difficulty: 'Easy',
    info: ['15min to cook', '480kcal'],
    image: bananaOatPancakesTall,
    wide: { image: bananaOatPancakesWide },
    thumb: bananaOatPancakesSq,
    steps: steps('banana-oat-pancakes', [
      '1. Blend the oats into a fine flour',
      '2. Mash the banana, then whisk in the egg, milk and oat flour',
      '3. Cook small pancakes in the butter, 2 minutes on each side',
      '4. Stack the pancakes and serve warm',
    ]),
    ingredients: [
      { id: 'banana', name: 'Banana', amount: 1, unit: 'whole' },
      { id: 'rolled-oats', name: 'Rolled Oats', amount: 0.5, unit: 'cup' },
      { id: 'egg', name: 'Egg', amount: 1, unit: 'whole' },
      { id: 'milk', name: 'Milk', amount: 0.25, unit: 'cup' },
      { id: 'butter', name: 'Butter', amount: 1, unit: 'tbs' },
    ],
  },
  'baked-apple-almond-oats': {
    id: 'baked-apple-almond-oats',
    name: 'Baked Apple Almond Oats',
    difficulty: 'Medium',
    info: ['35min to cook', '680kcal'],
    image: bakedAppleAlmondOatsTall,
    wide: { image: bakedAppleAlmondOatsWide },
    thumb: bakedAppleAlmondOatsSq,
    steps: steps('baked-apple-almond-oats', [
      '1. Mix the oats with the milk, egg and half of the honey',
      '2. Dice the apple, stir most of it in and pour into a baking dish',
      '3. Top with the rest of the apple and the almonds',
      '4. Bake for 25 minutes, then drizzle with the rest of the honey',
    ]),
    ingredients: [
      { id: 'rolled-oats', name: 'Rolled Oats', amount: 0.5, unit: 'cup' },
      { id: 'milk', name: 'Milk', amount: 0.5, unit: 'cup' },
      { id: 'egg', name: 'Egg', amount: 1, unit: 'whole' },
      { id: 'apple', name: 'Apple', amount: 1, unit: 'whole' },
      { id: 'honey', name: 'Honey', amount: 1, unit: 'tbs' },
      { id: 'almond', name: 'Almond', amount: 0.25, unit: 'cup' },
    ],
  },
  // The id says kale because it was first written that way; the photo is spinach, so the dish is too.
  'kale-omelette': {
    id: 'kale-omelette',
    name: 'Spinach Omelette',
    difficulty: 'Easy',
    info: ['25min to cook', '330kcal'],
    image: kaleOmeletteTall,
    wide: { image: kaleOmeletteWide },
    thumb: kaleOmeletteSq,
    steps: steps('kale-omelette', [
      '1. Boil the carrots until soft, mash with half of the butter',
      '2. Fry the mushrooms and tomato in the rest, add the spinach',
      '3. Whisk the eggs with a pinch of salt, cook until almost set',
      '4. Fill and fold the omelette, serve with the carrot mash',
    ]),
    ingredients: [
      { id: 'egg', name: 'Egg', amount: 2, unit: 'whole' },
      { id: 'spinach', name: 'Spinach', amount: 1, unit: 'cup' },
      { id: 'mushroom', name: 'Mushroom', amount: 1, unit: 'cup' },
      { id: 'bell-tomato', name: 'Bell Tomato', amount: 1, unit: 'whole' },
      { id: 'carrot', name: 'Carrot', amount: 2, unit: 'whole' },
      { id: 'butter', name: 'Butter', amount: 1, unit: 'tbs' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
    ],
  },
  'honey-roasted-carrots': {
    id: 'honey-roasted-carrots',
    name: 'Honey Roasted Carrots',
    difficulty: 'Medium',
    info: ['35min to cook', '560kcal'],
    image: honeyRoastedCarrotsTall,
    wide: { image: honeyRoastedCarrotsWide },
    thumb: honeyRoastedCarrotsSq,
    steps: steps('honey-roasted-carrots', [
      '1. Halve the carrots, toss with olive oil, honey and a pinch of salt',
      '2. Roast for 25 minutes, turning once, until soft and caramelised',
      '3. Stir the lemon juice and a pinch of salt into the yogurt',
      '4. Toast the almonds in a dry pan and chop them',
      '5. Spread the yogurt on a plate, add the carrots and almonds',
    ]),
    ingredients: [
      { id: 'carrot', name: 'Carrot', amount: 3, unit: 'whole' },
      { id: 'honey', name: 'Honey', amount: 1, unit: 'tbs' },
      { id: 'olive-oil', name: 'Olive Oil', amount: 1, unit: 'tbs' },
      { id: 'greek-yogurt', name: 'Greek Yogurt', amount: 0.5, unit: 'cup' },
      { id: 'lemon', name: 'Lemon', amount: 1, unit: 'whole' },
      { id: 'almond', name: 'Almond', amount: 0.25, unit: 'cup' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
    ],
  },
  'pumpkin-soup': {
    id: 'pumpkin-soup',
    name: 'Pumpkin Soup',
    difficulty: 'Easy',
    info: ['30min to cook', '550kcal'],
    image: pumpkinSoupTall,
    wide: { image: pumpkinSoupWide },
    thumb: pumpkinSoupSq,
    steps: steps('pumpkin-soup', [
      '1. Peel and cube the pumpkin, and chop the onion',
      '2. Soften the onion in the butter',
      '3. Add the pumpkin, salt and water to cover, simmer 15 minutes',
      '4. Blend until smooth and stir in the milk',
    ]),
    ingredients: [
      { id: 'pumpkin', name: 'Pumpkin', amount: 1, unit: 'whole' },
      { id: 'onion', name: 'Onion', amount: 1, unit: 'whole' },
      { id: 'butter', name: 'Butter', amount: 1, unit: 'tbs' },
      { id: 'milk', name: 'Milk', amount: 1, unit: 'cup' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
    ],
  },
  'lemon-butter-prawns': {
    id: 'lemon-butter-prawns',
    name: 'Lemon Butter Prawns',
    difficulty: 'Easy',
    info: ['15min to cook', '470kcal'],
    image: lemonButterPrawnsTall,
    wide: { image: lemonButterPrawnsWide },
    thumb: lemonButterPrawnsSq,
    steps: steps('lemon-butter-prawns', [
      '1. Pat the prawns dry and season with salt',
      '2. Sear them in olive oil for 2 minutes on each side',
      '3. Add the butter and lemon juice, spoon over the prawns',
    ]),
    ingredients: [
      { id: 'prawn', name: 'Prawn', amount: 1, unit: 'cup' },
      { id: 'butter', name: 'Butter', amount: 2, unit: 'tbs' },
      { id: 'lemon', name: 'Lemon', amount: 1, unit: 'whole' },
      { id: 'olive-oil', name: 'Olive Oil', amount: 1, unit: 'tbs' },
      { id: 'salt', name: 'Salt', amount: 1, unit: 'ts' },
    ],
  },
};

/** Only Avocado Toast has a full recipe page on the phone. */
// Figma Color styles → recipe-2:1: each recipe's photo as cropped for recipe-image-container (345 × 163), exported at 4×.
const PHOTOS_2X1 = import.meta.glob<string>('../assets/images/recipe-2x1/*.jpg', { eager: true, import: 'default' });

/** The recipe page photo (Figma image style recipe-2:1). */
export function recipePhoto(id: RecipeId): string | undefined {
  return PHOTOS_2X1[`../assets/images/recipe-2x1/${id}.jpg`];
}

export function hasRecipePage(id: RecipeId): boolean {
  return RECIPES[id].steps.length > 0;
}
