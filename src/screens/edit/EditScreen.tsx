import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../components/Button';
import { CroppedImage } from '../../components/CroppedImage';
import { Calendar } from '../../components/Calendar';
import { Checkbox, Switch, OverlayHeader } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { Toast } from '../../components/Toast';
import { Link } from '../../components/Link';
import { RECIPES, hasRecipePage } from '../../data/recipes';
import { MEAL_LABEL, type DayKey, type MealTime, type PlannedMeal, type PlanEntry, type RecipeId } from '../../data/types';
import { TODAY, chipLabel, shortLabel } from '../../lib/dates';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { mealsOn } from '../../state/plannerReducer';
import { useMealDrag } from '../../web/useMealDrag';
import { HomeRecipeList, RecipeDragGhost } from '../HomeRecipeList';
import { MealTimeSelect } from './MealTimeSelect';
import { learn, suggestedDays, type History, type Suggestion } from './repeatPattern';
import styles from './EditScreen.module.css';

type EditToast =
  | { kind: 'hint' | 'ok' | 'fail'; text: string }
  | { kind: 'deleted'; text: string }
  | { kind: 'placed'; text: string }
  | { kind: 'sugg'; pattern: string; ends: string };

/** A card on the selected day: its meal time and recipe (a day can have two dinners). */
type PlanKey = string;
const keyOf = (p: { meal: MealTime; recipeId: string }): PlanKey => `${p.meal}|${p.recipeId}`;
const mealOf = (key: PlanKey) => key.split('|')[0] as MealTime;
const recipeOf = (key: PlanKey) => key.split('|')[1] as RecipeId;

interface Drag {
  meal: PlanKey;
  x: number;
  y: number;
  overDay: DayKey | null;
  nearBin: boolean;
}

const PAST_MSG = "Can't plan a day that has passed";
const DONE_MSG = "Can't move a meal you've already cooked or skipped";
const HINT: EditToast = { kind: 'hint', text: 'Hold and drag a recipe onto a day' };

/**
 * Edit plans (Figma edit-1 … edit-3, drag-1 … drag-6): plan and edit on one screen. The calendar is
 * calendar-base state=open with the recipe shelf: drag a recipe onto a day to plan it there, or on an
 * empty day tap Recipe to search for one. Meals of the selected day can be moved or copied by dragging
 * them onto days, given another meal time, or deleted.
 */
