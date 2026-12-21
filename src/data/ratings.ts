import { icons } from '../assets/icons';
import type { Feeling } from './types';

/** The review slider's five stops, left to right (Figma ".slider" state=rate-1 … rate-5), with the
 *  Figma "rating-label" state each one picks: its face-icon (16px lg, 13px sm, as drawn in the component; 20px with the same 1.2 stroke, as the meal card's complete state sizes it) and its text. */
export const RATINGS: { feeling: Feeling; label: string; icon: string; iconSm: string; icon20: string; icon24: string }[] = [
  { feeling: 'disliked', label: 'Disliked', icon: icons.faceAngry, iconSm: icons.faceAngrySm, icon20: icons.faceAngry20, icon24: icons.faceAngry24 },
  { feeling: 'meh', label: 'Meh', icon: icons.faceSad, iconSm: icons.faceSadSm, icon20: icons.faceSad20, icon24: icons.faceSad24 },
  { feeling: 'okay', label: 'Okay', icon: icons.faceMeh, iconSm: icons.faceMehSm, icon20: icons.faceMeh20, icon24: icons.faceMeh24 },
  { feeling: 'good', label: 'Good', icon: icons.faceSmile, iconSm: icons.faceSmileSm, icon20: icons.faceSmile20, icon24: icons.faceSmile24 },
  { feeling: 'love', label: 'Love it!', icon: icons.faceHappy, iconSm: icons.faceHappySm, icon20: icons.faceHappy20, icon24: icons.faceHappy24 },
];

export const ratingOf = (feeling: Feeling) => RATINGS.find((r) => r.feeling === feeling) ?? RATINGS[2];
