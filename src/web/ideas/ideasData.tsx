import favourite1 from '../../assets/images/web-favourite-1.jpg';
import favourite2 from '../../assets/images/web-favourite-2.jpg';
import favourite3 from '../../assets/images/web-favourite-3.jpg';
import favourite4 from '../../assets/images/web-favourite-4.jpg';
import favourite5 from '../../assets/images/web-favourite-5.jpg';
import favourite6 from '../../assets/images/web-favourite-6.jpg';
import similar2 from '../../assets/images/web-similar-2.jpg';
import similar3 from '../../assets/images/web-similar-3.jpg';
import similar4 from '../../assets/images/web-similar-4.jpg';
import similar5 from '../../assets/images/web-similar-5.jpg';
import trending1 from '../../assets/images/web-trending-1.jpg';
import trending2 from '../../assets/images/web-trending-2.jpg';
import trending3 from '../../assets/images/web-trending-3.jpg';
import trending4 from '../../assets/images/web-trending-4.jpg';
import trending5 from '../../assets/images/web-trending-5.jpg';

/** Content of the Figma web frame "R1 · Meal Ideas" (the phone's Explore has its own). */
export const TRENDING = [
  { image: trending1, title: 'Easy truffle  cream pasta', views: '76k views' },
  { image: trending2, title: 'Would you eat this?😋', views: '1.1M views' },
  { image: trending3, title: '🍗🥦Homemade is always better than store-bought', views: '32k views' },
  { image: trending4, title: 'This turned out really good😘🥘', views: '76k views' },
  { image: trending5, title: 'Getting ready for the week🥙', views: '222k views' },
];

/** Names and hashtags are kept as typed in Figma, line breaks included. */
export interface MealIdea {
  image: string;
  name: string;
  tags: string;
}

export const FAVOURITES: MealIdea[] = [
  { image: favourite1, name: 'Roasted Veggi\nSalad', tags: '#VeggieSalad #Healthy\nEating' },
  { image: favourite2, name: 'Butter\nChicken Curry', tags: '#IndianCuisine #Chicken\nCurry' },
  { image: favourite3, name: 'Pesto Pasta', tags: '#ItalianFood#EasyRecipes' },
  { image: favourite4, name: 'Granola Yogurt Bawl', tags: '#BreakfastIdeas' },
  { image: favourite5, name: 'Grilled Skewers', tags: '#BBQ #SkewerLovers \nGrilledFood #Foodie' },
  { image: favourite6, name: 'Cucumber Sandwich', tags: '#TeaTime #FingerFood' },
];

export const SIMILAR: MealIdea[] = [
  { image: favourite5, name: 'Grilled Skewers', tags: '#BBQ #SkewerLovers \nGrilledFood #Foodie' },
  { image: similar2, name: 'Tomato Soup', tags: '#ComfortFood #Home\nmadeSoup' },
  { image: similar3, name: 'Bibimbab', tags: '#Bibimbap #KoreanFood' },
  { image: similar4, name: 'French Toast', tags: '#FrenchToast #Eggs' },
  { image: similar5, name: 'Grilled Peach Salad with Goat Cheese', tags: '#SummerSalad #Fresh\nEats' },
  { image: favourite2, name: 'Butter Chicken Curry', tags: '#ButterChicken #Indian\nCuisine' },
];
