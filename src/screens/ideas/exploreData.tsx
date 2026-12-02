import type { ReactNode } from 'react';
import tomatoPasta from '../../assets/images/explore-tomato-pasta.jpg';
import wouldYouEat from '../../assets/images/explore-would-you-eat.jpg';
import roastedShrimp from '../../assets/images/explore-roasted-shrimp.jpg';
import veggieSalad from '../../assets/images/explore-veggie-salad.jpg';
import butterChicken from '../../assets/images/explore-butter-chicken.jpg';
import pestoPasta from '../../assets/images/explore-pesto-pasta.jpg';
import shakshuka from '../../assets/images/explore-shakshuka.jpg';
import similar1 from '../../assets/images/explore-similar-1.jpg';
import similar2 from '../../assets/images/explore-similar-2.jpg';
import similar3 from '../../assets/images/explore-similar-3.jpg';

/** Explore content shared by the phone screen and the web Meal Ideas page. */
export const VIDEOS = [
  { image: tomatoPasta, title: '🍅Tomato pasta #shorts #easy', views: '76k views' },
  { image: wouldYouEat, title: 'Would you eat this?😋', views: '1.1M views' },
  { image: roastedShrimp, title: 'Lazy roasted shrimp🍤', views: '121k views' },
];

export const FAVOURITES: { image: string; name: ReactNode; label: string; tags: ReactNode; tight?: boolean }[] = [
  { image: veggieSalad, name: <>Roasted Veggi<br />Salad</>, label: 'Roasted Veggi Salad', tags: '#easy#vegiterian' },
  { image: butterChicken, name: <>Butter<br />Chicken Curry</>, label: 'Butter Chicken Curry', tags: <>#30mintocook<br />#curry</> },
  { image: pestoPasta, name: 'Pesto Pasta', label: 'Pesto Pasta', tags: <>#batchcooking<br />#easy</>, tight: true },
  { image: shakshuka, name: 'Shakshuka', label: 'Shakshuka', tags: '', tight: true },
];

export const SIMILAR = [similar1, similar2, similar3];
