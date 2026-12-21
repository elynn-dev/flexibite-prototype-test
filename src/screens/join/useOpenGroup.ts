import { usePlannerDispatch } from '../../state/PlannerContext';

export function useOpenGroup() {
  const dispatch = usePlannerDispatch();
  return () => dispatch({ type: 'navigate', screen: 'group' });
}
