import { INITIAL_PANTRY, INITIAL_USED } from '../data/pantry';
import { RECIPES } from '../data/recipes';
import { MEAL_TIMES } from '../data/types';
import type {
  CartItem,
  DayKey,
  Feeling,
  GroupPost,
  HistoryEntry,
  SavedPost,
  SuggestionOffer,
  SuggestionOutcome,
  SuggestedChange,
  MealTime,
  PantryItem,
  PlanEntry,
  PlannedMeal,
  RecipeId,
  Toast,
  UsedIngredient,
} from '../data/types';
import { PLANS, seedHistory } from '../data/plans';
import { convertCount } from '../data/units';
import { addUsed, countIn, mealAmount, mealIngredients, mealServings, mealUse, pantryStock, removeUsed, sameIngredient, stockFromCart } from '../data/pantryUse';
import { INGREDIENT_CATALOG, usedPhoto } from '../data/ingredients';
import { buyUnit, buyUnits } from '../data/shopUnits';
import { TODAY, shortLabel } from '../lib/dates';

export type Screen =
  | 'home'
  | 'recipe'
  | 'edit'
  | 'build' // step 2: pick a recipe
  | 'shop' // after Edit plans: what the new meals need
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
  /** The open tab on Choose a meal (default For you). */
  tab?: ChooseTab;
  /** What was changed in the recipe's ingredients while planning (per serving; 0 = taken out), for "You may need". */
  amounts?: Record<string, number>;
  /** The page planning started from (a "See more", or a tapped recipe). Save goes back there; unset = Edit plans. */
  from?: 'home' | 'pantry' | 'edit' | 'profile';
  /** Web: a day picked with +, its meal time not chosen yet (the panel's date shows "Meal time"). */
  pendingDay?: DayKey;
}

export type ChooseTab = 'for-you' | 'pantry' | 'saved';

