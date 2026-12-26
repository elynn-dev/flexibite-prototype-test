import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button } from '../../components/Button';
import { Count } from '../../components/Count';
import { DataDisplay } from '../../components/DataDisplay';
import { ListItem } from '../../components/ListItem';
import { Icon, type IconName } from '../../components/Icon';
import { MealMarker } from '../../components/MealTime';
import { PanelHeader } from '../../components/PanelHeader';
import { SectionHeader } from '../../components/SectionHeader';
import { RECIPES } from '../../data/recipes';
import { MEAL_LABEL, MEAL_TIMES, type DayKey, type MealTime, type RecipeId, type SuggestedChange, type SuggestionItem } from '../../data/types';
import { TODAY, WEEKDAY_NAMES, addDays, chipLabel, fromKey, toKey } from '../../lib/dates';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { planNeeds } from '../../state/plannerReducer';
import { isOut, pantryStock } from '../../data/pantryUse';
import { availability, availabilityLabel } from '../../data/history';
import { MealRow } from '../../components/MealRow';
import { AvailabilityChip } from '../../components/AvailabilityChip';
import { MOODS, type Mood } from '../../data/moods';
import { findMeals, hasPlansToChange, mealMoods, mealNote } from '../../data/findMeals';
import prep1 from '../../assets/images/prep-1.jpg';
import prep2 from '../../assets/images/prep-2.jpg';
import prep3 from '../../assets/images/prep-3.jpg';
import { DatePicker } from './DatePicker';
import { CheckRound } from '../../components/CheckRound';
import { ChooseRecipe } from '../../screens/plan/ChooseRecipe';
import {
  EASIER_WAYS, REARRANGE_OPTIONS, daysBetween, plansOn, settleMoves, slotKey, suggestSwaps, swapMoods, swapWays, takenDays, upcoming,
  type EasierWay, type Moves, type PlannedSlot, type RearrangeOption,
} from '../../data/rearrange';
import { rushedWeekday } from '../../data/patterns';
import styles from './AssistantSheet.module.css';

/**
 * The assistant conversation (Figma AI-agent-1 … 8). Each step is one "message" in the sheet.
 * Steps ending in "Loading" show only the user's choice for a second before the reply appears.
 */
type Step =
  | 'start'
  // Find meals for me: which meal it's for, then the ideas.
  | 'mealTime'
  | 'ideasLoading'
  | 'ideas'
  // Craving something?: when these don't fit, what they feel like, then the ideas for it.
  | 'moodAsk'
  | 'moodLoading'
  | 'moodIdeas'
  // See others: the recipe search from Create a plan, when no suggestion fits.
  | 'browse'
  | 'mealLoading'
  | 'pickDay'
  | 'calendar'
  | 'dayPicked'
  | 'prepLoading'
  | 'prep'
  // Rearrange my plans: which days, what would help (one thing at a time), then its step: the meals to move and their
  // new days, the meals to remove, or what easier means and the swaps to confirm.
  | 'rangeAsk'
  | 'rangeCalendar'
  | 'options'
  | 'moveMeals'
  | 'removeMeals'
  | 'easierAsk'
  | 'changesLoading'
  | 'changes';

const AUTO_NEXT: Partial<Record<Step, Step>> = {
  ideasLoading: 'ideas',
  moodLoading: 'moodIdeas',
  mealLoading: 'pickDay',
  dayPicked: 'prepLoading',
  prepLoading: 'prep',
  changesLoading: 'changes',
};

/** Which "message" each step belongs to. */
const MESSAGE: Record<Step, string> = {
  start: 'start',
  mealTime: 'mealTime',
  ideasLoading: 'ideas',
  ideas: 'ideas',
  moodAsk: 'moodAsk',
  moodLoading: 'moodIdeas',
  moodIdeas: 'moodIdeas',
  browse: 'browse',
  mealLoading: 'meal',
  pickDay: 'meal',
  calendar: 'calendar',
  dayPicked: 'calendar',
  prepLoading: 'prep',
  prep: 'prep',
  rangeAsk: 'range',
  rangeCalendar: 'range',
  options: 'options',
  moveMeals: 'moveMeals',
  removeMeals: 'removeMeals',
  easierAsk: 'easierAsk',
  changesLoading: 'changes',
  changes: 'changes',
};

/** Web: the day question, the calendar and the picked day stay one message. */
const WEB_MESSAGE: Record<Step, string> = { ...MESSAGE, calendar: 'meal', dayPicked: 'meal' };

/** The web conversation with a step added: a step of the same message replaces the one before it. */
const withStep = (log: Step[], to: Step) =>
  log.length && WEB_MESSAGE[log[log.length - 1]] === WEB_MESSAGE[to] ? [...log.slice(0, -1), to] : [...log, to];

/** Rearrange my plans: quick ranges beside the calendar button, all from today. */
const SATURDAY = toKey(addDays(fromKey(TODAY), 6 - fromKey(TODAY).getDay()));
const QUICK_RANGES: [string, DayKey, DayKey][] = [
  ['This week', TODAY, SATURDAY],
  ['Next 7 days', TODAY, toKey(addDays(fromKey(TODAY), 6))],
  ['Next 2 weeks', TODAY, toKey(addDays(fromKey(TODAY), 13))],
];

const QUICK_DAYS: [string, DayKey][] = [
  ['Today', TODAY],
  ['Tomorrow', toKey(addDays(fromKey(TODAY), 1))],
  ['This Saturday', toKey(addDays(fromKey(TODAY), 6 - fromKey(TODAY).getDay()))],
];

/** Avocado Toast's prepare-ahead steps (Figma AI-agent-8). Other recipes show their own cooking steps. */
const PREP_STEPS: [string, string][] = [
  ['Check avocado ripeness', prep1],
  ['Portion the avocado', prep2],
  ['Freeze for later use', prep3],
];