export function EditScreen() {
  const state = usePlanner();
  const { plans, selectedDay, editBase, toast: arrivedToast } = state;
  // The plans when Edit opened (kept through the recipe search), to tell which days changed on Done.
  const [startPlans] = useState(editBase ?? plans);
  const dispatch = usePlannerDispatch();
  const meals = mealsOn(plans, selectedDay);
  const planOf = (key: PlanKey) => meals.find((p) => keyOf(p) === key);

  const [picked, setPicked] = useState<PlanKey | null>(null);
  const [keep, setKeep] = useState(true);
  const [history, setHistory] = useState<History>({});
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  /** Plans added by accepting a suggestion, so "×" can take them back. */
  const [added, setAdded] = useState<PlanEntry[] | null>(null);
  const [deleted, setDeleted] = useState<{ day: DayKey; meals: PlannedMeal[] } | null>(null);
  /** The last drop (copied or moved), so Undo can take it back. */
  const [placed, setPlaced] = useState<{ from: DayKey; to: DayKey; plan: PlannedMeal; moved: boolean } | null>(null);
  /** Meals ticked with the checkbox above each card, to remove together. */
  const [checked, setChecked] = useState<PlanKey[]>([]);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [landed, setLanded] = useState<DayKey | null>(null);
  const [toast, setToastState] = useState<EditToast>(HINT);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const binRef = useRef<HTMLButtonElement>(null);

  // What the toast goes back to after a short message.
  const restingToast = useCallback(
    (s: Suggestion | null, p: PlanKey | null): EditToast =>
      s ? { kind: 'sugg', pattern: s.lead, ends: '· 4 weeks' } : p ? pickToast(mealOf(p)) : HINT,
    [],
  );
  const latest = useRef({ suggestion, picked });
  latest.current = { suggestion, picked };

  const setToast = useCallback(
    (t: EditToast, ms?: number) => {
      clearTimeout(timer.current);
      setToastState(t);
      if (ms) timer.current = setTimeout(() => setToastState(restingToast(latest.current.suggestion, latest.current.picked)), ms);
    },
    [restingToast],
  );
  useEffect(() => () => clearTimeout(timer.current), []);

  // Back from the recipe search with a meal added: say so here, then the usual hint.
  const arrived = useRef(arrivedToast);
  useEffect(() => {
    const t = arrived.current;
    if (t?.kind !== 'ok') return;
    setToast({ kind: 'ok', text: t.text }, t.durationMs ?? 1400);
    dispatch({ type: 'clearToast' });
  }, [setToast, dispatch]);

  const select = (day: DayKey) => dispatch({ type: 'selectDay', day });

  const place = (key: PlanKey, day: DayKey) => {
    const src = selectedDay;
    const plan = planOf(key);
    setPicked(null);
    setAdded(null);
    setDeleted(null);
    setPlaced(null);
    if (!plan) return;
    if (day < TODAY) {
      setToast({ kind: 'fail', text: PAST_MSG }, 2200);
      return;
    }
    // A cooked or skipped meal is history: it can be copied to another day but not moved.
    if (!keep && src !== day && (plan.done || plan.skipped)) {
      setToast({ kind: 'fail', text: DONE_MSG }, 2200);
      return;
    }
    // Two different meals at the same time are fine; the same recipe twice is not.
    if (mealsOn(plans, day).some((p) => keyOf(p) === key)) {
      select(day);
      setToast({ kind: 'fail', text: `It's already on ${shortLabel(day)}` }, 2200);
      return;
    }
    dispatch({ type: 'addPlans', entries: [{ day, meal: plan.meal, recipeId: plan.recipeId }] });
    if (!keep && src !== day) dispatch({ type: 'removePlan', day: src, meal: plan.meal, recipeId: plan.recipeId });
    select(day);
    const res = learn(history, plan.meal, plan.recipeId, src, day);
    setHistory(res.history);
    setSuggestion(res.suggestion);
    latest.current.suggestion = res.suggestion;
    setLanded(day);
    setTimeout(() => setLanded(null), 500);
    // Say plainly what the drop did: "Keep on current day" copies, otherwise the meal moves.
    const moved = !keep && src !== day;
    if (src === day) {
      setToast(restingToast(res.suggestion, null));
      return;
    }
    setPlaced({ from: src, to: day, plan, moved });
    setToast({ kind: 'placed', text: `${moved ? 'Moved' : 'Copied'} to ${shortLabel(day)}` }, 4000);
  };

  const undoPlaced = () => {
    if (!placed) return;
    const { from, to, plan, moved } = placed;
    dispatch({ type: 'removePlan', day: to, meal: plan.meal, recipeId: plan.recipeId });
    if (moved) dispatch({ type: 'addPlans', entries: [{ day: from, meal: plan.meal, recipeId: plan.recipeId }] });
    select(from);
    setPlaced(null);
    setSuggestion(null);
    latest.current.suggestion = null;
    setToast(HINT);
  };

  // A recipe dragged from the shelf onto a day is planned there (Figma edit-3: PLAN ADDED).
  const { drag: shelfDrag, startDrag } = useMealDrag((_, plan, day) => {
    setPicked(null);
    setAdded(null);
    setDeleted(null);
    if (day < TODAY) {
      setToast({ kind: 'fail', text: PAST_MSG }, 2200);
      return;
    }
    select(day);
    if (mealsOn(plans, day).some((p) => keyOf(p) === keyOf(plan))) {
      setToast({ kind: 'fail', text: `It's already on ${shortLabel(day)}` }, 2200);
      return;
    }
    dispatch({ type: 'addPlans', entries: [{ day, meal: plan.meal, recipeId: plan.recipeId }] });
    setLanded(day);
    setTimeout(() => setLanded(null), 500);
    setToast(restingToast(latest.current.suggestion, null));
  });

  /** Empty day (Figma edit-2): RECIPE opens the recipe search for that day. */
  const findRecipe = () => {
    if (selectedDay < TODAY) {
      setToast({ kind: 'fail', text: PAST_MSG }, 2200);
      return;
    }
    dispatch({ type: 'startDraft', day: selectedDay });
    dispatch({ type: 'navigate', screen: 'build' });
  };

  const remove = (key: PlanKey) => {
    const plan = planOf(key);
    if (!plan) return;
    setPicked(null);
    setAdded(null);
    setSuggestion(null);
    setHistory((h) => ({ ...h, [plan.meal]: undefined }));
    dispatch({ type: 'removePlan', day: selectedDay, meal: plan.meal, recipeId: plan.recipeId });
    setDeleted({ day: selectedDay, meals: [plan] });
    setToast({ kind: 'deleted', text: 'Plan deleted' });
  };

  const toggleChecked = (key: PlanKey) => {
    setPicked(null);
    setChecked((c) => (c.includes(key) ? c.filter((k) => k !== key) : [...c, key]));
  };

  const removeChecked = () => {
    const gone = meals.filter((p) => checked.includes(keyOf(p)));
    if (!gone.length) return;
    setPicked(null);
    setAdded(null);
    setSuggestion(null);
    setChecked([]);
    gone.forEach((p) => dispatch({ type: 'removePlan', day: selectedDay, meal: p.meal, recipeId: p.recipeId }));
    setDeleted({ day: selectedDay, meals: gone });
    setToast({ kind: 'deleted', text: gone.length > 1 ? `${gone.length} plans deleted` : 'Plan deleted' });
  };

  /** The select above a card: move the plan to another meal time on the same day. */
  const changeMealTime = (plan: PlannedMeal, to: MealTime) => {
    if (meals.some((p) => p.meal === to && p.recipeId === plan.recipeId)) {
      setToast({ kind: 'fail', text: `It's already ${MEAL_LABEL[to].toLowerCase()} on ${shortLabel(selectedDay)}` }, 2200);
      return;
    }
    setPicked(null);
    dispatch({ type: 'removePlan', day: selectedDay, meal: plan.meal, recipeId: plan.recipeId });
    dispatch({ type: 'addPlans', entries: [{ day: selectedDay, meal: to, recipeId: plan.recipeId }] });
    setToast(restingToast(suggestion, null));
  };

  const undoDelete = () => {
    if (!deleted) return;
    dispatch({ type: 'addPlans', entries: deleted.meals.map((meal) => ({ day: deleted.day, ...meal })) });
    setDeleted(null);
    setToast(restingToast(suggestion, null));
  };

  const acceptSuggestion = () => {
    if (added) {
      // Second ✓: keep the added days.
      setAdded(null);
      setSuggestion(null);
      setToast({ kind: 'ok', text: 'Changes saved!' }, 2200);
      return;
    }
    if (!suggestion) return;
    const entries = suggestedDays(suggestion)
      .filter((day) => !mealsOn(plans, day).some((p) => p.meal === suggestion.meal && p.recipeId === suggestion.recipeId))
      .map((day) => ({ day, meal: suggestion.meal, recipeId: suggestion.recipeId }));
    if (!entries.length) {
      setSuggestion(null);
      setToast({ kind: 'hint', text: 'Nothing more to add in view' }, 2200);
      return;
    }
    dispatch({ type: 'addPlans', entries });
    setAdded(entries);
    setToast({ kind: 'sugg', pattern: `${entries.length} more ${entries.length === 1 ? 'day' : 'days'}`, ends: '· 4 weeks' });
  };

  const dismissSuggestion = () => {
    added?.forEach((e) => dispatch({ type: 'removePlan', day: e.day, meal: e.meal, recipeId: e.recipeId }));
    setAdded(null);
    setSuggestion(null);
    setToast(picked ? pickToast(mealOf(picked)) : HINT);
  };

  const togglePick = (meal: PlanKey) => {
    const next = picked === meal ? null : meal;
    setPicked(next);
    setToast(next ? pickToast(mealOf(next)) : restingToast(suggestion, null));
  };

  // --- Dragging -------------------------------------------------------------
  // Tap a card: open its recipe. Hold it (touch/pen, 300ms) or drag it (mouse) to move it.
  const start = useRef<{ x: number; y: number; meal: PlanKey; id: number; mouse: boolean; held: boolean } | null>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(holdTimer.current), []);

  const openRecipe = (meal: PlanKey) => {
    const recipeId = recipeOf(meal);
    if (hasRecipePage(recipeId)) dispatch({ type: 'openRecipe', recipeId, returnTo: 'edit', slot: { day: selectedDay, meal: mealOf(meal) } });
  };

  const hitTest = (x: number, y: number): Pick<Drag, 'overDay' | 'nearBin'> => {
    const r = binRef.current?.getBoundingClientRect();
    const nearBin = !!r && x > r.left - 28 && x < r.right + 28 && y > r.top - 28 && y < r.bottom + 28;
    if (nearBin) return { overDay: null, nearBin };
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-day]');
    return { overDay: el?.dataset.day ?? null, nearBin: false };
  };

  const onPointerDown = (meal: PlanKey) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    const mouse = e.pointerType === 'mouse';
    start.current = { x: e.clientX, y: e.clientY, meal, id: e.pointerId, mouse, held: false };
    clearTimeout(holdTimer.current);
    if (!mouse) {
      holdTimer.current = setTimeout(() => {
        if (start.current?.meal !== meal) return;
        start.current.held = true;
        navigator.vibrate?.(10);
        setToast({ kind: 'hint', text: 'Drop it on a day' });
      }, 300);
    }
    try {
      // Keep receiving moves while the pointer leaves the card. Can fail if the pointer is already gone.
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* dragging still works without capture */
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const s = start.current;
    if (!s) return;
    if (!drag && Math.hypot(e.clientX - s.x, e.clientY - s.y) <= 6) return;
    // Moved before the hold finished: not a tap and not a drag.
    if (!drag && !s.mouse && !s.held) {
      clearTimeout(holdTimer.current);
      start.current = null;
      return;
    }
    if (!drag) {
      setPicked(null);
      setToast({ kind: 'hint', text: 'Drop it on a day' });
    }
    setDrag({ meal: s.meal, x: e.clientX, y: e.clientY, ...hitTest(e.clientX, e.clientY) });
  };

  const onPointerUp = (cancelled: boolean) => () => {
    const s = start.current;
    start.current = null;
    clearTimeout(holdTimer.current);
    if (!s) return;
    if (!drag) {
      // A long press let go without moving: nothing to open, back to the hint.
      if (s.held) setToast(restingToast(suggestion, picked));
      else if (!cancelled) openRecipe(s.meal);
      return;
    }
    const d = drag;
    setDrag(null);
    if (cancelled) return setToast(restingToast(suggestion, null));
    if (d.nearBin) remove(d.meal);
    else if (d.overDay) place(d.meal, d.overDay);
    else setToast(restingToast(suggestion, null));
  };

  // Keyboard: Enter/Space on a card picks it, then a day places it (pointer events don't fire for keyboard clicks).
  const onCardKeyClick = (meal: PlanKey) => (e: ReactMouseEvent) => {
    if (e.detail === 0) togglePick(meal);
  };

  const onDayClick = (day: DayKey) => {
    if (picked) place(picked, day);
    else {
      select(day);
      setPicked(null);
    }
  };

  const changedDays = [...new Set([...Object.keys(startPlans), ...Object.keys(plans)])].filter(
    (day) => JSON.stringify(mealsOn(startPlans, day)) !== JSON.stringify(mealsOn(plans, day)),
  );
  // Figma edit-1 vs edit-2/3: "Keep on current day" only for a day that had meals when Edit opened.
  const showKeep = mealsOn(startPlans, selectedDay).length > 0;

  // Meals that are new from today on (a moved meal isn't: the recipe isn't planned more often).
  const newMeals: PlanEntry[] = [];
  const extra = new Map<RecipeId, number>();
  const countFrom = (ps: typeof plans, id: RecipeId) =>
    Object.entries(ps).reduce((n, [d, ms]) => n + (d >= TODAY ? ms.filter((q) => q.recipeId === id).length : 0), 0);
  for (const day of Object.keys(plans).sort()) {
    if (day < TODAY) continue;
    for (const p of plans[day]) {
      if (mealsOn(startPlans, day).some((q) => q.meal === p.meal && q.recipeId === p.recipeId)) continue;
      if (!extra.has(p.recipeId)) extra.set(p.recipeId, countFrom(plans, p.recipeId) - countFrom(startPlans, p.recipeId));
      const left = extra.get(p.recipeId) ?? 0;
      if (left <= 0) continue;
      extra.set(p.recipeId, left - 1);
      newMeals.push({ ...p, day });
    }
  }

  const finish = () => {
    const days = changedDays;
    // Figma calendar-base: "Plans added!" when Edit only added meals, "Changes saved!" when any meal
    // was moved, changed or deleted.
    const onlyAdded = days.every((day) =>
      mealsOn(startPlans, day).every((p) =>
        mealsOn(plans, day).some((q) => q.meal === p.meal && q.recipeId === p.recipeId),
      ),
    );
    const text = onlyAdded ? 'Plans added!' : 'Changes saved!';
    if (newMeals.length) {
      dispatch({ type: 'reviewNeeds', entries: newMeals, days, text, back: { screen: 'edit' } });
      return;
    }
    dispatch({ type: 'navigate', screen: 'home' });
    dispatch({ type: 'showToast', toast: { kind: 'ok', text, durationMs: 2200, days } });
  };

  return (
    <section className={styles.screen} aria-label="Edit plans">
      <OverlayHeader onClose={() => dispatch({ type: 'cancelEdit' })} />
      <div className={styles.body}>
        {/* Figma calendar-edit → calendar-base: state=open, recipe-list on, disclosure button off */}
        <Calendar
          toast={<ToastView toast={toast} onUndo={undoDelete} onUndoPlaced={undoPlaced} onAccept={acceptSuggestion} onDismiss={dismissSuggestion} />}
          toastAlign={toast.kind === 'sugg' ? 'end' : 'center'}
          inline
          editMode
          selectedDay={selectedDay}
          showSelection
          expanded
          weeklyView={false}
          mealsOn={(day) => mealsOn(plans, day)}
          dragOverDay={shelfDrag?.overDay ?? drag?.overDay}
          cellClassName={(day) => (landed === day ? styles.landed : undefined)}
          onSelectDay={onDayClick}
          onToggleExpanded={() => {}}
          onToggleWeeklyView={() => {}}
          onShowMonth={(day) => dispatch({ type: 'showMonth', day })}
          recipeList={
            <HomeRecipeList
              size="sm"
              state="open"
              drag={shelfDrag}
              startDrag={startDrag}
              onOpen={(recipeId) => {
                if (selectedDay < TODAY) return setToast({ kind: 'fail', text: PAST_MSG }, 2200);
                if (hasRecipePage(recipeId)) dispatch({ type: 'planRecipe', recipeId, from: 'edit', day: selectedDay });
              }}
            />
          }
        />


        <div className={styles.editPart}>
          <div className={`${styles.date} label-sm-regular`}>{chipLabel(selectedDay)}</div>
          <div className={styles.cards}>
            {meals.length > 0 &&
              meals.map((p) => (
                <div className={styles.slot} key={keyOf(p)}>
                  <MealTimeSelect value={p.meal} onChange={(m) => changeMealTime(p, m)} />
                  <div className={styles.cardWrap}>
                  <button
                    type="button"
                    className={[
                      styles.card,
                      picked === keyOf(p) && styles.picked,
                      drag?.meal === keyOf(p) && styles.dim,
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    aria-label={`${MEAL_LABEL[p.meal]}: ${RECIPES[p.recipeId].name}. Tap to open the recipe, hold and drag onto a day to move it.`}
                    aria-pressed={picked === keyOf(p)}
                    onPointerDown={onPointerDown(keyOf(p))}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp(false)}
                    onPointerCancel={onPointerUp(true)}
                    onClick={onCardKeyClick(keyOf(p))}
                  >
                    <CroppedImage src={RECIPES[p.recipeId].thumb} />
                  </button>
                    <Checkbox
                      size={24}
                      onSurface
                      className={styles.pick}
                      checked={checked.includes(keyOf(p))}
                      onChange={() => toggleChecked(keyOf(p))}
                      label={`Select ${MEAL_LABEL[p.meal].toLowerCase()}: ${RECIPES[p.recipeId].name}`}
                    />
                  </div>
                </div>
              ))}
            <Link variant="outline-all" className={styles.findRecipe} onClick={findRecipe}>
              <Icon name="search" size={16} />
              Recipe
            </Link>
          </div>

        </div>
      </div>

      <div className={styles.footer}>
        {showKeep && (
          <div className={styles.keep}>
            <div>
              <div className={`${styles.keepTitle} label-md-medium`}>Keep on current day</div>
              <div className={`${styles.keepHint} label-xs-regular`}>
                {keep ? 'Plan stays and is copied to the new days' : 'Plan moves to the new days'}
              </div>
            </div>
            <Switch checked={keep} onChange={setKeep} label="Keep on current day" />
          </div>
        )}
        <div className={styles.foot}>
          <Button
            variant="outline"
            ref={binRef}
            className={`${styles.bin} ${drag?.nearBin ? styles.binOver : ''}`}
            aria-label={checked.length ? `Delete ${checked.length} selected` : 'Delete plan. Drag a recipe here to remove it from this day.'}
            // Disabled until something is ticked, picked or held in a drag.
            disabled={!checked.length && !picked && !drag}
            onClick={() => (checked.length ? removeChecked() : picked && remove(picked))}
          >
            <Icon name="trash" size={20} />
          </Button>
          {/* Figma edit-2: disabled until something changed. Save by default, Check what you need once a meal was added */}
          <Button variant="default" className={styles.done} disabled={!changedDays.length} onClick={finish}>
            {newMeals.length ? 'Check what you need' : 'Save'}
          </Button>
        </div>
      </div>

      <RecipeDragGhost drag={shelfDrag} />
      {drag &&
        createPortal(
          <div className={styles.ghost} style={{ left: drag.x, top: drag.y }}>
            {drag.nearBin && <span className={`${styles.tip} label-xs-regular-upper`}>Remove</span>}
            {!drag.nearBin && drag.overDay && (
              <span className={`${styles.tip} label-xs-regular-upper`}>
                {drag.overDay !== selectedDay && showKeep && !keep ? 'Move to ' : drag.overDay !== selectedDay ? 'Copy to ' : ''}
                {shortLabel(drag.overDay)}
              </span>
            )}
            <CroppedImage
              src={RECIPES[planOf(drag.meal)?.recipeId ?? 'avocado-toast'].thumb}
            />
          </div>,
          document.body,
        )}
    </section>
  );
}

function pickToast(meal: MealTime): EditToast {
  return { kind: 'hint', text: `Tap a day to place the ${MEAL_LABEL[meal].toLowerCase()} recipe` };
}

/** Edit plans' toast state shown with the Figma "toast" component. */
function ToastView({
  toast,
  onUndo,
  onUndoPlaced,
  onAccept,
  onDismiss,
}: {
  toast: EditToast;
  onUndo: () => void;
  onUndoPlaced: () => void;
  onAccept: () => void;
  onDismiss: () => void;
}) {
  if (toast.kind === 'sugg') {
    return <Toast variant="suggestion" pattern={toast.pattern} ends={toast.ends} onAccept={onAccept} onDismiss={onDismiss} />;
  }
  if (toast.kind === 'deleted') return <Toast variant="succeed" label={toast.text} onUndo={onUndo} />;
  if (toast.kind === 'placed') return <Toast variant="succeed" label={toast.text} onUndo={onUndoPlaced} />;
  return <Toast variant={toast.kind === 'ok' ? 'succeed' : toast.kind === 'fail' ? 'failed' : 'hint'} label={toast.text} />;
}
