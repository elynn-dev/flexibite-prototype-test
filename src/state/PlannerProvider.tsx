import { useReducer, type ReactNode } from 'react';
import { DispatchContext, StateContext } from './PlannerContext';
import { initialState, plannerReducer, type PlannerState } from './plannerReducer';

/** Holds the app state for everything inside it. plans = the meals it starts with (the web's calendar has its own). */
export function PlannerProvider({ children, plans = initialState.plans }: { children: ReactNode; plans?: PlannerState['plans'] }) {
  const [state, dispatch] = useReducer(plannerReducer, { ...initialState, plans });
  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>{children}</DispatchContext.Provider>
    </StateContext.Provider>
  );
}