interface AssistantSheetProps {
  /**
   * sheet = the phone bottom sheet. panel = the web AI-agent column (Figma "AI-agent-1…5", 497 wide):
   * overlay header on top, no scrim, and days are picked on the web month calendar instead of the DatePicker.
   */
  layout?: 'sheet' | 'panel';
  /** panel: closes the column (Escape, Finish planning). */
  onClose?: () => void;
  /** panel: tells the page when the conversation is waiting for a day from the calendar (picking), and when
   *  the calendar button has put the calendar in edit mode beside the column (edit, Figma L1 · Home(edit)-2/3).
   *  picked: the day and meal being planned, for the calendar to show.
   *  The column always sits beside the calendar (it pushes the page aside). */
  onPickingChange?: (state: {
    picking: boolean;
    edit: boolean;
    picked: { day: DayKey; meal: MealTime } | null;
    /** The meal time chosen before the ideas: the calendar only has to pick a day. */
    meal: MealTime | null;
    /** Rearrange my plans: the calendar picks days (no meal time), these so far; null = not picking days. */
    days: DayKey[] | null;
    /** Rearrange my plans, moving a meal: the days that already have that meal time (the calendar fades them). */
    moving: { recipeId: RecipeId; meal: MealTime; days: DayKey[] } | null;
  }) => void;
  /** panel: a day picked on the web calendar; a new object each time. */
  calendarPick?: { day: DayKey; meal: MealTime } | null;
  /** panel: a day tapped on the web calendar while picking days; a new object each time (it toggles). */
  calendarDay?: { day: DayKey } | null;
}

