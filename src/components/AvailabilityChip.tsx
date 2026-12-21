import type { Availability } from '../data/history';
import { Chip } from './Chip';
import { Icon } from './Icon';

/** Figma chip for what the pantry covers: Available, Needs n, or Unavailable (Meal Ideas, Pantry). */
export function AvailabilityChip({ availability: a }: { availability: Availability }) {
  return a.kind === 'available' ? (
    <Chip type="default" label="Available" />
  ) : a.kind === 'needs' ? (
    <Chip type="outline" leftIcon={<Icon name="pantryNeeds" size={16} />} label="Needs" quantity={String(a.missing)} />
  ) : (
    <Chip disabled label="Unavailable" />
  );
}

