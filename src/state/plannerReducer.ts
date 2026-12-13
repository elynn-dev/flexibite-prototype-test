import { INITIAL_PANTRY, INITIAL_USED } from '../data/pantry';
import { RECIPES } from '../data/recipes';
import { MEAL_TIMES } from '../data/types';
import type {
  CartItem,
  DayKey,
  Feeling,
  MealTime,
  PantryItem,
  PlanEntry,
  PlannedMeal,
  RecipeId,
  Toast,
  UsedIngredient,
} from '../data/types';
import { PLANS } from '../data/plans';
import { addUsed, mealUse, removeUsed } from '../data/pantryUse';
import { TODAY, shortLabel } from '../lib/dates';

export type Screen =
  | 'home'
  | 'recipe'
  | 'edit'
  | 'build' // step 2: pick a recipe
  | 'summary' // step 3: review and add
  | 'ideas'
  | 'explore'
  | 'pantry'
  | 'join'
  | 'group'
  | 'profile' // Profile – Your month
  | 'profileSettings' // Profile (Preferences list)
  | 'profileDiet' // Diet & preferences
  | 'profileAllergies';

/** Things that slide over the current screen. */
export type Overlay = 'assistant' | 'cart' | null;

/** A plan being made in the Create-a-plan flow (choose → build → summary). */
export interface PlanDraft {
  dates: DayKey[];
  /** Meal types picked per date. A date with none counts as lunch. */
  types: Record<DayKey, MealTime[]>;
  recipeId: RecipeId | null;
  /** "day|meal" rows removed on the summary screen. */
  removedRows: string[];
  /** Ingredient names removed from "You may need". */
  removedNeeds: string[];
}

export interface JoinState {
  reminders: Record<string, boolean>;
  /** Check-in boxes: [lunch, dinner]. */
  checked: [boolean, boolean];
  /** Today's check-in is complete. */
  done: boolean;
}

/** The user's profile (Figma Profile → Preferences). */
export interface UserProfile {
  name: string;
  email: string;
  householdSize: number;
  diet: string;
  dislikes: string[];
  allergies: string[];
  units: 'metric' | 'imperial';
}

export interface PlannerState {
  screen: Screen;
  overlay: Overlay;
  openRecipeId: RecipeId | null;
  /** 'plan' = opened from the Create-a-plan flow (shows the draft's dates, Save goes to the summary). */
  recipeMode: 'view' | 'plan';
  /** Where the recipe screen's close button goes back to. */
  recipeReturnTo: Screen;
  plans: Record<DayKey, PlannedMeal[]>;
  selectedDay: DayKey;
  /** The selected day is only highlighted once the user has picked one. */
  userSelectedDay: boolean;
  weeklyView: boolean;
  calendarExpanded: boolean;
  /** Servings saved per recipe (defaults to 1). */
  servings: Partial<Record<RecipeId, number>>;
  cart: CartItem[];
  /** Increments whenever the basket count should animate. */
  basketBump: number;
  toast: Toast | null;
  lastDeleted: { day: DayKey; meal: PlannedMeal } | null;
  /** The latest change to the plans, for the web snack bar; `before` is what Undo brings back. */
  planChange: { text: string; movedFrom?: DayKey; before: Pick<PlannerState, 'plans' | 'servings' | 'cart'> } | null;
  draft: PlanDraft;
  pantry: PantryItem[];
  usedIngredients: UsedIngredient[];
  join: JoinState;
  profile: UserProfile;
  /** Counts Reset presses: the screens remount, so open menus and other on-screen state start fresh. */
  resets: number;
}

const EMPTY_DRAFT: PlanDraft = { dates: [], types: {}, recipeId: null, removedRows: [], removedNeeds: [] };

