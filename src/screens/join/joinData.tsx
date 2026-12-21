import type { ReactNode } from 'react';
import easyMeals from '../../assets/images/group-easy-meals.jpg';
import pantryFirst from '../../assets/images/group-pantry-first.jpg';
import budgetMeals from '../../assets/images/group-budget-meals.jpg';
import mediterraneanPrep from '../../assets/images/posts/mediterranean-prep.jpg';
import tofuCurry from '../../assets/images/posts/tofu-curry.jpg';
import grilledVeggies from '../../assets/images/posts/grilled-veggies.jpg';
import peachy from '../../assets/images/posts/avatar-peachy.png';
import heyjune from '../../assets/images/posts/avatar-heyjune.png';
import noah from '../../assets/images/posts/avatar-noah.png';
import sweetApple from '../../assets/images/posts/avatar-sweet-apple.png';

/** Join-in feed content shared by the phone screen and the web panel. */
export const SOON = [
  { id: 'easy', name: 'Easy Meals', description: 'Quick meals that don’t take much effort.', image: easyMeals, when: 'In 2 days' },
  { id: 'pantry', name: 'Pantry First', description: 'Use what you have', image: pantryFirst, when: 'In a week' },
  { id: 'budget', name: 'Budget Meals', description: 'Cook well while spending less.', image: budgetMeals, when: 'In a week' },
];

/** Figma "cook-like-you": people whose way of cooking is close to yours. */
export const PEOPLE: { name: string; avatar: string; avatarBackground?: string; details: string[] }[] = [
  { name: '@heyjune', avatar: heyjune, details: ['cooks for 2', 'under 30min', 'eggs, cucumber'] },
  { name: '@sweet_apple', avatar: sweetApple, avatarBackground: '#dcc3a4', details: ['cooks for 2', 'under 20min', 'curry'] },
];

export const TAGS = ['All', 'Mediterranean Week', 'Back to Home cooking', 'Budget Meals', 'Chicken curry'];

/** Active-now feed (Figma Join-in feed → posts). */
export const POSTS: {
  name: string;
  time: string;
  avatar: string;
  avatarBackground?: string;
  image: string;
  alt: string;
  note: ReactNode;
  comments: number;
  likes?: number;
}[] = [
  {
    name: '@peachy',
    time: '3 min ago',
    avatar: peachy,
    avatarBackground: '#dcc3a4',
    image: mediterraneanPrep,
    alt: 'Mediterranean meal prep dishes',
    note: (
      <>
        Another week of Mediterranean meal prep!
        <br />
        🥗 Getting a few things ready for the week
        <br />
        ahead.
      </>
    ),
    comments: 2,
  },
  {
    name: '@heyjune',
    time: '1 day ago',
    avatar: heyjune,
    image: tofuCurry,
    alt: 'Tofu curry with rice',
    note: (
      <>
        Tofu curry for dinner tonight! Been craving
        <br />
        something warm and comforting. 🍛
      </>
    ),
    comments: 2,
    likes: 23,
  },
  {
    name: '@noah',
    time: '1 day ago',
    avatar: noah,
    image: grilledVeggies,
    alt: 'Grilled vegetables with yogurt sauce',
    note: (
      <>
        Grilled some veggies and had them with a
        <br />
        yogurt sauce. So simple, but SO good!
        <br />
        Definitely making this again.
      </>
    ),
    comments: 2,
  },
];
