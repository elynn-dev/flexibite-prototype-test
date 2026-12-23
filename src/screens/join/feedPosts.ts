import { isValidElement, type ReactNode } from 'react';
import avatarFemale from '../../assets/profile/avatar-female-02.png';
import avatarMale from '../../assets/profile/avatar-male-02.jpg';
import tomatoSoup from '../../assets/images/tomato-soup.jpg';
import { RECIPES } from '../../data/recipes';
import type { GroupPost } from '../../data/types';
import type { PlannerState } from '../../state/plannerReducer';
import { POSTS } from './joinData';

/** A post in the group feed, with everything both the feed and Profile → Saved need to show it. */
export interface FeedPost {
  id: string;
  name: string;
  avatar?: string;
  avatarBackground?: string;
  /** "3 min ago": set for the example post, worked out from `at` for the user's own. */
  time?: string;
  at?: number;
  image?: string;
  imageAlt: string;
  note: ReactNode;
  comments: number;
  likes?: number;
}

/** A post's note as one line of text (its line breaks become spaces), for a list. */
export function plainNote(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(plainNote).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return node.type === 'br' ? ' ' : plainNote(node.props.children);
  return '';
}

export const DEMO_POST_ID = 'demo-tomato-soup';

/** The id a Join-in feed post is saved under. */
export const joinPostId = (name: string) => `join-${name}`;

/** The example post from the Figma group feed. */
const DEMO_POST: FeedPost = {
  id: DEMO_POST_ID,
  name: 'foodie_24',
  avatar: avatarMale,
  time: '3 min ago',
  image: tomatoSoup,
  imageAlt: 'Tomato soup with bread',
  note: 'I made tomato soup today!',
  comments: 2,
  likes: 24,
};

function ownPost(p: GroupPost, name: string): FeedPost {
  return {
    id: p.id,
    name,
    avatar: avatarFemale,
    avatarBackground: '#dcc3a4',
    at: p.at,
    image: p.photo ?? (p.recipeId ? RECIPES[p.recipeId].thumb : undefined),
    imageAlt: p.recipeId ? RECIPES[p.recipeId].name : 'Photo',
    note: p.note ?? (p.recipeId ? `I made ${RECIPES[p.recipeId].name}!` : ''),
    comments: 0,
  };
}

/** The user's own posts to General, newest first: they lead the Join-in feed. */
export function generalPosts(state: Pick<PlannerState, 'posts' | 'profile'>): FeedPost[] {
  return state.posts.filter((p) => p.group === 'general').map((p) => ownPost(p, state.profile.name));
}

/** "Just now" / "5 min ago" for a post the user made. */
export function ago(at: number) {
  const min = Math.max(0, Math.round((Date.now() - at) / 60000));
  return min < 1 ? 'Just now' : `${min} min ago`;
}

/** Every post in the group feed, newest first: the meals the user shared, then the example post. */
export function feedPosts(state: Pick<PlannerState, 'posts' | 'profile'>): FeedPost[] {
  const mine = state.posts.filter((p) => p.group !== 'general').map((p) => ownPost(p, state.profile.name));
  const join = POSTS.map((p) => ({
    id: joinPostId(p.name),
    name: p.name,
    avatar: p.avatar,
    avatarBackground: p.avatarBackground,
    time: p.time,
    image: p.image,
    imageAlt: p.alt,
    note: p.note,
    comments: p.comments,
    likes: p.likes,
  }));
  return [...mine, DEMO_POST, ...join];
}