export const initialState: PlannerState = {
  screen: 'home',
  overlay: null,
  openRecipeId: null,
  recipeMode: 'view',
  recipeReturnTo: 'home',
  plans: PLANS,
  selectedDay: TODAY,
  userSelectedDay: false,
  weeklyView: false,
  calendarExpanded: false,
  servings: {},
  cart: [
    { name: 'Avocado', quantity: 6, unit: 'WHOLE', checked: true },
    { name: 'Eggs', quantity: 1, unit: 'TRAY', checked: true },
    { name: 'Bread', quantity: 1, unit: 'LOAF', checked: true },
  ],
  basketBump: 0,
  toast: null,
  lastDeleted: null,
  planChange: null,
  draft: EMPTY_DRAFT,
  pantry: INITIAL_PANTRY,
  usedIngredients: INITIAL_USED,
  join: { reminders: { easy: true, pantry: false, budget: false }, checked: [true, false], done: false },
  // As in Figma Profile / Diet & preferences / Allergies
  resets: 0,
  profile: {
    name: 'Karen.L',
    email: 'name@Email.com',
    householdSize: 2,
    diet: 'Flexitarian',
    dislikes: ['Liver'],
    allergies: ['Peanuts'],
    units: 'metric',
  },
};

export type PlannerAction =
  // Navigation
  | { type: 'navigate'; screen: Screen }
  /** Home tab / close buttons: back to Home showing today. */
  | { type: 'goHome' }
  | { type: 'setOverlay'; overlay: Overlay }
  // Home calendar
  | { type: 'selectDay'; day: DayKey }
  /** Month arrows: show another month (its 1st, or today in this month), nothing highlighted. */
  | { type: 'showMonth'; day: DayKey }
  | { type: 'toggleWeeklyView' }
  | { type: 'toggleCalendarExpanded' }
  // Plans
  | { type: 'addPlans'; entries: PlanEntry[] }
  // recipeId picks one meal when a day has two at the same meal time; without it, all at that time.
  | { type: 'removePlan'; day: DayKey; meal: MealTime; recipeId?: RecipeId }
  | { type: 'clearDay'; day: DayKey }
  /** Move a meal to another day (web: dragging its card). */
  | { type: 'movePlan'; from: DayKey; to: DayKey; meal: MealTime; recipeId?: RecipeId }
  /** Tick a planned meal off, or back on. */
  | { type: 'toggleDone'; day: DayKey; meal: MealTime; recipeId?: RecipeId }
  /** Phone review slider let go: the meal is eaten, with how it went. */
  | { type: 'reviewMeal'; day: DayKey; meal: MealTime; recipeId?: RecipeId; feeling: Feeling }
  /** Complete card's reset-button: not reviewed yet, the slider comes back. */
  | { type: 'resetReview'; day: DayKey; meal: MealTime; recipeId?: RecipeId }
  | { type: 'undoPlanChange' }
  /** Remove with a "Plan deleted" toast that can be undone. */
  | { type: 'deletePlan'; day: DayKey; meal: MealTime; recipeId?: RecipeId }
  | { type: 'undoDelete' }
  | { type: 'removeRecipeFromDay'; day: DayKey; recipeId: RecipeId }
  // Recipe
  | { type: 'openRecipe'; recipeId: RecipeId; returnTo: Screen; mode?: 'view' | 'plan' }
  | { type: 'closeRecipe' }
  /** move: also move the meal to another day or meal time (web). */
  | { type: 'saveRecipe'; recipeId: RecipeId; servings: number; move?: { from: DayKey; to: { day: DayKey; meal: MealTime } } }
  // Create-a-plan draft
  | { type: 'startDraft'; day?: DayKey }
  | { type: 'updateDraft'; draft: Partial<PlanDraft> }
  | { type: 'commitDraft' }
  // Grocery list
  | { type: 'toggleCartItem'; index: number }
  | { type: 'changeCartQuantity'; index: number; delta: number }
  | { type: 'changeCartUnit'; index: number; unit: string }
  | { type: 'removeCheckedCartItems' }
  // Pantry & Join in
  | { type: 'setPantry'; pantry: PantryItem[]; used?: UsedIngredient[] }
  | { type: 'updateJoin'; join: Partial<JoinState> }
  // Profile
  | { type: 'updateProfile'; profile: Partial<UserProfile> }
  // Toast
  | { type: 'showToast'; toast: Toast }
  | { type: 'clearToast' }
  | { type: 'reset'; plans?: PlannerState['plans'] };

/** Meals planned on a day, always in breakfast → lunch → dinner order. */
export function mealsOn(plans: PlannerState['plans'], day: DayKey): PlannedMeal[] {
  const list = plans[day] ?? [];
  return MEAL_TIMES.flatMap((m) => list.filter((p) => p.meal === m));
}