export function AssistantSheet({ layout = 'sheet', onClose, onPickingChange, calendarPick, calendarDay }: AssistantSheetProps = {}) {
  const panel = layout === 'panel';
  const dispatch = usePlannerDispatch();
  const planner = usePlanner();
  const [step, setStepOnly] = useState<Step>('start');
  // Web conversation: one entry per message, holding that message's latest step.
  const [log, setLog] = useState<Step[]>(['start']);
  const feedRef = useRef<HTMLDivElement>(null);
  const setStep = useCallback((to: Step) => {
    setStepOnly(to);
    setLog((l) => withStep(l, to));
  }, []);
  const [history, setHistory] = useState<Step[]>([]);
  // Find meals for me: the meal time, then the recipe picked.
  const [mealTime, setMealTime] = useState<MealTime>('breakfast');
  // What they feel like, when they asked for ideas by mood.
  const [ideaMoods, setIdeaMoods] = useState<Mood[]>([]);
  const [recipeId, setRecipeId] = useState<RecipeId>('avocado-toast');
  const recipe = RECIPES[recipeId];
  const [date, setDate] = useState<{ day: DayKey; meal: MealTime } | null>(null);
  // Rearrange my plans: the days, the option picked, and the changes offered (logged as one offer) with the ones still ticked.
  const [days, setDays] = useState<DayKey[]>([]);
  const [option, setOption] = useState<RearrangeOption | null>(null);
  const [ways, setWays] = useState<EasierWay[]>([]);
  const [moods, setMoods] = useState<Mood[]>([]);
  const [offer, setOffer] = useState<{ id: string; items: SuggestionItem[] } | null>(null);
  const [kept, setKept] = useState<string[]>([]);
  // A swap where the user took one of the other fitting meals instead: item id → recipe.
  const [instead, setInstead] = useState<Record<string, RecipeId>>({});
  // The meals ticked to move with their new days, the one whose day is being chosen, and the meals ticked to remove.
  const [moves, setMoves] = useState<Moves>({});
  const [movingKey, setMovingKey] = useState<string | null>(null);
  const [removes, setRemoves] = useState<string[]>([]);
  const [closing, setClosing] = useState(false);
  const sheetRef = useRef<HTMLElement>(null);

  // An offer closed or replaced without an answer is noted as ignored.
  const offerRef = useRef<{ id: string; items: SuggestionItem[] } | null>(null);
  const dropOffer = useCallback(() => {
    const o = offerRef.current;
    if (o) dispatch({ type: 'answerOffer', offerId: o.id, answers: o.items.map((i) => ({ itemId: i.id, outcome: 'ignored' as const })) });
    offerRef.current = null;
  }, [dispatch]);

  const close = useCallback(() => {
    dropOffer();
    if (panel) {
      onClose?.();
      return;
    }
    setClosing(true);
    setTimeout(() => dispatch({ type: 'setOverlay', overlay: null }), 300);
  }, [dispatch, panel, onClose, dropOffer]);

  const slots = useMemo(() => plansOn(planner, days), [planner, days]);
  const movingSlot = step === 'moveMeals' ? (slots.find((s) => slotKey(s) === movingKey) ?? null) : null;
  const movingTaken = useMemo(() => (movingSlot ? takenDays(planner, moves, movingSlot) : []), [planner, moves, movingSlot]);

  // Web: the day question (and calendar step) take a day picked on the page's month calendar.
  useEffect(() => {
    onPickingChange?.({
      picking: panel && (step === 'pickDay' || step === 'calendar' || step === 'rangeCalendar' || !!movingSlot),
      // Figma keeps the calendar in edit mode with the picked meal while the agent answers.
      edit: panel && ['calendar', 'dayPicked', 'prepLoading', 'prep', 'rangeCalendar', 'moveMeals'].includes(step),
      picked: date,
      meal: mealTime,
      days: !panel ? null : step === 'rangeCalendar' ? days : step === 'moveMeals' ? movingSlot && moves[slotKey(movingSlot)] ? [moves[slotKey(movingSlot)]!] : [] : null,
      moving: panel && movingSlot ? { recipeId: movingSlot.plan.recipeId, meal: movingSlot.plan.meal, days: movingTaken } : null,
    });
  }, [panel, step, date, mealTime, days, moves, movingKey, movingSlot, movingTaken, onPickingChange]);

  // What the calendar's next day is for (read when a day comes in, so an old one isn't taken again).
  const stepRef = useRef(step);
  const movingRef = useRef(movingKey);
  useEffect(() => {
    stepRef.current = step;
    movingRef.current = movingKey;
  }, [step, movingKey]);

  // Web: a day tapped on the month calendar while picking days goes in, or out again; while moving a meal it's its new day.
  useEffect(() => {
    if (!calendarDay || calendarDay.day < TODAY) return;
    const { day } = calendarDay;
    if (stepRef.current === 'moveMeals') {
      const key = movingRef.current;
      if (key) setMoves((m) => ({ ...m, [key]: day }));
      return;
    }
    setDays((list) => (list.includes(day) ? list.filter((d) => d !== day) : [...list, day]));
  }, [calendarDay]);

  useEffect(() => {
    if (!calendarPick) return;
    setDate(calendarPick);
    // Once the agent has answered, another pick only changes the date.
    const next = (s: Step): Step => (MESSAGE[s] === 'prep' ? s : 'dayPicked');
    setStepOnly(next);
    setLog((l) => withStep(l, next(l[l.length - 1])));
  }, [calendarPick]);

  // Web: bring the newest message into view from its top once it has rendered, so a long reply reads from its start
  // instead of the column jumping to the bottom while the reply is still easing in.
  useEffect(() => {
    const feed = feedRef.current;
    if (!panel || !feed) return;
    const frame = requestAnimationFrame(() => {
      const last = feed.querySelector<HTMLElement>(`.${styles.webMessage}:last-child`);
      const top = last ? last.getBoundingClientRect().top - feed.getBoundingClientRect().top + feed.scrollTop - 24 : feed.scrollHeight;
      feed.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(frame);
  }, [panel, log]);

  // Loading steps move on by themselves.
  useEffect(() => {
    const next = AUTO_NEXT[step];
    if (!next) return;
    const t = setTimeout(() => setStep(next), 1000);
    return () => clearTimeout(t);
  }, [step, setStep]);

  useEffect(() => {
    sheetRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && step !== 'calendar' && !(movingSlot && !panel) && close();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [close, step, movingSlot, panel]);

  const go = (to: Step) => {
    setHistory((h) => [...h, step]);
    setStep(to);
  };

  const back = () => {
    if (step === 'prepLoading' || step === 'prep') {
      setDate(null);
      // Picked from the calendar: the day question it came from is this one, so Back doesn't show it twice.
      setHistory((h) => (h[h.length - 1] === 'pickDay' ? h.slice(0, -1) : h));
      setStep('pickDay');
      return;
    }
    rewind(history[history.length - 1] ?? 'start');
    setHistory((h) => h.slice(0, -1));
  };

  /** Back to an earlier step. Web: the conversation is cut back to that message too, so nothing shows twice. */
  const rewind = (to: Step) => {
    setStepOnly(to);
    setLog((l) => {
      const i = l.map((x) => WEB_MESSAGE[x]).lastIndexOf(WEB_MESSAGE[to]);
      // Already there: the same list, so the web feed doesn't jump back to the message's top on every tick.
      if (i >= 0 && i === l.length - 1 && l[i] === to) return l;
      return i >= 0 ? [...l.slice(0, i), to] : withStep(l, to);
    });
  };

  const pickDate = (day: DayKey) => {
    setDate({ day, meal: mealTime });
    // Phone: straight to the reply, with the date at its top (showing it under the question first made it appear twice).
    setStep(panel ? 'dayPicked' : 'prepLoading');
  };

  const commit = () => {
    if (!date) return;
    dispatch({ type: 'addPlans', entries: [{ day: date.day, meal: date.meal, recipeId }] });
    dispatch({ type: 'selectDay', day: date.day });
  };

  const removeDate = () => {
    setDate(null);
    setStep('pickDay');
  };

  // Find meals for me: the suggestion rules (data/findMeals), worked out when the ideas are shown.
  const ideas = step === 'ideas' || log.includes('ideas') ? findMeals(planner, mealTime) : null;
  const moodIdeas = step === 'moodIdeas' || log.includes('moodIdeas') ? findMeals(planner, mealTime, ideaMoods) : null;
  const ideaMoodChoices = useMemo(() => mealMoods(planner, mealTime), [planner, mealTime]);
  const chooseMeal = (id: RecipeId) => {
    setRecipeId(id);
    go('mealLoading');
  };
  // Avocado Toast has prepare-ahead steps; any other meal shows its own steps (without their "1." numbers).
  const prepAhead = recipeId === 'avocado-toast';
  const prepSteps: [string, string][] = prepAhead
    ? PREP_STEPS
    : recipe.steps.map((st) => [st.text.replace(/^\d+\.\s*/, ''), st.image ?? recipe.thumb]);

  // Rearrange my plans
  const pickDays = (list: DayKey[]) => {
    const next = upcoming(list);
    const can = swapWays(planner, next);
    setDays(next);
    setOption((o) => (o === 'easier' && !can.length ? null : o));
    setMoves({});
    setMovingKey(null);
    setRemoves([]);
    setMoods([]);
    // Their own habit is the first guess of what easier means; they can untick it.
    setWays(can.includes('time') && rushedWeekday(planner, next) !== null ? ['time'] : []);
    go('options');
  };
  const moved = option === 'move' ? slots.filter((s) => slotKey(s) in moves) : [];
  const removed = option === 'remove' ? slots.filter((s) => removes.includes(slotKey(s))) : [];
  // Only the ways that would change one of the meals are offered, so no choice leads nowhere.
  const easyWays = useMemo(() => (days.length ? swapWays(planner, days) : []), [planner, days]);
  const moodChoices = useMemo(() => (days.length ? swapMoods(planner, days) : []), [planner, days]);
  const pickedMoods = ways.includes('mood') ? moods.filter((m) => moodChoices.includes(m)) : [];
  /** The user's own moves and removals, for the plan. */
  const ownChanges = (): SuggestedChange[] => [
    ...moved.flatMap<SuggestedChange>((s) => {
      const to = moves[slotKey(s)];
      return to ? [{ kind: 'move', recipeId: s.plan.recipeId, from: { day: s.day, meal: s.plan.meal }, to: { day: to, meal: s.plan.meal } }] : [];
    }),
    ...removed.map<SuggestedChange>((s) => ({ kind: 'remove', recipeId: s.plan.recipeId, from: { day: s.day, meal: s.plan.meal } })),
  ];
  const rushedDay = rushedWeekday(planner, days);
  /** On to the next step from `from`. Web: an earlier message can be answered again, so what followed it goes. */
  const goFrom = (from: Step, to: Step) => {
    rewind(from);
    setHistory((h) => [...(h.includes(from) ? h.slice(0, h.indexOf(from)) : h), from]);
    setStep(to);
  };
  /** Craving something?: the moods, on their own page. From the ideas for a mood, back to the same page with the moods still picked. */
  const askMood = (from: Step) => {
    if (from === 'ideas') return goFrom('ideas', 'moodAsk');
    rewind('moodAsk');
    setHistory((h) => (h.includes('moodAsk') ? h.slice(0, h.indexOf('moodAsk')) : h));
  };
  const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const pickOption = (o: RearrangeOption) => {
    rewind('options');
    setOption(o);
  };
  const toggleMove = (s: PlannedSlot) => {
    const key = slotKey(s);
    rewind('moveMeals');
    if (key in moves) {
      const rest = Object.fromEntries(Object.entries(moves).filter(([k]) => k !== key));
      setMoves(settleMoves(planner, slots, rest));
      if (movingKey === key) setMovingKey(null);
      return;
    }
    setMoves({ ...moves, [key]: null });
    // Ticked: straight to its new day.
    setMovingKey(key);
    // Its new day opens under the meal, which can be below the fold: bring it into view.
    requestAnimationFrame(() => feedRef.current?.querySelector(`[data-move="${key}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  };
  const toggleRemove = (s: PlannedSlot) => {
    rewind('removeMeals');
    setRemoves((list) => toggle(list, slotKey(s)));
  };
  /** Next under "What would help?": on to the step of the option picked. */
  const startOption = () => {
    if (!option) return;
    setMovingKey(null);
    if (option === 'easier') setWays((list) => list.filter((w) => easyWays.includes(w)));
    goFrom('options', option === 'move' ? 'moveMeals' : option === 'remove' ? 'removeMeals' : 'easierAsk');
  };
  const toggleWay = (w: EasierWay) => {
    rewind('easierAsk');
    setWays((list) => toggle(list, w));
    // The moods open under the last choice, below the fold on a phone: bring them into view.
    if (w === 'mood' && !ways.includes('mood')) {
      requestAnimationFrame(() => feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: 'smooth' }));
    }
  };
  const toggleMood = (m: Mood) => {
    rewind('easierAsk');
    setMoods((list) => toggle(list, m));
  };
  /** What they asked for, short, for the chip above the changes: "Less time · Warm". */
  const askedLabel = () => {
    const picked = [
      ...EASIER_WAYS.filter((w) => w.id !== 'mood' && ways.includes(w.id)).map((w) => ({ ...w, short: w.id === 'cooked' ? 'Cooked before' : w.label })),
      ...MOODS.filter((m) => pickedMoods.includes(m.id)).map((m) => ({ ...m, short: m.label })),
    ];
    if (picked.length === 1) return picked[0].label;
    if (picked.length <= 2) return picked.map((p) => p.short).join(' · ');
    return pickedMoods.length ? `${picked.length} things you picked` : `${picked.length} ways to make it easier`;
  };
  const showChanges = (from: Step) => {
    if (!days.length) return;
    dropOffer();
    const items = suggestSwaps(planner, days, ways, pickedMoods);
    const next = { id: `offer-${Date.now()}`, items };
    if (items.length) dispatch({ type: 'logOffer', offer: { id: next.id, at: Date.now(), mode: 'together', items } });
    offerRef.current = items.length ? next : null;
    setOffer(next);
    setKept(items.map((i) => i.id));
    setInstead({});
    goFrom(from, 'changesLoading');
  };
  const confirmChanges = () => {
    const own = ownChanges();
    const swaps = step === 'changes' ? offer : null;
    if (!swaps && !own.length) return;
    const no = swaps ? swaps.items.filter((i) => !kept.includes(i.id)) : [];
    if (swaps && no.length) dispatch({ type: 'answerOffer', offerId: swaps.id, answers: no.map((i) => ({ itemId: i.id, outcome: 'dismissed' as const })) });
    // A swap changed to another meal is saved as that meal (outcome 'changed', so the log knows the pick wasn't ours).
    const items = (swaps ? kept : []).map((itemId) => {
      const item = swaps?.items.find((i) => i.id === itemId);
      const to = instead[itemId];
      return item?.change.kind === 'swap' && to && to !== item.change.toRecipeId ? { itemId, final: { ...item.change, toRecipeId: to } } : { itemId };
    });
    dispatch({ type: 'applySuggestedChanges', offerId: swaps?.items.length ? swaps.id : undefined, items, own });
    offerRef.current = null;
    // The days that changed turn green while the message shows, as for "Plans added!": where a meal moved to, was
    // swapped or was taken off. (The web's snack bar has its own timer and Undo.)
    const swapped = items.flatMap(({ itemId }) => {
      const change = swaps?.items.find((i) => i.id === itemId)?.change;
      return change?.kind === 'swap' ? [change.at.day] : [];
    });
    const changed = [...new Set([...own.flatMap((c) => (c.kind === 'move' ? [c.to.day] : c.kind === 'remove' ? [c.from.day] : [])), ...swapped])];
    dispatch({ type: 'showToast', toast: { kind: 'ok', text: 'Plans rearranged', undo: true, durationMs: 5000, days: changed } });
    // Show where the first moved meal went, or the first of the days.
    const first = own.flatMap((c) => (c.kind === 'move' ? [c.to.day] : [])).sort()[0] ?? upcoming(days)[0];
    if (first) dispatch({ type: 'selectDay', day: first });
    close();
  };
  // The days picked, for the chip: a run of days as "first – last", a few days by name, more as a count.
  const daysLabel = (() => {
    const list = upcoming(days);
    if (!list.length) return null;
    if (list.length === 1) return chipLabel(list[0]);
    if (list.length > 2 && daysBetween(list[0], list[list.length - 1]).length === list.length) return `${chipLabel(list[0])} – ${chipLabel(list[list.length - 1])}`;
    return list.length <= 3 ? list.map(chipLabel).join(', ') : `${list.length} days`;
  })();
  const checkBox = (on: boolean, label: string, toggle: () => void, role: 'checkbox' | 'radio' = 'checkbox') => (
    <button type="button" className={styles.check} role={role} aria-checked={on} aria-label={label} onClick={toggle}>
      <CheckRound checked={on} size={16} />
    </button>
  );
  /** What a meal needs from the shop, as Figma checklist items: name, how many, unit. */
  const needsRow = (at: { day: DayKey; meal: MealTime }, id: RecipeId) => {
    // The ones the pantry has none of, as the card's "Needs 1" counts them.
    const out = RECIPES[id].ingredients.filter((i) => isOut(pantryStock(planner.pantry, i.name, i.unit))).map((i) => i.name);
    const needs = planNeeds({ ...planner, cart: [] }, [{ ...at, recipeId: id }]).filter((n) => out.includes(n.name));
    return needs.length > 0 && (
      <div className={`${styles.needs} hide-scrollbar`} role="group" aria-label={`To buy for ${RECIPES[id].name}`}>
        {needs.map((n) => (
          <DataDisplay
            key={n.name}
            type="transparent"
            pill
            className={styles.need}
            labelClassName={styles.needLabel}
            label={n.name}
            quantity={n.amount}
            quantityClassName={styles.needQuantity}
            unit={n.unit.charAt(0).toUpperCase() + n.unit.slice(1).toLowerCase()}
          />
        ))}
      </div>
    );
  };
  /** A swap's meal in one short line: "Easy to cook · 15min · Needs 1" (how many ingredients, when they asked for fewer). */
  const choiceNote = (id: RecipeId) => {
    const a = availability(planner, id);
    const n = RECIPES[id].ingredients.length;
    const note = ways.includes('ingredients') ? mealNote(id).replace(/^[^·]+/, `${n} ingredients `) : mealNote(id);
    return `${note} · ${a.kind === 'needs' ? `Needs\u00a0${a.missing}` : 'Available'}`;
  };

  /** One swap (Figma create-a-plan-1): the planned meal, then one card for each meal that fits (ours first, then the
   *  others that pass the same test) and one to keep the meal as it is. The picked card shows what it needs. */
  const changeRow = (item: SuggestionItem) => {
    const c = item.change;
    const name = RECIPES[c.recipeId].name;
    const on = kept.includes(item.id);

    if (c.kind === 'swap') {
      // Meals another ticked swap brings in aren't offered here, so one meal isn't brought in twice.
      const elsewhere = new Set(
        (offer?.items ?? []).flatMap((i) =>
          i.id !== item.id && kept.includes(i.id) && i.change.kind === 'swap' ? [instead[i.id] ?? i.change.toRecipeId] : [],
        ),
      );
      const picked: RecipeId | 'keep' = on ? (instead[item.id] ?? c.toRecipeId) : 'keep';
      const fitting = [c.toRecipeId, ...(item.alternatives ?? []).map((a) => a.recipeId)].filter((id) => id === picked || !elsewhere.has(id));
      const choose = (to: RecipeId | 'keep') => {
        if (to === 'keep') return setKept((k) => k.filter((x) => x !== item.id));
        setInstead((m) => ({ ...m, [item.id]: to }));
        setKept((k) => (k.includes(item.id) ? k : [...k, item.id]));
      };
      // Why the picked meal fits. Picked by mood alone there is nothing to add: they just chose the mood.
      const why = picked === 'keep' ? item.why && 'your plan stays as it is.' : picked === c.toRecipeId ? item.why : item.alternatives?.find((a) => a.recipeId === picked)?.reasons[0]?.text;
      const card = (id: RecipeId, to: RecipeId | 'keep') => {
        const label = to === 'keep' ? `Keep ${name}` : RECIPES[id].name;
        return (
          <div key={to} className={styles.choiceCard}>
            <MealRow
              className={styles.choice}
              name={label}
              image={RECIPES[id].thumb}
              description={choiceNote(id)}
              trailing={<CheckRound checked={picked === to} size={16} />}
              ariaLabel={`${label}${picked === to ? ', picked' : ''}`}
              onClick={() => choose(to)}
            />
            {picked === to && needsRow(c.at, id)}
          </div>
        );
      };
      return (
        <div key={item.id} className={styles.swapGroup} role="group" aria-label={`Instead of ${name}, ${chipLabel(c.at.day)}`}>
          <div className={styles.planned}>
            <span className={styles.swapNote}>Planned meal</span>
            <DataDisplay
              type="edit"
              picked
              className={styles.dateChip}
              image={RECIPES[c.recipeId].thumb}
              marker={<MealMarker meal={c.at.meal} size="md" />}
              label={chipLabel(c.at.day)}
            />
          </div>
          <div className={styles.swapMeals}>
            <div className={styles.swapHeader}>
              <h3 className={styles.section}>
                <Icon name="swapDiagonal" size={16} />
                Pick a meal to change
              </h3>
              {why && <p className={styles.swapNote}>{why.charAt(0).toUpperCase() + why.slice(1)}</p>}
            </div>
            <div className={styles.choiceCards}>
              {fitting.map((id) => card(id, id))}
              {card(c.recipeId, 'keep')}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  /** One planned meal with its day, to tick (Move, Remove). */
  const mealTick = (slot: PlannedSlot, on: boolean, tick: () => void) => {
    const { name, thumb } = RECIPES[slot.plan.recipeId];
    return (
      <ListItem
        key={slotKey(slot)}
        className={styles.changeItem}
        image={thumb}
        mealTime={slot.plan.meal}
        label={
          <span className={styles.change}>
            <span>{name}</span>
            <small>{chipLabel(slot.day)}</small>
          </span>
        }
        iconButton={checkBox(on, `${name}, ${chipLabel(slot.day)}`, tick)}
      />
    );
  };

  /** Move, Remove: makes the changes, once every meal ticked to move has its new day. */
  const confirmOwn = (
    <Button variant="default" disabled={(!moved.length && !removed.length) || moved.some((m) => !moves[slotKey(m)])} onClick={confirmChanges}>
      Confirm
    </Button>
  );

  /** The mood choices, as pills. */
  const moodPills = (choices: Mood[], picked: Mood[], onToggle: (m: Mood) => void) => (
    <div className={styles.mealTimes} role="group" aria-label="What are you in the mood for?">
      {MOODS.filter((m) => choices.includes(m.id)).map((m) => (
        <DataDisplay key={m.id} label={m.label} selected={picked.includes(m.id)} pressed={picked.includes(m.id)} onClick={() => onToggle(m.id)} />
      ))}
    </div>
  );
  /** Under the ideas, when none of them fits: by mood, or the whole recipe list. */
  const ideaButtons = (from: Step) => (
    <>
      {ideaMoodChoices.length > 0 && (
        <Button variant="outline" onClick={() => askMood(from)}>
          {from === 'moodIdeas' ? 'Something else?' : 'Craving something?'}
        </Button>
      )}
      <Button variant="default" onClick={() => go('browse')}>
        See others
      </Button>
    </>
  );

  const hint = (text: string) => () => dispatch({ type: 'showToast', toast: { kind: 'hint', text, durationMs: 2200 } });

  /** Find meals for me: a section header, a line under it, and its meals as Figma meal-cards (type=detail). */
  const ideaSection = (icon: IconName, title: string, ids: RecipeId[], note?: string) => (
    <div className={panel ? styles.webMeals : styles.mealGroup}>
      {panel ? (
        <SectionHeader size="lg" as="h3" titleStyle="label-xlg-medium" icon={<Icon name={icon} size={24} />} title={title} />
      ) : (
        <h3 className={styles.section}>
          <Icon name={icon} size={16} />
          {title}
        </h3>
      )}
      {note && <p className={styles.sectionNote}>{note}</p>}
      <div className={styles.mealRows}>
        {ids.map((id) => {
          const a = availability(planner, id);
          return (
            <MealRow
              key={id}
              name={RECIPES[id].name}
              image={RECIPES[id].thumb}
              description={mealNote(id)}
              trailing={<AvailabilityChip availability={a} />}
              ariaLabel={`${RECIPES[id].name}, ${mealNote(id)}, ${availabilityLabel(a)}`}
              onClick={() => chooseMeal(id)}
            />
          );
        })}
      </div>
    </div>
  );

  // --- Building blocks ------------------------------------------------------
  const topChip = (chip: ReactNode) => (
    <div className={styles.top}>
      <button type="button" className={styles.back} aria-label="Back" onClick={back}>
        <Icon name="backCircle" size={44} />
      </button>
      {chip}
    </div>
  );
  // What the user picked, shown at the top: Figma .list-items (image + label)
  const promptChip = (icon: IconName, text: string) => (
    <ListItem picked labelColor="#335c45" image={<Icon name={icon} size={39} />} label={text} />
  );
  const mealChip = <ListItem picked labelColor="var(--text-action)" image={recipe.thumb} label={recipe.name} />;
  // selected-date-1: Figma data-display (type=edit) with the meal photo, meal-time + date, and ×
  const dateChip = date && (
    <DataDisplay
      type="edit"
      picked
      className={styles.dateChip}
      image={recipe.thumb}
      marker={<MealMarker meal={date.meal} size="md" />}
      label={chipLabel(date.day)}
      onRemove={removeDate}
      removeLabel={`Remove ${chipLabel(date.day)}`}
    />
  );
  const question = <h2 className={styles.heading}>Which days would you<br />like to plan meals for?</h2>;
  const dayPicker = (
    <div className={styles.pick}>
      <button type="button" className={styles.calendarButton} aria-label="Choose a date" onClick={() => go('calendar')}>
        <Icon name="calendar" size={24} />
      </button>
      <div className={`${styles.quickDays} hide-scrollbar`}>
        {QUICK_DAYS.map(([label, day]) => (
          <DataDisplay
            key={day}
            className={date?.day === day ? styles.on : undefined}
            label={label}
            pressed={date?.day === day}
            onClick={() => pickDate(day)}
          />
        ))}
      </div>
    </div>
  );

  // --- Steps ----------------------------------------------------------------
  /**
   * One "message": what the user picked (chip), the reply (body) and, on the web, the picked date
   * under the day question (after).
   */
  const render = (s: Step) => {
  let body: ReactNode;
  let chip: ReactNode;
  let after: ReactNode;
  const inputLabel = '';
  const placeholder = 'Enter a message';

  switch (s) {
    case 'start':
      body = (
        <>
          <h2 className={`${styles.heading} ${styles.first}`}>How can I help you<br />to plan a meal today?</h2>
          <div className={styles.options}>
            <ListItem image={<Icon name="recipeLg" size={39} />} label="Find meals for me" onClick={() => go('mealTime')} />
            {/* Only when there are plans from today on to change. */}
            {hasPlansToChange(planner) && (
              <ListItem
                image={<Icon name="monthlyCalendar" size={39} />}
                label="Rearrange my plans"
                onClick={() => go('rangeAsk')}
              />
            )}
          </div>
        </>
      );
      break;

    case 'mealTime':
      chip = promptChip('recipeLg', 'Find meals for me');
      body = (
        <>
          <h2 className={styles.heading}>Which meal<br />are you planning?</h2>
          <div className={styles.mealTimes}>
            {MEAL_TIMES.map((m) => (
              <DataDisplay
                key={m}
                marker={<MealMarker meal={m} size="md" />}
                label={MEAL_LABEL[m]}
                onClick={() => {
                  setMealTime(m);
                  setIdeaMoods([]);
                  setDate(null);
                  // Web: an earlier question can be answered again; what followed it goes.
                  rewind('mealTime');
                  setHistory(['start', 'mealTime']);
                  setStep('ideasLoading');
                }}
              />
            ))}
          </div>
        </>
      );
      break;

    case 'ideasLoading':
    case 'ideas':
    case 'moodLoading':
    case 'moodIdeas': {
      const byMood = s === 'moodLoading' || s === 'moodIdeas';
      const found = byMood ? moodIdeas : ideas;
      const moodLabel = ideaMoods.length > 3 ? `${ideaMoods.length} moods` : MOODS.filter((m) => ideaMoods.includes(m.id)).map((m) => m.label).join(' · ');
      chip = <ListItem picked labelColor="var(--text-action)" image={<Icon name="recipeLg" size={39} />} mealTime={mealTime} label={byMood ? moodLabel : MEAL_LABEL[mealTime]} />;
      body = (s === 'ideas' || s === 'moodIdeas') && (
        <>
          <h2 className={styles.heading}>{byMood ? <>Ideas for<br />your mood</> : <>Here&rsquo;s your<br />suggested meal ideas</>}</h2>
          {!found ? (
            <p className={styles.empty}>Nothing to suggest yet. Pick any meal, or add what&rsquo;s in your kitchen and ideas will show up here.</p>
          ) : (
            <>
              {ideaSection('starOutlined', 'Best pick for you', [found.best], found.why)}
              {found.more.length > 0 && ideaSection('recipe', 'More ideas', found.more)}
            </>
          )}
          {/* The buttons stay in view under the list (see actions); on the web an answered message keeps its own. */}
          {panel && step !== s && <div className={styles.buttonRow}>{ideaButtons(s)}</div>}
        </>
      );
      break;
    }

    case 'moodAsk':
      chip = promptChip('recipeLg', 'Craving something');
      body = (
        <>
          <h2 className={styles.heading}>What are you<br />in the mood for?</h2>
          {moodPills(ideaMoodChoices, ideaMoods, (m) => {
            rewind('moodAsk');
            setIdeaMoods((list) => toggle(list, m));
          })}
          <div className={styles.buttonRow}>
            <Button variant="default" disabled={!ideaMoods.length} onClick={() => goFrom('moodAsk', 'moodLoading')}>
              Show ideas
            </Button>
          </div>
        </>
      );
      break;

    case 'browse':
      chip = promptChip('recipeLg', 'See others');
      body = (
        <>
          <h2 className={styles.heading}>Pick any meal</h2>
          <div className={styles.browse}>
            <ChooseRecipe flush showAll={panel} listHeight={panel ? 477 : 360} onChoose={chooseMeal} />
          </div>
        </>
      );
      break;

    case 'mealLoading':
    case 'pickDay':
      chip = mealChip;
      body = s === 'pickDay' && (
            <>
              {question}
              {dayPicker}
            </>
      );
      break;

    case 'calendar':
    case 'dayPicked':
      // Web: the day question stays where it was; the picked date follows it on the right.
      if (panel) {
        chip = mealChip;
        body = (
          <>
            {question}
            {dayPicker}
          </>
        );
        after = s === 'dayPicked' && dateChip;
        break;
      }
      body = (
        <>
          <h2 className={`${styles.heading} ${styles.first}`}>Which days would you<br />like to plan meals for?</h2>
          {dayPicker}
          {s === 'dayPicked' && <div className={styles.dateWrap}>{dateChip}</div>}
        </>
      );
      break;

    case 'prepLoading':
    case 'prep':
      if (!panel) chip = dateChip;
      body = s === 'prep' && (
        <>
          {(
            <>
              {prepAhead ? (
                <h2 className={styles.heading}>Here&rsquo;s what to prepare<br />ahead of time</h2>
              ) : (
                <h2 className={styles.heading}>Here&rsquo;s how<br />to make it</h2>
              )}
              <div className={styles.prepSteps}>
                {prepSteps.map(([text, img], i) => (
                  <ListItem key={text} image={img} icon={<Count value={i + 1} type="fill" />} label={text} />
                ))}
              </div>
              <div className={styles.buttonRow}>
                <Button variant="outline"
                  onClick={() => {
                    commit();
                    setDate(null);
                    // The next one may be for another meal: ask again, from a clean conversation.
                    setHistory(['start']);
                    rewind('mealTime');
                  }}
                >
                  Make another
                </Button>
                <Button
                  variant="default"
                  onClick={() => {
                    commit();
                    dispatch({ type: 'showToast', toast: { kind: 'ok', text: 'Plan saved!', durationMs: 2200 } });
                    close();
                  }}
                >
                  Finish planning
                </Button>
              </div>
            </>
          )}
        </>
      );
      break;

    case 'rangeAsk':
    case 'rangeCalendar':
      chip = promptChip('monthlyCalendar', 'Rearrange my plans');
      body = (
        <>
          <h2 className={styles.heading}>Which days do you<br />want to rearrange?</h2>
          <div className={styles.pick}>
            <button
              type="button"
              className={styles.calendarButton}
              aria-label="Choose the days"
              aria-pressed={step === 'rangeCalendar'}
              onClick={() => (step === 'rangeCalendar' ? setStep('rangeAsk') : go('rangeCalendar'))}
            >
              <Icon name="calendar" size={24} />
            </button>
            <div className={`${styles.quickDays} hide-scrollbar`}>
              {QUICK_RANGES.map(([label, from, to]) => (
                <DataDisplay key={label} label={label} onClick={() => pickDays(daysBetween(from, to))} />
              ))}
            </div>
          </div>
          {/* Web: days are tapped on the month calendar beside the column; they show here, then Next. */}
          {panel && step === 'rangeCalendar' && (
            <>
              <div className={styles.pickedDays}>
                {upcoming(days).length ? (
                  upcoming(days).map((d) => (
                    <DataDisplay key={d} label={chipLabel(d)} onRemove={() => setDays((list) => list.filter((x) => x !== d))} removeLabel={`Remove ${chipLabel(d)}`} />
                  ))
                ) : (
                  <p className={styles.note}>Tap days on the calendar. You can choose multiple days.</p>
                )}
              </div>
              <div className={styles.buttonRow}>
                <Button variant="default" disabled={!days.length} onClick={() => pickDays(days)}>
                  Next
                </Button>
              </div>
            </>
          )}
        </>
      );
      break;

    case 'options': {
      // The days picked (the back arrow picks other days).
      chip = daysLabel && promptChip('monthlyCalendar', daysLabel);
      const count = plansOn(planner, days).length;
      body = count ? (
        <>
          <h2 className={styles.heading}>What would help?</h2>
          <p className={styles.note}>
            {count} meal{count === 1 ? '' : 's'} planned.
          </p>
          <div className={styles.options} role="radiogroup" aria-label="What would help?">
            {REARRANGE_OPTIONS.filter((o) => o.id !== 'easier' || easyWays.length > 0).map((o) => (
              <ListItem key={o.id} label={o.label} iconButton={checkBox(option === o.id, o.label, () => pickOption(o.id), 'radio')} />
            ))}
          </div>
          <div className={styles.buttonRow}>
            <Button variant="default" disabled={!option} onClick={startOption}>
              Next
            </Button>
          </div>
        </>
      ) : (
        <>
          <h2 className={styles.heading}>Nothing to rearrange<br />on these days</h2>
          <p className={styles.note}>There are no meals left to cook here.</p>
          <div className={styles.buttonRow}>
            <Button variant="outline" onClick={() => rewind('rangeAsk')}>
              Pick other days
            </Button>
          </div>
        </>
      );
      break;
    }

    case 'moveMeals': {
      chip = promptChip('monthlyCalendar', 'Move meals to other days');
      body = (
        <>
          <h2 className={styles.heading}>Which meals do you<br />want to move?</h2>
          <p className={styles.note}>
            {panel ? 'Tick a meal, then tap its new day on the calendar.' : 'Tick a meal, then choose its new day.'}
          </p>
          <div className={styles.options}>
            {slots.map((slot) => {
              const key = slotKey(slot);
              const on = key in moves;
              const to = moves[key];
              return (
                <div key={key} className={styles.moveMeal} data-move={key}>
                  {mealTick(slot, on, () => toggleMove(slot))}
                  {on && (
                    <DataDisplay
                      className={styles.newDay}
                      label={to ? `Move to ${chipLabel(to)}` : 'Choose a new day'}
                      selected={movingKey === key && s === step}
                      aria-label={`${RECIPES[slot.plan.recipeId].name}: ${to ? `move to ${chipLabel(to)}, change the day` : 'choose a new day'}`}
                      onClick={() => {
                        rewind('moveMeals');
                        setMovingKey(key);
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </>
      );
      break;
    }

    case 'removeMeals':
      chip = promptChip('monthlyCalendar', 'Remove some meals');
      body = (
        <>
          <h2 className={styles.heading}>Which meals do you<br />want to remove?</h2>
          <p className={styles.note}>Tick the meals to take off your plan.</p>
          <div className={styles.options}>
            {slots.map((slot) => mealTick(slot, removes.includes(slotKey(slot)), () => toggleRemove(slot)))}
          </div>
        </>
      );
      break;

    case 'easierAsk':
      chip = promptChip('monthlyCalendar', 'Swap for easier meals');
      body = (
        <>
          <h2 className={styles.heading}>What would make<br />it easier?</h2>
          {rushedDay !== null && easyWays.includes('time') && (
            <p className={styles.note}>You often skip meals on {WEEKDAY_NAMES[rushedDay]}s because of time.</p>
          )}
          <div className={styles.options}>
            {EASIER_WAYS.filter((w) => easyWays.includes(w.id)).map((w) => (
              <ListItem key={w.id} label={w.label} iconButton={checkBox(ways.includes(w.id), w.label, () => toggleWay(w.id))} />
            ))}
          </div>
          {ways.includes('mood') && moodChoices.length > 0 && (
            <div className={styles.moods}>
              <h3>What are you in the mood for?</h3>
              {moodPills(moodChoices, moods, toggleMood)}
            </div>
          )}
          <div className={styles.buttonRow}>
            <Button variant="default" disabled={!ways.length || (ways.includes('mood') && !pickedMoods.length)} onClick={() => showChanges('easierAsk')}>
              Show changes
            </Button>
          </div>
        </>
      );
      break;

    case 'changesLoading':
    case 'changes':
      // What easier means to them.
      chip = promptChip('monthlyCalendar', askedLabel());
      body = s === 'changes' && offer && (
        offer.items.length ? (
          <>
            <h2 className={styles.heading}>Here&rsquo;s what could change</h2>
            <div className={styles.swaps}>{offer.items.map(changeRow)}</div>
          </>
        ) : (
          <>
            <h2 className={styles.heading}>I couldn&rsquo;t find<br />a change for this</h2>
            <p className={styles.note}>No other meal does better on what you picked. Try another option, or other days.</p>
            <div className={styles.buttonRow}>
              <Button variant="outline" onClick={back}>
                Pick other options
              </Button>
            </div>
          </>
        )
      );
      break;
  }

  return { chip, body, after, inputLabel, placeholder };
  };

  const current = render(step);
  const { inputLabel, placeholder } = current;
  // Ideas: the buttons sit above the message box, always in view, and the meals scroll behind them.
  // The same for Confirm under the swaps; on the phone that step has no message box, as in Figma, so the cards get its room.
  const confirming = step === 'changes' && !!offer?.items.length;
  const actions =
    step === 'ideas' || step === 'moodIdeas' ? (
      ideaButtons(step)
    ) : confirming ? (
      // Other options: the back arrow at the top.
      <Button variant="default" disabled={!kept.length} onClick={confirmChanges}>
        Confirm
      </Button>
    ) : step === 'moveMeals' || step === 'removeMeals' ? (
      // In view without scrolling, however many meals there are.
      confirmOwn
    ) : null;
  const noMessage = confirming && !panel;

  return (
    <>
      {!panel && <div className={`${styles.scrim} ${closing ? styles.fadeOut : ''}`} onClick={close} />}
      <section
        ref={sheetRef}
        className={`${panel ? styles.panel : styles.sheet} ${closing ? styles.out : ''}`}
        role={panel ? 'complementary' : 'dialog'}
        aria-modal={panel ? undefined : true}
        aria-label="Plan a meal"
        tabIndex={-1}
      >
        {panel ? (
          <div className={styles.panelHeader}>
            <PanelHeader
              onCollapse={close}
              actions={[
                { icon: 'share', label: 'Share', onClick: hint('Sharing isn’t built yet') },
                { icon: 'bookmark', label: 'Bookmark', onClick: hint('Bookmarks aren’t built yet') },
              ]}
            />
          </div>
        ) : (
          <div className={styles.handle}>
            <i />
          </div>
        )}
        <div ref={feedRef} className={`${styles.feed} ${actions ? styles.withActions : ''} ${noMessage ? styles.noMessage : ''} hide-scrollbar`} style={panel || actions ? undefined : { bottom: inputLabel ? 112 : 128 }}>
          {/* A new key per message replays the "message arrives" animation. A loading step and the
              reply after it share a key, so the reply just appears under the choice that stays put. */}
          {panel ? (
            // Web: the whole conversation stays, newest at the bottom (Figma content-list, 72px apart).
            <div className={styles.conversation}>
              {log.map((s, i) => {
                const m = render(s);
                return (
                  <div className={styles.webMessage} key={`${i}-${WEB_MESSAGE[s]}`}>
                    {m.chip && <div className={styles.userChip}>{m.chip}</div>}
                    {m.body && <div className={styles.webBody}>{m.body}</div>}
                    {m.after && <div className={styles.userChip}>{m.after}</div>}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={styles.body} key={MESSAGE[step]}>
              {current.chip && topChip(current.chip)}
              {current.body}
            </div>
          )}
        </div>
        {actions && <div className={`${styles.actions} ${noMessage ? styles.noMessage : ''}`}>{actions}</div>}
        {!noMessage && <div className={styles.message}>
          {inputLabel && <div className={styles.messageLabel}>{inputLabel}</div>}
          <label className={styles.input}>
            <span className={styles.inputIcon}>
              <Icon name="message" size={42} />
            </span>
            <input type="text" placeholder={placeholder} aria-label={placeholder} />
          </label>
        </div>}
      </section>
      {step === 'rangeCalendar' && !panel && <DatePicker days={days} onPickDays={pickDays} onClose={() => setStep('rangeAsk')} />}
      {movingSlot && !panel && (
        <DatePicker
          key={movingKey}
          meal={movingSlot.plan.meal}
          current={moves[slotKey(movingSlot)] ?? movingSlot.day}
          blocked={movingTaken}
          onPick={(day) => {
            setMoves((m) => ({ ...m, [slotKey(movingSlot)]: day }));
            setMovingKey(null);
          }}
          onClose={() => setMovingKey(null)}
        />
      )}
      {step === 'calendar' && !panel && (
        <DatePicker
          meal={mealTime}
          onPick={pickDate}
          onClose={() => setStep(history[history.length - 1] ?? 'pickDay')}
        />
      )}
    </>
  );
}
