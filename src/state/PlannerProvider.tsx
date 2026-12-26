import { useEffect, useReducer, type ReactNode } from 'react';
import { DispatchContext, StateContext } from './PlannerContext';
import { initialState, plannerReducer, withMemos, type PlannerState } from './plannerReducer';

/** The parts of the state that are the user's data and survive a reload. Where they are on screen
 *  (screen, overlay, open menus, toasts) always starts fresh. */
const SAVED_KEYS = ['plans', 'servings', 'notes', 'memos', 'cart', 'pantry', 'usedIngredients', 'join', 'profile', 'nextUpDismissed', 'reviewDismissed', 'posts', 'history', 'saved', 'offers', 'postsRead'] as const;
type Saved = Pick<PlannerState, (typeof SAVED_KEYS)[number]>;

/** Bump when the saved shape changes in a way old saves can't be read as. */
const VERSION = 7; // 2: seed dates follow today; 3: last month's cooked meals on the calendar; 4: realistic past weeks; 5: meals know when they were planned; 6: three months of history; 7: hidden history of plan changes

function load(key: string): Partial<Saved> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as { version?: number; data?: Partial<Saved> };
    return parsed.version === VERSION && parsed.data ? parsed.data : {};
  } catch {
    return {};
  }
}

function save(key: string, state: PlannerState) {
  const data = Object.fromEntries(SAVED_KEYS.map((k) => [k, state[k]]));
  try {
    localStorage.setItem(key, JSON.stringify({ version: VERSION, data }));
  } catch {
    // Storage full or blocked (private mode): the app still works, it just won't remember.
  }
}

/**
 * Holds the app state for everything inside it, saved to localStorage on every change and loaded on start.
 * plans = the meals it starts with when nothing is saved (the web's calendar has its own, and its own storageKey).
 * Reset goes back to the seed data, and that is saved too.
 */
export function PlannerProvider({
  children,
  plans = initialState.plans,
  storageKey = 'flexibite-phone',
}: {
  children: ReactNode;
  plans?: PlannerState['plans'];
  storageKey?: string;
}) {
  const [state, dispatch] = useReducer(plannerReducer, undefined, () => withMemos({ ...initialState, plans, ...load(storageKey) }));

  useEffect(() => save(storageKey, state), [storageKey, state]);

  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>{children}</DispatchContext.Provider>
    </StateContext.Provider>
  );
}