/** Days a recipe is planned on, oldest first. */
export function daysWithRecipe(plans: PlannerState['plans'], recipeId: RecipeId): DayKey[] {
  return Object.keys(plans)
    .filter((day) => plans[day].some((p) => p.recipeId === recipeId))
    .sort();
}

/** The meal types of a draft date (lunch when none was picked). */
export function draftTypes(draft: PlanDraft, day: DayKey): MealTime[] {
  const t = draft.types[day];
  return t && t.length ? MEAL_TIMES.filter((m) => t.includes(m)) : ['lunch'];
}

/** Rows the summary screen lists: every draft date × meal type, minus removed ones. */
export function draftRows(draft: PlanDraft): { day: DayKey; meal: MealTime }[] {
  return [...draft.dates]
    .sort()
    .flatMap((day) => draftTypes(draft, day).map((meal) => ({ day, meal })))
    .filter((r) => !draft.removedRows.includes(`${r.day}|${r.meal}`));
}

interface Need {
  name: string;
  amount: number;
  unit: string;
}

const NEED_UNITS: Record<string, string> = { Avocado: 'whole', Egg: 'whole', Bread: 'Slices' };

/** "You may need" on the summary: ingredient totals for the planned rows. */
export function draftNeeds(state: PlannerState): Need[] {
  const { draft } = state;
  return recipeNeeds(state, draft.recipeId ?? 'avocado-toast', draftRows(draft).length).filter((n) => !draft.removedNeeds.includes(n.name));
}

/** Ingredient totals for a recipe planned a number of times. */
function recipeNeeds(state: PlannerState, recipeId: RecipeId, times: number): Need[] {
  const servings = state.servings[recipeId] ?? 1;
  return RECIPES[recipeId].ingredients
    .filter((i) => NEED_UNITS[i.name])
    .map((i) => ({ name: i.name, amount: Math.round(i.amount * servings * times * 100) / 100, unit: NEED_UNITS[i.name] }))
    .filter((n) => n.amount > 0);
}

/** "You need" on the web's planned meals panel: ingredient totals for a day's meals. */
export function dayNeeds(state: PlannerState, day: DayKey): Need[] {
  const meals = mealsOn(state.plans, day).map((m) => m.recipeId);
  return [...new Set(meals)].flatMap((id) => recipeNeeds(state, id, meals.filter((m) => m === id).length));
}

function withoutMeal(plans: PlannerState['plans'], day: DayKey, keep: (p: PlannedMeal) => boolean) {
  const rest = (plans[day] ?? []).filter(keep);
  const next = { ...plans };
  if (rest.length) next[day] = rest;
  else delete next[day];
  return next;
}

/** The plan an action means: its meal time, and its recipe when given (a day can have two dinners). */
function isPlan(p: PlannedMeal, meal: MealTime, recipeId?: RecipeId) {
  return p.meal === meal && (!recipeId || p.recipeId === recipeId);
}

/** Add entries. A day can have several meals at the same time (two different dinners); the same
 *  recipe at the same time is only kept once. */
function withEntries(plans: PlannerState['plans'], entries: PlanEntry[]) {
  const next = { ...plans };
  for (const { day, meal, recipeId } of entries) {
    next[day] = [...(next[day] ?? []).filter((p) => !isPlan(p, meal, recipeId)), { meal, recipeId }];
  }
  return next;
}

function addToCartAvocados(cart: CartItem[], amount: number) {
  return cart.map((c) => (c.name === 'Avocado' ? { ...c, quantity: Math.max(0, c.quantity + amount) } : c));
}

/** The planner's reducer. It also notes every change to the plans in planChange. */
export function plannerReducer(state: PlannerState, action: PlannerAction): PlannerState {
  const next = reduce(state, action);
  if (action.type === 'reset' || action.type === 'undoPlanChange' || action.type === 'toggleDone') return next;
  if (next.plans === state.plans && next.servings === state.servings) return next;
  const count = (s: PlannerState) => Object.values(s.plans).flat().length;
  const diff = count(next) - count(state);
  const move =
    action.type === 'movePlan' ? action : action.type === 'saveRecipe' && action.move ? { from: action.move.from, to: action.move.to.day } : null;
  const text = move && move.from !== move.to ? `Plan moved from ${shortLabel(move.from)} to ${shortLabel(move.to)}` : diff > 0 ? 'Plan added' : diff < 0 ? 'Plan deleted' : 'Plan changed';
  const { plans, servings, cart } = state;
  return { ...next, planChange: { text, movedFrom: move?.from, before: { plans, servings, cart } } };
}

