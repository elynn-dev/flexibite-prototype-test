import { Chip } from '../../components/Chip';
import { CheckboxMark } from '../../components/Controls';
import { TODAY } from '../../lib/dates';
import { dayLabel } from './groupWeek';

/** The week's cooking days, oldest first and today last, every one labelled with its date: the days cooked are
 *  grey with a disabled .checkbox, today is black until it is cooked too. Used by Check in and the notification panel. */
export function WeekDayChips({ pastDays, cookedToday, className, size }: { pastDays: string[]; cookedToday: boolean; className?: string; size?: 'sm' | 'lg' }) {
  return (
    <div className={className}>
      {[...pastDays, TODAY].map((day) =>
        day !== TODAY || cookedToday ? (
          <Chip key={day} size={size} type={day === TODAY ? 'default' : 'outline'} disabled label={dayLabel(day)} rightIcon={<CheckboxMark checked size={16} disabled />} />
        ) : (
          <Chip key={day} size={size} label={dayLabel(day)} />
        ),
      )}
    </div>
  );
}