export interface JoinState {
  reminders: Record<string, boolean>;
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

/** A note on the web home's Notes list. With a recipe it is that recipe's note (state.notes); without, a free note. */
export interface Memo {
  id: string;
  text: string;
  /** The day it was written. */
  day: DayKey;
  recipeId?: RecipeId;
}

export interface PlannerState {
  screen: Screen;
  overlay: Overlay;
  openRecipeId: RecipeId | null;
  /** Which tab the phone recipe opens on (not saved). */
  recipeTab: 'recipe' | 'log';
  /** 'plan' = opened from the Create-a-plan flow (shows the draft's dates, Save goes to the summary). */
  recipeMode: 'view' | 'plan';
  /** Where the recipe screen's close button goes back to. */
  recipeReturnTo: Screen;
  /** The planned meal whose card opened the recipe page: its date shows there, even a past one. */
  recipeSlot: { day: DayKey; meal: MealTime } | null;
  plans: Record<DayKey, PlannedMeal[]>;
  selectedDay: DayKey;
  /** The selected day is only highlighted once the user has picked one. */
  userSelectedDay: boolean;
  weeklyView: boolean;
  calendarExpanded: boolean;
  /** Servings saved per recipe (defaults to 1). */
  servings: Partial<Record<RecipeId, number>>;
  /** The note written on each recipe's page. */
  notes: Partial<Record<RecipeId, string>>;
  /** The Notes list on the web home: the recipe notes (with the day each was written) and the free notes. */
  memos: Memo[];
  cart: CartItem[];
  /** Increments whenever the basket count should animate. */
  basketBump: number;
  toast: Toast | null;
  lastDeleted: { day: DayKey; meal: PlannedMeal } | null;
  /** The meal just marked skipped: the snack bar's Undo puts it back. */
  lastSkipped: { day: DayKey; meal: MealTime; recipeId: RecipeId } | null;
  /** The latest change to the plans, for the web snack bar; `before` is what Undo brings back. */
  planChange: { text: string; movedFrom?: DayKey; /** Set when confirmed suggestions made the change: Undo marks those items dismissed. */ suggestion?: { offerId: string; itemIds: string[] }; before: Pick<PlannerState, 'plans' | 'servings' | 'cart' | 'usedIngredients' | 'history'> } | null;
  draft: PlanDraft;
  /** The plans when Edit plans opened. It survives the recipe search (build → summary → back to Edit),
   *  so Done can tell which days changed; cleared back on Home. */
  editBase: PlannerState['plans'] | null;
  /** The grocery list and pantry "used" row when Edit plans opened: Cancel brings them back with the plans. */
  editBaseExtra: Pick<PlannerState, 'cart' | 'usedIngredients' | 'history'> | null;
  pantry: PantryItem[];
  usedIngredients: UsedIngredient[];
  join: JoinState;
  profile: UserProfile;
  /** Counts Reset presses: the screens remount, so open menus and other on-screen state start fresh. */
  resets: number;
  /** "You may need" after Edit plans → Done or the recipe page's Done. */
  shopReview: ShopReview | null;
  /** The Next-up alert the user closed ("day|meal"), so it stays closed until there's a different next meal. */
  nextUpDismissed: string;
  /** Group posts the user has marked read in the notification panel. */
  postsRead: string[];
  /** The day whose "How was your meal?" alert the user closed. */
  reviewDismissed: string;
  /** Meals the user shared to the group, newest first. */
  posts: GroupPost[];
  /** What the user did to their plans (added, moved, removed, skipped, cooked, rated), newest first. Not shown anywhere. */
  history: HistoryEntry[];
  /** Group posts the user bookmarked, newest first. */
  saved: SavedPost[];
  /** What the assistant offered and what the user did with it, newest first. Not shown anywhere. */
  offers: SuggestionOffer[];
  /** The open tab on Profile – Your month (not saved). */
  profileTab: ProfileTab;
  /** A post was just shared: the group screen opens, then scrolls to show the shrunk header (not saved). */
  justShared: boolean;
  /** A post to scroll to when the group opens, from a notification (not saved). */
  focusPost: string | null;
}

export type ProfileTab = 'summary' | 'log' | 'saved';

export interface ShopReview {
  /** The meals it's for: added in Edit plans, or the recipe's upcoming meals. */
  entries: PlanEntry[];
  /** Days to mark as just changed on Home, and its toast text (none: no toast). */
  days: DayKey[];
  text?: string;
  /** Where Back goes. */
  back: { screen: 'edit' } | { screen: 'recipe'; recipeId: RecipeId; returnTo: Screen; /** The recipe page was still planning (Check what you need): back reopens it as it was. */ plan?: boolean };
  /** Planning from a recipe page: the meals aren't on the plan yet. Add to basket (Done) puts them there. */
  pending?: boolean;
  /** Ingredient names removed from the list. */
  removed: string[];
}

const EMPTY_DRAFT: PlanDraft = { dates: [], types: {}, recipeId: null, removedRows: [] };

export const initialState: PlannerState = {
  screen: 'home',
  overlay: null,
  openRecipeId: null,
  recipeTab: 'recipe',
  recipeMode: 'view',
  recipeReturnTo: 'home',
  recipeSlot: null,
  plans: PLANS,
  selectedDay: TODAY,
  userSelectedDay: false,
  weeklyView: false,
  calendarExpanded: false,
  servings: {},
  notes: { 'granola-yogurt-bowl': 'Prepare before the night' },
  memos: [{ id: 'memo-granola', text: 'Prepare before the night', day: TODAY, recipeId: 'granola-yogurt-bowl' }],
  // Starts empty: it fills from You may need (Add to plan / Add to basket).
  cart: [],
  basketBump: 0,
  toast: null,
  lastDeleted: null,
  lastSkipped: null,
  planChange: null,
  draft: EMPTY_DRAFT,
  editBase: null,
  editBaseExtra: null,
  pantry: INITIAL_PANTRY,
  usedIngredients: INITIAL_USED,
  join: { reminders: { easy: true, pantry: false, budget: false } },
  // As in Figma Profile / Diet & preferences / Allergies
  resets: 0,
  shopReview: null,
  nextUpDismissed: '',
  postsRead: [],
  reviewDismissed: '',
  posts: [],
  history: seedHistory(),
  saved: [],
  offers: [],
  justShared: false,
  focusPost: null,
  profileTab: 'summary',
  profile: {
    name: 'Karen.L',
    email: 'name@Email.com',
    householdSize: 2,
    diet: 'Flexitarian',
    dislikes: ['Liver'],
    allergies: ['Peanuts'],
    units: 'imperial',
  },
};

export type PlannerAction =
  // Navigation
  | { type: 'navigate'; screen: Screen }
  /** Home tab / close buttons: back to Home showing today. */
  | { type: 'goHome' }
  /** Opens Profile – Your month on that tab. */
  | { type: 'openProfileTab'; tab: ProfileTab }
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
  /** Dragging a meal onto a day that already has that meal time: the two trade places. */
  | { type: 'swapPlans'; from: DayKey; to: DayKey; meal: MealTime; recipeId?: RecipeId }
  /** Phone review slider let go: the meal is eaten, with how it went. */
  | { type: 'reviewMeal'; day: DayKey; meal: MealTime; recipeId?: RecipeId; feeling: Feeling; note?: string; photo?: string; shared?: boolean }
  /** Complete card's reset-button: not reviewed yet, the slider comes back. */
  | { type: 'resetReview'; day: DayKey; meal: MealTime; recipeId?: RecipeId }
  | { type: 'undoPlanChange' }
  /** Remove with a "Plan deleted" toast that can be undone. */
  | { type: 'deletePlan'; day: DayKey; meal: MealTime; recipeId?: RecipeId }
  | { type: 'undoDelete' }
  | { type: 'skipMeal'; day: DayKey; meal: MealTime; recipeId: RecipeId; reason: string }
  // Recipe
  | { type: 'openRecipe'; recipeId: RecipeId; returnTo: Screen; mode?: 'view' | 'plan'; tab?: 'recipe' | 'log'; slot?: { day: DayKey; meal: MealTime } }
  /** A recipe tapped by itself (shelf, Pantry, Profile): its page opens with no date, to choose one and save. */
  | { type: 'planRecipe'; recipeId: RecipeId; from: NonNullable<PlanDraft['from']>; /** A day already chosen (Edit plans' selected day): it comes with the recipe, so there's no date to choose. */ day?: DayKey }
  | { type: 'closeRecipe' }
  | { type: 'saveNote'; recipeId: RecipeId; note: string }
  /** The Notes list: a free note (the + button), its text as it is typed, and the X that removes one (a recipe's note too). */
  | { type: 'addMemo'; id: string }
  | { type: 'editMemo'; id: string; text: string }
  | { type: 'removeMemo'; id: string }
  /** move: also move the meal to another day or meal time (web). */
  | { type: 'saveRecipe'; recipeId: RecipeId; servings: number; amounts?: Record<string, number>; move?: { from: DayKey; to: { day: DayKey; meal: MealTime } } }
  /** The recipe page's Done: every date it showed, as edited there (a date left out was removed, one without `from` is new). */
  | {
      type: 'saveRecipeEdits';
      recipeId: RecipeId;
      /** The dates the page opened with. */
      originals: { day: DayKey; meal: MealTime }[];
      rows: { day: DayKey; meal: MealTime; servings: number; amounts?: Record<string, number>; from?: { day: DayKey; meal: MealTime } }[];
      /** Saved as the recipe's servings for the next time it's planned. */
      servings: number;
      /** The web panel: stay on the page it is on instead of going back to where the recipe was opened from. */
      stay?: boolean;
    }
  /** A planned meal gets another recipe (web: search on the recipe panel, then Replace the recipe). */
  | { type: 'replaceMeal'; day: DayKey; meal: MealTime; from: RecipeId; to: RecipeId }
  // Create-a-plan draft
  | { type: 'startDraft'; day?: DayKey }
  /** Straight to Choose a meal (Home's and Pantry's "See more"), with no date chosen yet. */
  | { type: 'chooseMeal'; from: 'home' | 'pantry'; tab?: ChooseTab }
  | { type: 'updateDraft'; draft: Partial<PlanDraft> }
  // "You may need" after Edit plans or the recipe page
  | { type: 'reviewNeeds'; entries: PlanEntry[]; days: DayKey[]; text?: string; back: ShopReview['back']; pending?: boolean }
  | { type: 'shopPlanMore' }
  /** The web panel's Back: leave "You may need" and keep the draft as it was. */
  | { type: 'closeShopReview' }
  /** ×: leave without saving. After Edit plans that undoes its changes; after the recipe page nothing was added. */
  | { type: 'cancelShopReview' }
  /** Edit plans ×: leave without saving, undoing what changed since it opened. */
  | { type: 'cancelEdit' }
  | { type: 'shopBack' }
  | { type: 'removeReviewNeed'; name: string }
  /** You may need, × on a meal: it comes off the plan and off this list; with none left, back. */
  | { type: 'removeReviewMeal'; entry: { day: DayKey; meal: MealTime; recipeId: RecipeId } }
  | { type: 'finishShopReview'; addToBasket: boolean }
  // Grocery list
  | { type: 'toggleCartItem'; index: number }
  | { type: 'changeCartQuantity'; index: number; delta: number }
  | { type: 'changeCartUnit'; index: number; unit: string }
  | { type: 'removeCheckedCartItems' }
  | { type: 'addCartItem'; name: string; unit: string }
  /** The checkbox in the bar under the list: check every item, or uncheck them all. */
  | { type: 'setAllCartChecked'; checked: boolean }
  /** "Items to pantry": the checked items leave the list and join the pantry. */
  | { type: 'moveCheckedToPantry' }
  | { type: 'dismissNextUp'; key: string }
  | { type: 'dismissReviewPrompt'; day: DayKey }
  | { type: 'addPost'; post: GroupPost }
  | { type: 'toggleSavedPost'; id: string }
  /** The notification panel's check on a post (or Read all): the post is read and leaves the list. */
  | { type: 'markPostsRead'; ids: string[] }
  | { type: 'logOffer'; offer: SuggestionOffer }
  | { type: 'answerOffer'; offerId: string; answers: { itemId: string; outcome: SuggestionOutcome; final?: SuggestedChange }[] }
  /** The user confirmed these items: all the changes are made in one step (one Undo). `final` = what they edited it to.
   *  own = moves and removals the user chose themself (not suggestions), made in the same step. */
  | { type: 'applySuggestedChanges'; offerId?: string; items: { itemId: string; final?: SuggestedChange }[]; own?: SuggestedChange[] }
  | { type: 'clearJustShared' }
  | { type: 'showPost'; id: string }
  | { type: 'clearFocusPost' }
  // Pantry & Join in
  | { type: 'setPantry'; pantry: PantryItem[]; used?: UsedIngredient[] }
  | { type: 'updateJoin'; join: Partial<JoinState> }
  /** Check in: which of today's planned meals were cooked (by index in the day's plan). */
  | { type: 'checkIn'; cooked: number[] }
  | { type: 'undoCheckIn'; before: Pick<PlannerState, 'plans' | 'usedIngredients'> }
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


/** Something to buy, in the unit it's bought by (see shopUnits). */
export interface ShopNeed {
  name: string;
  amount: number;
  unit: string;
}

/** What's short, in shop terms: the recipe's own unit when it's sold that way (2 whole avocados),
 *  otherwise one of however it's usually sold (half an onion → 1 whole, a spoon of honey → 1 bottle). */
function toShop(name: string, short: number, recipeUnit: string): ShopNeed {
  const unit = recipeUnit.toUpperCase();
  return buyUnits(name).includes(unit) ? { name, amount: short, unit } : { name, amount: 1, unit: buyUnit(name) };
}

/**
 * "You may need" after Edit plans: the pantry's shortfall for the added meals (each recipe's ingredients ×
 * servings × how many times it was added), less what's already waiting on the grocery list.
 */
export function planNeeds(state: PlannerState, entries: PlanEntry[], removed: string[] = []): ShopNeed[] {
  const totals = new Map<string, { name: string; unit: string; amount: number }>();
  for (const e of entries) {
    // The entry's own servings and amounts, else the planned meal's, else the recipe's saved servings.
    const plan = (state.plans[e.day] ?? []).find((p) => isPlan(p, e.meal, e.recipeId));
    const servings = e.servings ?? plan?.servings ?? state.servings[e.recipeId] ?? 1;
    const amounts = e.amounts ?? plan?.amounts;
    for (const i of mealIngredients(e.recipeId, amounts)) {
      const key = `${i.name.toLowerCase()}|${i.unit.toLowerCase()}`;
      const t = totals.get(key) ?? { name: i.name, unit: i.unit, amount: 0 };
      t.amount += i.amount * servings;
      totals.set(key, t);
    }
  }
  return [...totals.values()]
    .flatMap((i): ShopNeed[] => {
      const stock = pantryStock(state.pantry, i.name, i.unit);
      if (typeof stock !== 'number') return stock === 'out' ? [toShop(i.name, 1, '')] : [];
      const held = countIn(state.pantry, i.name, i.unit);
      if (held === null) return [];
      const short = Math.round((i.amount - held) * 100) / 100;
      return short > 0 ? [toShop(i.name, short, i.unit)] : [];
    })
    .flatMap((n): ShopNeed[] => {
      const listed = state.cart
        .filter((c) => !c.checked && sameIngredient(c.name, n.name))
        // A tray of eggs on the list covers eggs needed by the whole.
        .reduce((sum, c) => sum + (convertCount(c.name, c.quantity, c.unit || buyUnit(c.name), n.unit) ?? 0), 0);
      const amount = Math.round((n.amount - listed) * 100) / 100;
      return amount > 0 ? [{ ...n, amount }] : [];
    })
    .filter((n) => !removed.includes(n.name));
}

/** Put what's needed on the grocery list: more of an item already there (same unit), else a new line. */
function addNeedsToCart(cart: CartItem[], needs: ShopNeed[]): CartItem[] {
  const next = cart.map((c) => ({ ...c }));
  for (const n of needs) {
    const line = next.find((c) => sameIngredient(c.name, n.name) && (c.unit || buyUnit(c.name)).toUpperCase() === n.unit);
    if (line) {
      line.quantity = Math.round((line.quantity + n.amount) * 100) / 100;
      line.unit = n.unit;
      line.checked = false;
    } else next.push({ name: n.name, quantity: n.amount, unit: n.unit, checked: false });
  }
  return next;
}

/** "You may need" on the web's planned meals panel: the phone's list, for the meals still to be cooked that day. */
export function dayNeeds(state: PlannerState, day: DayKey): ShopNeed[] {
  if (day < TODAY) return [];
  const upcoming = mealsOn(state.plans, day).filter((m) => !m.done && !m.skipped);
  return planNeeds(state, upcoming.map((m) => ({ ...m, day })));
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
  for (const { day, plannedOn, servings, amounts, ...meal } of entries) {
    // A moved or restored meal keeps everything it had (done, rating, note, skip and its reason, pantry use) and the
    // day it was planned; a new one is planned today.
    next[day] = [
      ...(next[day] ?? []).filter((p) => !isPlan(p, meal.meal, meal.recipeId)),
      { ...meal, plannedOn: plannedOn ?? TODAY, ...(servings ? { servings } : {}), ...(amounts ? { amounts } : {}) },
    ];
  }
  return next;
}

function addToCartAvocados(cart: CartItem[], amount: number) {
  return cart.map((c) => (c.name === 'Avocado' ? { ...c, quantity: Math.max(0, c.quantity + amount) } : c));
}

/**
 * When meals leave the plan, what hangs on them follows: a cooked meal gives its ingredients back from the pantry's
 * "used" row, and the grocery list can't hold more of an ingredient than the meals still ahead need (lines the
 * meal didn't touch, and ticked lines, stay as they are).
 */
function afterRemoval(state: PlannerState, plans: PlannerState['plans'], gone: PlanEntry[]): Pick<PlannerState, 'cart' | 'usedIngredients'> {
  let usedIngredients = state.usedIngredients;
  for (const g of gone) if (g.done && g.used?.length) usedIngredients = removeUsed(usedIngredients, g.used);
  const ahead = (e: PlanEntry) => e.day >= TODAY && !e.done && !e.skipped;
  const goneAhead = gone.filter(ahead);
  if (!goneAhead.length || !state.cart.length) return { cart: state.cart, usedIngredients };
  // Needs without the pantry or the list, so they are the plain totals.
  const bare = { ...state, plans, pantry: [], cart: [] };
  const touched = planNeeds(bare, goneAhead);
  const still = planNeeds(
    bare,
    Object.entries(plans).flatMap(([day, ms]) => ms.map((m) => ({ ...m, day }))).filter(ahead),
  );
  const cart = state.cart
    .map((c) => {
      const unit = (c.unit || buyUnit(c.name)).toUpperCase();
      const was = touched.find((n) => sameIngredient(n.name, c.name) && n.unit === unit);
      if (!was || c.checked) return c;
      const left = still.find((n) => sameIngredient(n.name, c.name) && n.unit === unit)?.amount ?? 0;
      return { ...c, quantity: Math.min(c.quantity, left) };
    })
    .filter((c) => c.quantity > 0);
  return { cart, usedIngredients };
}

/** A save from before the Notes list has recipe notes without a memo (and the seed memo without its note):
 *  makes the two lists agree, so a note is on its page and on the Notes list. */
export function withMemos(state: PlannerState): PlannerState {
  const notes = { ...state.notes };
  for (const m of state.memos) if (m.recipeId && notes[m.recipeId] === undefined) notes[m.recipeId] = m.text;
  const memos = [...state.memos];
  for (const [id, text] of Object.entries(notes) as [RecipeId, string][]) {
    if (text.trim() && !memos.some((m) => m.recipeId === id)) memos.push({ id: `memo-${id}`, text, day: TODAY, recipeId: id });
  }
  return { ...state, notes, memos };
}

/** The planner's reducer. It also notes every change to the plans in planChange. */
export function plannerReducer(state: PlannerState, action: PlannerAction): PlannerState {
  if (action.type === 'applySuggestedChanges') return withPlanChange(state, applySuggestions(state, action), action);
  const reduced = trackEditBase(state, reduce(state, action));
  return withPlanChange(state, action.type === 'reset' ? reduced : withHistory(state, reduced, action), action);
}

function withPlanChange(state: PlannerState, next: PlannerState, action: PlannerAction): PlannerState {
  if (['reset', 'undoPlanChange', 'checkIn', 'undoCheckIn'].includes(action.type)) return next;
  if (next.plans === state.plans && next.servings === state.servings) return next;
  const count = (s: PlannerState) => Object.values(s.plans).flat().length;
  const diff = count(next) - count(state);
  const move =
    action.type === 'movePlan' ? action : action.type === 'saveRecipe' && action.move ? { from: action.move.from, to: action.move.to.day } : null;
  const text = action.type === 'applySuggestedChanges' ? 'Plans rearranged' : move && move.from !== move.to ? `Plan moved from ${shortLabel(move.from)} to ${shortLabel(move.to)}` : diff > 0 ? 'Plan added' : diff < 0 ? 'Plan deleted' : 'Plan changed';
  const { plans, servings, cart, usedIngredients, history } = state;
  const suggestion = action.type === 'applySuggestedChanges' && action.offerId ? { offerId: action.offerId, itemIds: action.items.map((i) => i.itemId) } : undefined;
  return { ...next, planChange: { text, movedFrom: move?.from, suggestion, before: { plans, servings, cart, usedIngredients, history } } };
}

const OFFER_LIMIT = 200;

function setOutcomes(offers: SuggestionOffer[], offerId: string, itemIds: string[], outcome: SuggestionOutcome): SuggestionOffer[] {
  return offers.map((o) => (o.id === offerId ? { ...o, items: o.items.map((i) => (itemIds.includes(i.id) ? { ...i, outcome } : i)) } : o));
}

/** Makes one suggested change on the plans, with the same actions the user's own changes use. */
function applyChange(state: PlannerState, change: SuggestedChange): PlannerState {
  switch (change.kind) {
    case 'add':
      return reduce(state, { type: 'addPlans', entries: [{ day: change.to.day, meal: change.to.meal, recipeId: change.recipeId, servings: change.servings }] });
    case 'remove':
      return reduce(state, { type: 'removePlan', day: change.from.day, meal: change.from.meal, recipeId: change.recipeId });
    case 'swap': {
      const removed = reduce(state, { type: 'removePlan', day: change.at.day, meal: change.at.meal, recipeId: change.recipeId });
      return reduce(removed, { type: 'addPlans', entries: [{ day: change.at.day, meal: change.at.meal, recipeId: change.toRecipeId }] });
    }
    case 'move': {
      if (change.from.meal === change.to.meal) return reduce(state, { type: 'movePlan', from: change.from.day, to: change.to.day, meal: change.from.meal, recipeId: change.recipeId });
      const plan = state.plans[change.from.day]?.find((p) => p.meal === change.from.meal && p.recipeId === change.recipeId);
      if (!plan) return state;
      const removed = reduce(state, { type: 'removePlan', day: change.from.day, meal: change.from.meal, recipeId: change.recipeId });
      return reduce(removed, { type: 'addPlans', entries: [{ ...plan, day: change.to.day, meal: change.to.meal }] });
    }
  }
}

/** The user's own moves and removals. The moved meals are all lifted first, then put down, so one can take the place
 *  another leaves. */
function applyOwn(state: PlannerState, own: SuggestedChange[]): PlannerState {
  let s = state;
  const moving: PlanEntry[] = [];
  for (const c of own) {
    if (c.kind !== 'move') {
      s = applyChange(s, c);
      continue;
    }
    const plan = s.plans[c.from.day]?.find((p) => isPlan(p, c.from.meal, c.recipeId));
    if (!plan) continue;
    s = { ...s, plans: withoutMeal(s.plans, c.from.day, (p) => p !== plan) };
    moving.push({ ...plan, day: c.to.day, meal: c.to.meal });
  }
  return moving.length ? { ...s, plans: withEntries(s.plans, moving) } : s;
}

/** The user confirmed these suggestions: every change is made, each is noted in the history with its item id,
 *  and the offer records what happened (accepted, or changed when the user edited it; in a pick-one offer the
 *  other alternatives become notChosen). */
function applySuggestions(state: PlannerState, action: Extract<PlannerAction, { type: 'applySuggestedChanges' }>): PlannerState {
  const offer = state.offers.find((o) => o.id === action.offerId);
  if (!offer && !action.own?.length) return state;
  const now = Date.now();
  let s = applyOwn(state, action.own ?? []);
  // The user's own changes: no suggestion id.
  const entries: HistoryEntry[] = historyOf(state.plans, s.plans, now);
  if (!offer) return { ...s, history: [...entries, ...s.history].slice(0, HISTORY_LIMIT), lastDeleted: null, lastSkipped: null };
  const done = new Map<string, { outcome: SuggestionOutcome; final?: SuggestedChange }>();
  for (const a of action.items) {
    const item = offer.items.find((i) => i.id === a.itemId);
    if (!item) continue;
    const before = s.plans;
    s = applyChange(s, a.final ?? item.change);
    entries.push(...historyOf(before, s.plans, now).map((e) => ({ ...e, suggestionId: item.id })));
    done.set(item.id, a.final ? { outcome: 'changed', final: a.final } : { outcome: 'accepted' });
  }
  const offers = s.offers.map((o) =>
    o.id !== offer.id
      ? o
      : {
          ...o,
          answeredAt: now,
          items: o.items.map((i) => {
            const d = done.get(i.id);
            if (d) return { ...i, ...d };
            return o.mode === 'pickOne' && i.outcome === 'pending' ? { ...i, outcome: 'notChosen' as const } : i;
          }),
        },
  );
  // Undo after this takes back the suggestions (undoPlanChange), not an earlier delete or skip.
  return { ...s, offers, history: [...entries, ...s.history].slice(0, HISTORY_LIMIT), lastDeleted: null, lastSkipped: null };
}

const HISTORY_LIMIT = 500;

/** Notes what changed between two sets of plans: meals added, removed, moved, skipped, cooked or rated.
 *  A meal that left one slot and showed up in another with the same recipe is a move. */
export function historyOf(before: PlannerState['plans'], after: PlannerState['plans'], at: number): HistoryEntry[] {
  type Slot = { day: DayKey; meal: MealTime; plan: PlannedMeal };
  const slots = (plans: PlannerState['plans']): Slot[] => Object.entries(plans).flatMap(([day, list]) => list.map((plan) => ({ day, meal: plan.meal, plan })));
  const was = slots(before);
  const now = slots(after);
  const same = (a: Slot, b: Slot) => a.day === b.day && a.meal === b.meal && a.plan.recipeId === b.plan.recipeId;
  const entries: HistoryEntry[] = [];
  const gone = was.filter((a) => !now.some((b) => same(a, b)));
  const fresh = now.filter((b) => !was.some((a) => same(a, b)));
  for (const a of gone) {
    const i = fresh.findIndex((b) => b.plan.recipeId === a.plan.recipeId);
    if (i >= 0) {
      const [b] = fresh.splice(i, 1);
      entries.push({ at, kind: 'moved', recipeId: a.plan.recipeId, day: a.day, meal: a.meal, toDay: b.day, toMeal: b.meal });
    } else {
      entries.push({ at, kind: 'removed', recipeId: a.plan.recipeId, day: a.day, meal: a.meal });
    }
  }
  for (const b of fresh) entries.push({ at, kind: 'added', recipeId: b.plan.recipeId, day: b.day, meal: b.meal });
  for (const b of now) {
    const a = was.find((x) => same(x, b));
    if (!a) continue;
    const base = { at, recipeId: b.plan.recipeId, day: b.day, meal: b.meal };
    if (b.plan.skipped && !a.plan.skipped) entries.push({ ...base, kind: 'skipped', reason: b.plan.skipReason });
    else if (b.plan.done && !a.plan.done) entries.push({ ...base, kind: 'cooked' });
    if (b.plan.feeling && b.plan.feeling !== a.plan.feeling) entries.push({ ...base, kind: 'rated', feeling: b.plan.feeling });
  }
  return entries;
}

/** Actions that take a change back: they put the history back as it was (or, for a restored delete, drop that
 *  delete's entry) instead of adding the reverse as a new change, so Undo and Cancel leave no trace. */
const TAKES_BACK = ['undoPlanChange', 'cancelEdit', 'cancelShopReview', 'undoDelete'];

function withHistory(prev: PlannerState, next: PlannerState, action: PlannerAction): PlannerState {
  if (action.type === 'undoDelete' && prev.lastDeleted) {
    const { day, meal } = prev.lastDeleted;
    const i = prev.history.findIndex((e) => e.kind === 'removed' && e.day === day && e.meal === meal.meal && e.recipeId === meal.recipeId);
    return i < 0 ? next : { ...next, history: prev.history.filter((_, j) => j !== i) };
  }
  if (TAKES_BACK.includes(action.type)) return next;
  if (next.plans === prev.plans) return next;
  const entries = historyOf(prev.plans, next.plans, Date.now());
  if (!entries.length) return next;
  return { ...next, history: [...entries, ...next.history].slice(0, HISTORY_LIMIT) };
}

/** Edit plans remembers the plans it opened with until the user is back on Home. */
function trackEditBase(prev: PlannerState, next: PlannerState): PlannerState {
  if (next.screen === 'home' && next.editBase) return { ...next, editBase: null, editBaseExtra: null };
  if (next.screen === 'edit' && !next.editBase) return { ...next, editBase: prev.plans, editBaseExtra: { cart: prev.cart, usedIngredients: prev.usedIngredients, history: prev.history } };
  return next;
}

function reduce(state: PlannerState, action: PlannerAction): PlannerState {
  switch (action.type) {
    // A toast belongs to the screen that showed it, so moving on drops it.
    case 'navigate':
      return { ...state, screen: action.screen, overlay: null, toast: null, lastDeleted: null };

    case 'openProfileTab':
      return { ...state, screen: 'profile', profileTab: action.tab, overlay: null, toast: null, lastDeleted: null };

    case 'goHome':
      return {
        ...state,
        profileTab: 'summary',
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

    case 'removePlan': {
      const plans = withoutMeal(state.plans, action.day, (p) => !isPlan(p, action.meal, action.recipeId));
      const gone = (state.plans[action.day] ?? []).filter((p) => isPlan(p, action.meal, action.recipeId)).map((p) => ({ ...p, day: action.day }));
      return { ...state, plans, ...afterRemoval(state, plans, gone) };
    }

    case 'clearDay': {
      const plans = withoutMeal(state.plans, action.day, () => false);
      const gone = (state.plans[action.day] ?? []).map((p) => ({ ...p, day: action.day }));
      return { ...state, plans, ...afterRemoval(state, plans, gone) };
    }

    case 'movePlan': {
      const plan = state.plans[action.from]?.find((p) => isPlan(p, action.meal, action.recipeId));
      if (!plan) return state;
      return {
        ...state,
        plans: withEntries(withoutMeal(state.plans, action.from, (p) => p !== plan), [{ ...plan, day: action.to }]),
      };
    }

    case 'swapPlans': {
      const a = state.plans[action.from]?.find((p) => isPlan(p, action.meal, action.recipeId));
      const b = state.plans[action.to]?.find((p) => p.meal === action.meal);
      if (!a || !b || action.from < TODAY || action.to < TODAY) return state;
      const lifted = withoutMeal(withoutMeal(state.plans, action.from, (p) => p !== a), action.to, (p) => p !== b);
      return { ...state, plans: withEntries(lifted, [{ ...a, day: action.to }, { ...b, day: action.from }]) };
    }

    case 'reviewMeal': {
      // Eating it puts its ingredients on the pantry's "used" row, waiting to be applied.
      const plan = (state.plans[action.day] ?? []).find((p) => isPlan(p, action.meal, action.recipeId));
      if (!plan) return state;
      const used = plan.done ? (plan.used ?? []) : mealUse(state.pantry, plan.recipeId, mealServings(state.servings, plan), plan.amounts);
      return {
        ...state,
        usedIngredients: plan.done ? state.usedIngredients : addUsed(state.usedIngredients, used),
        plans: {
          ...state.plans,
          [action.day]: (state.plans[action.day] ?? []).map((p) =>
            p === plan ? { ...p, done: true, skipped: undefined, skipReason: undefined, feeling: action.feeling, note: action.note, photo: action.photo, shared: action.shared, used } : p,
          ),
        },
      };
    }

    // Same as cooking it from the meal card, without a rating: done, and its ingredients go on the "used" row.
    // A meal that's already rated stays as it is.
    case 'checkIn': {
      let usedIngredients = state.usedIngredients;
      const today = (state.plans[TODAY] ?? []).map((p, i) => {
        const cooked = action.cooked.includes(i);
        if (cooked === !!p.done || p.feeling || p.skipped) return p;
        if (!cooked) {
          usedIngredients = removeUsed(usedIngredients, p.used ?? []);
          return { meal: p.meal, recipeId: p.recipeId, plannedOn: p.plannedOn, servings: p.servings, amounts: p.amounts };
        }
        const used = mealUse(state.pantry, p.recipeId, mealServings(state.servings, p), p.amounts);
        usedIngredients = addUsed(usedIngredients, used);
        return { ...p, done: true, used };
      });
      return { ...state, usedIngredients, plans: { ...state.plans, [TODAY]: today } };
    }

    case 'undoCheckIn':
      return { ...state, ...action.before };

    case 'resetReview': {
      const plan = (state.plans[action.day] ?? []).find((p) => isPlan(p, action.meal, action.recipeId));
      return {
        ...state,
        usedIngredients: removeUsed(state.usedIngredients, plan?.used ?? []),
        plans: {
          ...state.plans,
          [action.day]: (state.plans[action.day] ?? []).map((p) =>
            p === plan ? { meal: p.meal, recipeId: p.recipeId, plannedOn: p.plannedOn, servings: p.servings, amounts: p.amounts } : p,
          ),
        },
      };
    }

    case 'undoPlanChange': {
      const change = state.planChange;
      if (!change) return state;
      const s = change.suggestion;
      return {
        ...state,
        ...change.before,
        offers: s ? setOutcomes(state.offers, s.offerId, s.itemIds, 'dismissed') : state.offers,
        planChange: null,
        toast: null,
        lastDeleted: null,
      };
    }

    case 'deletePlan': {
      const removed = (state.plans[action.day] ?? []).find((p) => isPlan(p, action.meal, action.recipeId));
      if (!removed) return state;
      const plans = withoutMeal(state.plans, action.day, (p) => p !== removed);
      return {
        ...state,
        plans,
        ...afterRemoval(state, plans, [{ ...removed, day: action.day }]),
        lastDeleted: { day: action.day, meal: removed },
        lastSkipped: null,
        toast: { kind: 'ok', text: 'Plan deleted', undo: true },
      };
    }

    // Skip: the meal stays on its day, greyed. No pantry use, no review, not counted as cooked.
    case 'skipMeal': {
      const plan = (state.plans[action.day] ?? []).find((p) => isPlan(p, action.meal, action.recipeId));
      if (!plan || plan.done) return state;
      return {
        ...state,
        plans: {
          ...state.plans,
          [action.day]: state.plans[action.day].map((p) => (p === plan ? { ...p, skipped: true, skipReason: action.reason } : p)),
        },
        lastSkipped: { day: action.day, meal: action.meal, recipeId: action.recipeId },
        lastDeleted: null,
        toast: { kind: 'ok', text: 'Marked as skipped', undo: true },
      };
    }

    case 'undoDelete': {
      if (state.lastSkipped) {
        const { day, meal, recipeId } = state.lastSkipped;
        return {
          ...state,
          plans: {
            ...state.plans,
            [day]: (state.plans[day] ?? []).map((p) => (isPlan(p, meal, recipeId) ? { ...p, skipped: undefined, skipReason: undefined } : p)),
          },
          lastSkipped: null,
          toast: null,
        };
      }
      if (!state.lastDeleted) return state;
      const { day, meal } = state.lastDeleted;
      const plans = withEntries(state.plans, [{ day, ...meal }]);
      const back = { ...state, plans };
      const needs = day >= TODAY && !meal.done && !meal.skipped ? planNeeds(back, [{ day, ...meal }]) : [];
      return {
        ...state,
        plans,
        usedIngredients: meal.done && meal.used?.length ? addUsed(state.usedIngredients, meal.used) : state.usedIngredients,
        cart: needs.length ? addNeedsToCart(state.cart, needs) : state.cart,
        lastDeleted: null,
        toast: null,
      };
    }

    case 'openRecipe':
      return {
        ...state,
        screen: 'recipe',
        overlay: null,
        toast: null,
        lastDeleted: null,
        openRecipeId: action.recipeId,
        recipeTab: action.tab ?? 'recipe',
        recipeReturnTo: action.returnTo,
        recipeMode: action.mode ?? 'view',
        recipeSlot: action.slot ? { day: action.slot.day, meal: action.slot.meal } : null,
      };

    case 'planRecipe':
      return {
        ...state,
        screen: 'recipe',
        overlay: null,
        toast: null,
        lastDeleted: null,
        openRecipeId: action.recipeId,
        recipeTab: 'recipe',
        recipeReturnTo: action.from,
        recipeMode: 'plan',
        recipeSlot: null,
        draft: { ...EMPTY_DRAFT, dates: action.day ? [action.day] : [], recipeId: action.recipeId, from: action.from },
      };

    case 'closeRecipe':
      return { ...state, screen: state.recipeReturnTo, openRecipeId: null };

    case 'saveNote': {
      // The recipe's note is also on the Notes list, dated the day it was first written; an empty note leaves the list.
      const text = action.note.trim();
      const mine = state.memos.find((m) => m.recipeId === action.recipeId);
      const memos = !text
        ? state.memos.filter((m) => m !== mine)
        : mine
          ? state.memos.map((m) => (m === mine ? { ...m, text: action.note } : m))
          : [...state.memos, { id: `memo-${action.recipeId}`, text: action.note, day: TODAY, recipeId: action.recipeId }];
      return { ...state, notes: { ...state.notes, [action.recipeId]: action.note }, memos };
    }

    case 'addMemo':
      return { ...state, memos: [...state.memos, { id: action.id, text: '', day: TODAY }] };

    case 'editMemo': {
      const memo = state.memos.find((m) => m.id === action.id);
      if (!memo) return state;
      const memos = state.memos.map((m) => (m.id === action.id ? { ...m, text: action.text } : m));
      return { ...state, memos, notes: memo.recipeId ? { ...state.notes, [memo.recipeId]: action.text } : state.notes };
    }

    case 'removeMemo': {
      const memo = state.memos.find((m) => m.id === action.id);
      if (!memo) return state;
      const notes = { ...state.notes };
      if (memo.recipeId) delete notes[memo.recipeId];
      return { ...state, memos: state.memos.filter((m) => m.id !== action.id), notes };
    }

    case 'saveRecipe': {
      const before = state.servings[action.recipeId] ?? 1;
      const servings = { ...state.servings, [action.recipeId]: action.servings };
      // Planning: Save adds the meal and goes back to where planning started. From Edit plans the shopping
      // comes with its "See what to buy"; from anywhere else what's short goes on the grocery list now.
      if (state.recipeMode === 'plan') {
        const draft = { ...state.draft, recipeId: action.recipeId };
        const rows = draftRows(draft);
        if (!rows.length) return state;
        const fresh = rows.filter((row) => !(state.plans[row.day] ?? []).some((p) => isPlan(p, row.meal, action.recipeId)));
        const to = draft.from ?? 'edit';
        const entries = fresh.map((row) => ({ ...row, recipeId: action.recipeId, servings: action.servings, amounts: action.amounts }));
        const needs = to === 'edit' ? [] : planNeeds({ ...state, servings }, entries);
        return {
          ...state,
          servings,
          plans: fresh.length ? withEntries(state.plans, entries) : state.plans,
          cart: needs.length ? addNeedsToCart(state.cart, needs) : state.cart,
          basketBump: needs.length ? state.basketBump + 1 : state.basketBump,
          selectedDay: rows[0].day,
          userSelectedDay: true,
          draft: EMPTY_DRAFT,
          screen: to,
          openRecipeId: null,
          // Back in Edit the meal just shows on its day; "Plans added!" comes once, on Save.
          toast: fresh.length && to === 'edit'
            ? null
            : fresh.length
            ? { kind: 'ok', text: 'Plans added!', durationMs: 2200, days: fresh.map((row) => row.day) }
            : { kind: 'hint', text: "It's already planned then", durationMs: 2200 },
        };
      }
      // More or fewer servings changes the avocados on the grocery list, for a recipe that has them.
      const avocados = RECIPES[action.recipeId].ingredients.find((i) => i.name === 'Avocado')?.amount ?? 0;
      const delta = (action.servings - before) * avocados;
      const { move } = action;
      const meal = move && state.plans[move.from]?.find((p) => p.recipeId === action.recipeId);
      return {
        ...state,
        plans: Object.fromEntries(
          Object.entries(
            meal ? withEntries(withoutMeal(state.plans, move.from, (p) => p !== meal), [{ ...meal, ...move.to }]) : state.plans,
          ).map(([day, ms]) => [
            day,
            day < TODAY ? ms : ms.map((p) => (p.recipeId === action.recipeId && !p.done ? { ...p, servings: action.servings } : p)),
          ]),
        ),
        servings,
        cart: delta ? addToCartAvocados(state.cart, delta) : state.cart,
        basketBump: delta ? state.basketBump + 1 : state.basketBump,
        screen: state.recipeReturnTo,
        openRecipeId: null,
        toast: { kind: 'ok', text: 'Changes saved!', durationMs: 2200 },
      };
    }

    case 'saveRecipeEdits': {
      const { recipeId } = action;
      const avocado = RECIPES[recipeId].ingredients.find((i) => i.name === 'Avocado');
      let plans = state.plans;
      const old = new Map<string, PlannedMeal>();
      for (const o of action.originals) {
        const p = (plans[o.day] ?? []).find((x) => isPlan(x, o.meal, recipeId));
        if (!p) continue;
        old.set(`${o.day}|${o.meal}`, p);
        plans = withoutMeal(plans, o.day, (x) => x !== p);
      }
      let delta = 0;
      for (const row of action.rows) {
        const before = row.from ? old.get(`${row.from.day}|${row.from.meal}`) : undefined;
        const amounts = row.amounts && Object.keys(row.amounts).length ? row.amounts : undefined;
        const plan: PlannedMeal = { ...(before ?? { recipeId, plannedOn: TODAY }), meal: row.meal, servings: row.servings, amounts };
        if (avocado && before) delta += mealAmount(plan, avocado, row.servings) - mealAmount(before, avocado, mealServings(state.servings, before));
        plans = { ...plans, [row.day]: [...(plans[row.day] ?? []).filter((x) => !isPlan(x, row.meal, recipeId)), plan] };
      }
      delta = Math.round(delta * 100) / 100;
      return {
        ...state,
        plans,
        servings: { ...state.servings, [recipeId]: action.servings },
        cart: delta ? addToCartAvocados(state.cart, delta) : state.cart,
        basketBump: delta ? state.basketBump + 1 : state.basketBump,
        screen: action.stay ? state.screen : state.recipeReturnTo,
        openRecipeId: null,
        toast: { kind: 'ok', text: 'Changes saved!', durationMs: 2200 },
      };
    }

    case 'replaceMeal': {
      const old = (state.plans[action.day] ?? []).find((x) => isPlan(x, action.meal, action.from));
      // A day that has passed keeps what was cooked.
      if (!old || action.day < TODAY || action.from === action.to) return state;
      const kept = (state.plans[action.day] ?? []).filter((x) => x !== old);
      const taken = kept.some((x) => isPlan(x, action.meal, action.to));
      // A new meal: nothing of the old one (done, note, servings) carries over; the day, meal time and plan date stay.
      const swapped: PlannedMeal = { meal: old.meal, recipeId: action.to, plannedOn: old.plannedOn };
      return {
        ...state,
        plans: { ...state.plans, [action.day]: taken ? kept : [...kept, swapped] },
        toast: { kind: 'ok', text: 'Recipe replaced', durationMs: 2200 },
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

    case 'chooseMeal':
      return {
        ...state,
        draft: { ...EMPTY_DRAFT, tab: action.tab, from: action.from },
        screen: 'build',
        overlay: null,
        toast: null,
        lastDeleted: null,
      };

    case 'updateDraft':
      return { ...state, draft: { ...state.draft, ...action.draft } };

    case 'reviewNeeds':
      return {
        ...state,
        shopReview: { entries: action.entries, days: action.days, text: action.text, back: action.back, pending: action.pending, removed: [] },
        screen: 'shop',
        openRecipeId: null,
        toast: null,
      };

    // Plan more: back to Edit plans to add more; Done there brings this page back with everything added.
    case 'shopPlanMore':
      return { ...state, shopReview: null, screen: 'edit', overlay: null, toast: null, lastDeleted: null };

    case 'closeShopReview':
      return { ...state, shopReview: null, screen: 'home', toast: null };

    case 'shopBack': {
      const back = state.shopReview?.back;
      if (back?.screen === 'recipe')
        return { ...state, screen: 'recipe', openRecipeId: back.recipeId, recipeReturnTo: back.returnTo, recipeMode: back.plan ? 'plan' : 'view', toast: null };
      return { ...state, shopReview: null, screen: 'edit', toast: null };
    }

    case 'removeReviewNeed':
      return state.shopReview
        ? { ...state, shopReview: { ...state.shopReview, removed: [...state.shopReview.removed, action.name] } }
        : state;

    case 'removeReviewMeal': {
      const review = state.shopReview;
      if (!review) return state;
      const { day, meal, recipeId } = action.entry;
      const entries = review.entries.filter((e) => !(e.day === day && e.meal === meal && e.recipeId === recipeId));
      const plans = withoutMeal(state.plans, day, (p) => !isPlan(p, meal, recipeId));
      if (entries.length) return { ...state, plans, shopReview: { ...review, entries, days: review.days.filter((d) => entries.some((e) => e.day === d)) } };
      return review.back.screen === 'recipe'
        ? { ...state, plans, shopReview: null, screen: review.back.returnTo, toast: null }
        : { ...state, plans, shopReview: null, screen: 'edit', toast: null };
    }

    case 'cancelEdit':
      return {
        ...state,
        plans: state.editBase ?? state.plans,
        ...(state.editBaseExtra ?? {}),
        draft: EMPTY_DRAFT,
        shopReview: null,
        screen: 'home',
        overlay: null,
        toast: null,
        lastDeleted: null,
        selectedDay: TODAY,
        userSelectedDay: false,
        calendarExpanded: false,
      };

    case 'cancelShopReview': {
      const fromEdit = state.shopReview?.back.screen === 'edit';
      return {
        ...state,
        draft: state.shopReview?.pending ? EMPTY_DRAFT : state.draft,
        plans: fromEdit && state.editBase ? state.editBase : state.plans,
        ...(fromEdit && state.editBaseExtra ? state.editBaseExtra : {}),
        shopReview: null,
        screen: 'home',
        overlay: null,
        toast: null,
        lastDeleted: null,
        selectedDay: TODAY,
        userSelectedDay: false,
      };
    }

    case 'finishShopReview': {
      const review = state.shopReview;
      if (!review) return { ...state, screen: 'home' };
      // Planning from a recipe page: the meals join the plan now.
      const added = review.pending ? review.entries.filter((e) => !(state.plans[e.day] ?? []).some((p) => isPlan(p, e.meal, e.recipeId))) : [];
      const servings = review.pending && review.entries[0] ? { ...state.servings, [review.entries[0].recipeId]: review.entries[0].servings ?? 1 } : state.servings;
      const needs = action.addToBasket ? planNeeds({ ...state, servings }, review.entries, review.removed) : [];
      return {
        ...state,
        ...(review.pending
          ? { plans: added.length ? withEntries(state.plans, added) : state.plans, servings, draft: EMPTY_DRAFT, selectedDay: review.entries[0]?.day ?? state.selectedDay, userSelectedDay: true }
          : {}),
        cart: needs.length ? addNeedsToCart(state.cart, needs) : state.cart,
        basketBump: needs.length ? state.basketBump + 1 : state.basketBump,
        shopReview: null,
        screen: 'home',
        overlay: null,
        toast: review.text ? { kind: 'ok', text: review.text, durationMs: 2200, days: review.days } : null,
      };
    }

    case 'addCartItem': {
      const name = action.name.trim();
      if (!name) return state;
      const at = state.cart.findIndex((c) => c.name.toLowerCase() === name.toLowerCase());
      // Already on the list: tick it and add one more
      if (at >= 0) {
        return { ...state, cart: state.cart.map((c, i) => (i === at ? { ...c, checked: true, quantity: c.quantity + 1 } : c)) };
      }
      return { ...state, cart: [...state.cart, { name, quantity: 1, unit: action.unit, checked: true }] };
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

    case 'moveCheckedToPantry': {
      const bought = state.cart.filter((c) => c.checked).map((c) => ({ ...c, unit: c.unit || buyUnit(c.name) }));
      return {
        ...state,
        pantry: stockFromCart(state.pantry, bought, usedPhoto, (name) =>
          INGREDIENT_CATALOG.find((c) => sameIngredient(c.name, name))?.unit,
        ),
        cart: state.cart.filter((c) => !c.checked),
        screen: 'pantry',
        overlay: null,
        // The new and topped-up cards are highlighted on the Pantry, and a snack bar says it worked.
        toast: bought.length ? { kind: 'ok', text: 'Pantry updated successfully', durationMs: 2600 } : null,
      };
    }

    case 'markPostsRead':
      return { ...state, postsRead: [...new Set([...state.postsRead, ...action.ids])] };

    case 'dismissNextUp':
      return { ...state, nextUpDismissed: action.key };

    case 'addPost':
      // Posted to General: it shows in the Join-in feed. Otherwise in the group's feed.
      return action.post.group === 'general'
        ? { ...state, posts: [action.post, ...state.posts], screen: 'join', overlay: null, toast: null }
        : { ...state, posts: [action.post, ...state.posts], justShared: true, screen: 'group', overlay: null, toast: null };

    case 'toggleSavedPost':
      return {
        ...state,
        saved: state.saved.some((s) => s.id === action.id) ? state.saved.filter((s) => s.id !== action.id) : [{ id: action.id, at: Date.now() }, ...state.saved],
      };

    // Made by applySuggestions in plannerReducer, which also keeps the history
    case 'applySuggestedChanges':
      return state;

    case 'logOffer':
      return { ...state, offers: [action.offer, ...state.offers].slice(0, OFFER_LIMIT) };

    case 'answerOffer': {
      const now = Date.now();
      return {
        ...state,
        offers: state.offers.map((o) =>
          o.id !== action.offerId
            ? o
            : {
                ...o,
                answeredAt: now,
                items: o.items.map((i) => {
                  const a = action.answers.find((x) => x.itemId === i.id);
                  return a ? { ...i, outcome: a.outcome, ...(a.final ? { final: a.final } : {}) } : i;
                }),
              },
        ),
      };
    }

    case 'clearJustShared':
      return { ...state, justShared: false };

    case 'showPost':
      return {
        ...state,
        screen: 'group',
        overlay: null,
        toast: null,
        focusPost: action.id,
        postsRead: state.postsRead.includes(action.id) ? state.postsRead : [...state.postsRead, action.id],
      };

    case 'clearFocusPost':
      return { ...state, focusPost: null };

    case 'dismissReviewPrompt':
      return { ...state, reviewDismissed: action.day };

    case 'setAllCartChecked':
      return { ...state, cart: state.cart.map((c) => ({ ...c, checked: action.checked })) };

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