function reduce(state: PlannerState, action: PlannerAction): PlannerState {
  switch (action.type) {
    // A toast belongs to the screen that showed it, so moving on drops it.
    case 'navigate':
      return { ...state, screen: action.screen, overlay: null, toast: null, lastDeleted: null };

    case 'goHome':
      return {
        ...state,
        screen: 'home',
        overlay: null,
        selectedDay: TODAY,
        userSelectedDay: false,
        calendarExpanded: false,
      };

    case 'setOverlay':
      return { ...state, overlay: action.overlay };

    case 'selectDay':
      return { ...state, selectedDay: action.day, userSelectedDay: true };

    case 'showMonth':
      return { ...state, selectedDay: action.day, userSelectedDay: false };

    case 'toggleWeeklyView':
      return { ...state, weeklyView: !state.weeklyView, calendarExpanded: false };

    case 'toggleCalendarExpanded':
      return { ...state, calendarExpanded: !state.calendarExpanded };

    case 'addPlans':
      return { ...state, plans: withEntries(state.plans, action.entries) };

    case 'removePlan':
      return { ...state, plans: withoutMeal(state.plans, action.day, (p) => !isPlan(p, action.meal, action.recipeId)) };

    case 'clearDay':
      return { ...state, plans: withoutMeal(state.plans, action.day, () => false) };

    case 'movePlan': {
      const plan = state.plans[action.from]?.find((p) => isPlan(p, action.meal, action.recipeId));
      if (!plan) return state;
      return {
        ...state,
        plans: withEntries(withoutMeal(state.plans, action.from, (p) => p !== plan), [{ ...plan, day: action.to }]),
      };
    }

    case 'toggleDone':
      return {
        ...state,
        plans: { ...state.plans, [action.day]: (state.plans[action.day] ?? []).map((p) => (isPlan(p, action.meal, action.recipeId) ? { ...p, done: !p.done } : p)) },
      };

    case 'reviewMeal': {
      // Eating it puts its ingredients on the pantry's "used" row, waiting to be applied.
      const plan = (state.plans[action.day] ?? []).find((p) => isPlan(p, action.meal, action.recipeId));
      if (!plan) return state;
      const used = plan.done ? (plan.used ?? []) : mealUse(state.pantry, plan.recipeId, state.servings[plan.recipeId] ?? 1);
      return {
        ...state,
        usedIngredients: plan.done ? state.usedIngredients : addUsed(state.usedIngredients, used),
        plans: {
          ...state.plans,
          [action.day]: (state.plans[action.day] ?? []).map((p) =>
            p === plan ? { ...p, done: true, feeling: action.feeling, used } : p,
          ),
        },
      };
    }

    case 'resetReview': {
      const plan = (state.plans[action.day] ?? []).find((p) => isPlan(p, action.meal, action.recipeId));
      return {
        ...state,
        usedIngredients: removeUsed(state.usedIngredients, plan?.used ?? []),
        plans: {
          ...state.plans,
          [action.day]: (state.plans[action.day] ?? []).map((p) =>
            p === plan ? { meal: p.meal, recipeId: p.recipeId } : p,
          ),
        },
      };
    }

    case 'undoPlanChange':
      return state.planChange ? { ...state, ...state.planChange.before, planChange: null, toast: null, lastDeleted: null } : state;

    case 'deletePlan': {
      const removed = (state.plans[action.day] ?? []).find((p) => isPlan(p, action.meal, action.recipeId));
      if (!removed) return state;
      return {
        ...state,
        plans: withoutMeal(state.plans, action.day, (p) => p !== removed),
        lastDeleted: { day: action.day, meal: removed },
        toast: { kind: 'ok', text: 'Plan deleted', undo: true },
      };
    }

    case 'undoDelete': {
      if (!state.lastDeleted) return state;
      const { day, meal } = state.lastDeleted;
      return {
        ...state,
        plans: withEntries(state.plans, [{ day, ...meal }]),
        lastDeleted: null,
        toast: null,
      };
    }

    case 'removeRecipeFromDay':
      return { ...state, plans: withoutMeal(state.plans, action.day, (p) => p.recipeId !== action.recipeId) };

    case 'openRecipe':
      return {
        ...state,
        screen: 'recipe',
        overlay: null,
        toast: null,
        lastDeleted: null,
        openRecipeId: action.recipeId,
        recipeReturnTo: action.returnTo,
        recipeMode: action.mode ?? 'view',
      };

    case 'closeRecipe':
      return { ...state, screen: state.recipeReturnTo, openRecipeId: null };

    case 'saveRecipe': {
      const before = state.servings[action.recipeId] ?? 1;
      const servings = { ...state.servings, [action.recipeId]: action.servings };
      // In the Create-a-plan flow, Save just keeps the servings and moves on to the summary.
      if (state.recipeMode === 'plan') {
        return { ...state, servings, screen: 'summary', openRecipeId: null };
      }
      const delta = action.servings - before;
      const { move } = action;
      const meal = move && state.plans[move.from]?.find((p) => p.recipeId === action.recipeId);
      return {
        ...state,
        plans: meal
          ? withEntries(withoutMeal(state.plans, move.from, (p) => p !== meal), [{ ...meal, ...move.to }])
          : state.plans,
        servings,
        // Changing servings changes how many avocados go on the grocery list.
        cart: delta ? addToCartAvocados(state.cart, delta) : state.cart,
        basketBump: delta ? state.basketBump + 1 : state.basketBump,
        screen: state.recipeReturnTo,
        openRecipeId: null,
        toast: { kind: 'ok', text: 'Changes saved!', durationMs: 2200 },
      };
    }

    case 'startDraft':
      return {
        ...state,
        draft: { ...EMPTY_DRAFT, dates: action.day ? [action.day] : [] },
        // Planning happens on Edit plans (shelf drag, or RECIPE on an empty day).
        screen: 'edit',
        selectedDay: action.day ?? state.selectedDay,
        overlay: null,
        toast: null,
        lastDeleted: null,
      };

    case 'updateDraft':
      return { ...state, draft: { ...state.draft, ...action.draft } };

    case 'commitDraft': {
      const rows = draftRows(state.draft);
      if (!rows.length) return state;
      const recipeId = state.draft.recipeId ?? 'avocado-toast';
      const avocados = draftNeeds(state).find((n) => n.name === 'Avocado')?.amount ?? 0;
      return {
        ...state,
        plans: withEntries(state.plans, rows.map((r) => ({ ...r, recipeId }))),
        cart: avocados ? addToCartAvocados(state.cart, avocados) : state.cart,
        selectedDay: rows[0].day,
        userSelectedDay: true,
        calendarExpanded: false,
        draft: EMPTY_DRAFT,
        screen: 'home',
        toast: { kind: 'ok', text: 'Plans added!', durationMs: 2200 },
      };
    }

    case 'toggleCartItem':
      return {
        ...state,
        cart: state.cart.map((c, i) => (i === action.index ? { ...c, checked: !c.checked } : c)),
      };

    case 'changeCartQuantity':
      return {
        ...state,
        cart: state.cart.map((c, i) => (i === action.index ? { ...c, quantity: Math.max(0, c.quantity + action.delta) } : c)),
      };

    case 'changeCartUnit':
      return { ...state, cart: state.cart.map((c, i) => (i === action.index ? { ...c, unit: action.unit } : c)) };

    case 'removeCheckedCartItems':
      return { ...state, cart: state.cart.filter((c) => !c.checked) };

    case 'setPantry':
      return { ...state, pantry: action.pantry, usedIngredients: action.used ?? state.usedIngredients };

    case 'updateJoin':
      return { ...state, join: { ...state.join, ...action.join } };

    case 'updateProfile':
      return { ...state, profile: { ...state.profile, ...action.profile } };

    case 'showToast':
      // On the web a hint or error takes the plan snack bar's place.
      return { ...state, toast: action.toast, planChange: action.toast.kind === 'ok' ? state.planChange : null };

    case 'clearToast':
      return { ...state, toast: null, lastDeleted: null, planChange: null };

    case 'reset':
      return { ...initialState, plans: action.plans ?? initialState.plans, resets: state.resets + 1 };
  }
}
