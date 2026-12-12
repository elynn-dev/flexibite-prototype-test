import { icons } from '../assets/icons';
import type { Feeling } from './types';

/** The review slider's five stops, left to right (Figma ".slider" state=rate-1 … rate-5), with the
 *  Figma "rating-label" state each one picks: its face-icon and its text. */
export const RATINGS: { feeling: Feeling; label: string; icon: string }[] = [
  { feeling: 'disliked', label: 'Disliked', icon: icons.faceAngry },
  { feeling: 'meh', label: 'Meh', icon: icons.faceSad },
  { feeling: 'okay', label: 'Okay', icon: icons.faceMeh },
  { feeling: 'good', label: 'Good', icon: icons.faceSmile },
  { feeling: 'love', label: 'Love it!', icon: icons.faceHappy },
];

export const ratingOf = (feeling: Feeling) => RATINGS.find((r) => r.feeling === feeling) ?? RATINGS[2];
