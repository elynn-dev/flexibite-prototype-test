import type { ReactNode } from 'react';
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

const VEGGI = { name: <>Roasted Veggi<br />Salad</>, label: 'Roasted Veggi Salad' };

export const FAVOURITES: { image: string; name: ReactNode; label: string }[] = [
  { image: favourite1, ...VEGGI },
  { image: favourite2, name: <>Butter<br />Chicken Curry</>, label: 'Butter Chicken Curry' },
  { image: favourite3, name: 'Pesto Pasta', label: 'Pesto Pasta' },
  { image: favourite4, ...VEGGI },
  { image: favourite5, ...VEGGI },
  { image: favourite6, ...VEGGI },
];

export const FAVOURITE_TAGS = '#easy#vegiterian';

export const SIMILAR = [favourite5, similar2, similar3, similar4, similar5, favourite2];
