import type { MealTime, Recipe, RecipeId } from './types';

import granolaImg from '../assets/images/granola-yogurt-bowl.jpg';
import granolaThumb from '../assets/images/granola-yogurt-bowl-sq.jpg';
import avocadoToastImg from '../assets/images/avocado-toast.jpg';
import friedRiceImg from '../assets/images/pineapple-fried-rice.jpg';
import chickenSaladFull from '../assets/images/baked-chicken-salad-full.jpg';
import chickenSaladImg from '../assets/images/baked-chicken-salad.jpg';
import frenchToastImg from '../assets/images/french-toast.jpg';
import skewersImg from '../assets/images/grilled-skewers.jpg';
import veggiSaladImg from '../assets/images/roasted-veggi-salad.jpg';
import pestoImg from '../assets/images/pesto-pasta.jpg';
import cucumberImg from '../assets/images/cucumber-sandwich-tall.jpg';
import bibimbapImg from '../assets/images/bibimbap.jpg';
import curryImg from '../assets/images/butter-chicken-curry.jpg';
import tomatoSoupImg from '../assets/images/tomato-soup-full.jpg';
import rainbowSaladImg from '../assets/images/rainbow-salad-full.jpg';
import shakshukaImg from '../assets/images/shakshuka.jpg';
import step1 from '../assets/images/step-1.jpg';
import step2 from '../assets/images/step-2.jpg';
import step3 from '../assets/images/step-3.jpg';
import step4 from '../assets/images/step-4.jpg';

export const RECIPES: Record<RecipeId, Recipe> = {
  'granola-yogurt-bowl': {
    id: 'granola-yogurt-bowl',
    name: 'Granola Yogurt Bowl',
    info: ['Quick meal', '5min to cook', '310kcal'],
    image: granolaImg,
    cardCrop: { width: 114, height: 133.11, left: -6.89, top: -12.16 },
    tallCrop: { width: 114, height: 133.11, left: -6.89, top: -12.16 },
    wide: { image: granolaImg },
    thumb: granolaThumb,
    steps: [],
    ingredients: [],
  },
  'avocado-toast': {
    id: 'avocado-toast',
    name: 'Avocado Toast',
    info: ['Go-to meal', '20min to cook', '234kcal'],
    image: avocadoToastImg,
    cardCrop: { width: 102.92, height: 146.97, left: -2.02, top: -33.58 },
    wide: { image: avocadoToastImg },
    thumb: avocadoToastImg,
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
    info: ['Weeknight meal', '25min to cook', '420kcal'],
    image: friedRiceImg,
    cardCrop: { width: 189.73, height: 212.16, left: -44.55, top: -66.19 },
    tallCrop: { width: 189.73, height: 212.16, left: -44.55, top: -66.19 },
    wide: { image: friedRiceImg, crop: { width: 142.19, height: 324.00, left: -18.92, top: -137.69 } },
    thumb: friedRiceImg,
    steps: [],
    ingredients: [],
  },
  'baked-chicken-salad': {
    id: 'baked-chicken-salad',
    name: 'Baked Chicken Salad',
    info: ['Go-to meal', '30min to cook', '380kcal'],
    image: chickenSaladImg,
    wide: { image: chickenSaladFull, crop: { width: 100, height: 248.16, left: 0, top: -119.18 } },
    thumb: chickenSaladImg,
    steps: [],
    ingredients: [],
  },
  // Only on the web calendar.
  'french-toast': {
    id: 'french-toast',
    name: 'French Toast',
    info: ['Go-to meal', '20min to cook', '234kcal'],
    image: frenchToastImg,
    cardCrop: { width: 238.77, height: 159.18, left: -117.34, top: -34.63 },
    wide: { image: frenchToastImg, crop: { width: 172.82, height: 189.07, left: -67.38, top: -53.11 } },
    thumb: frenchToastImg,
    steps: [],
    ingredients: [],
  },
  // Web recommendations (Figma "recipe-1:1" image styles; no 4:3 style = centred).
  'grilled-skewers': {
    id: 'grilled-skewers',
    name: 'Grilled Skewers',
    info: [],
    image: skewersImg,
    cardCrop: { width: 132.08, height: 198.11, left: -10.22, top: -82.26 },
    wide: { image: skewersImg, crop: { width: 100, height: 246.15, left: 0, top: -123.59 } },
    thumb: skewersImg,
    steps: [],
    ingredients: [],
  },
  'roasted-veggi-salad': {
    id: 'roasted-veggi-salad',
    name: 'Roasted Veggi Salad',
    info: [],
    image: veggiSaladImg,
    wide: { image: veggiSaladImg },
    thumb: veggiSaladImg,
    steps: [],
    ingredients: [],
  },
  'pesto-pasta': {
    id: 'pesto-pasta',
    name: 'Pesto Pasta',
    info: [],
    image: pestoImg,
    cardCrop: { width: 150.64, height: 225.75, left: -22.94, top: -67.39 },
    wide: { image: pestoImg },
    thumb: pestoImg,
    steps: [],
    ingredients: [],
  },
  'cucumber-sandwich': {
    id: 'cucumber-sandwich',
    name: 'Cucumber Sandwich',
    info: [],
    image: cucumberImg,
    wide: { image: cucumberImg },
    thumb: cucumberImg,
    steps: [],
    ingredients: [],
  },
  'bibimbap': {
    id: 'bibimbap',
    name: 'Bibimbap',
    info: [],
    image: bibimbapImg,
    cardCrop: { width: 170.6, height: 270.58, left: -25.55, top: -79.97 },
    wide: { image: bibimbapImg },
    thumb: bibimbapImg,
    steps: [],
    ingredients: [],
  },
  'butter-chicken-curry': {
    id: 'butter-chicken-curry',
    name: 'Butter Chicken Curry',
    info: [],
    image: curryImg,
    cardCrop: { width: 126.84, height: 190.09, left: -13.08, top: -85.02 },
    wide: { image: curryImg },
    thumb: curryImg,
    steps: [],
    ingredients: [],
  },
  'tomato-soup': {
    id: 'tomato-soup',
    name: 'Tomato Soup',
    info: [],
    image: tomatoSoupImg,
    cardCrop: { width: 134.72, height: 168.4, left: -20.33, top: -42.01 },
    wide: { image: tomatoSoupImg },
    thumb: tomatoSoupImg,
    steps: [],
    ingredients: [],
  },
  'rainbow-salad': {
    id: 'rainbow-salad',
    name: 'Rainbow Salad',
    info: [],
    image: rainbowSaladImg,
    wide: { image: rainbowSaladImg },
    thumb: rainbowSaladImg,
    steps: [],
    ingredients: [],
  },
  'shakshuka': {
    id: 'shakshuka',
    name: 'Shakshuka',
    info: [],
    image: shakshukaImg,
    cardCrop: { width: 201.49, height: 134.34, left: -101.29, top: -34.12 },
    wide: { image: shakshukaImg },
    thumb: shakshukaImg,
    steps: [],
    ingredients: [],
  },
};

/** The recipe a meal time gets when the user plans it without picking a recipe (assistant, edit). */
export const DEFAULT_RECIPE: Record<MealTime, RecipeId> = {
  breakfast: 'granola-yogurt-bowl',
  lunch: 'avocado-toast',
  dinner: 'pineapple-fried-rice',
};

/** Only Avocado Toast has a full recipe page on the phone. */
export function hasRecipePage(id: RecipeId): boolean {
  return RECIPES[id].steps.length > 0;
}
