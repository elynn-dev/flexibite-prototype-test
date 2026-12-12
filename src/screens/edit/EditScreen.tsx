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
import { Switch, OverlayHeader } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { Link } from '../../components/Link';
import { RECIPES, hasRecipePage } from '../../data/recipes';
import { MEAL_LABEL, type DayKey, type MealTime, type PlannedMeal, type PlanEntry } from '../../data/types';
import { chipLabel, shortLabel } from '../../lib/dates';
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
  | { kind: 'sugg'; text: string };

/** A card on the selected day: its meal time and recipe (a day can have two dinners). */
type PlanKey = string;
const keyOf = (p: { meal: MealTime; recipeId: string }): PlanKey => `${p.meal}|${p.recipeId}`;
const mealOf = (key: PlanKey) => key.split('|')[0] as MealTime;

interface Drag {
  meal: PlanKey;
  x: number;
  y: number;
  overDay: DayKey | null;
  nearBin: boolean;
}

const HINT: EditToast = { kind: 'hint', text: 'Drag a recipe onto a day' };

/**
 * Edit plans (Figma edit-1 … edit-3, drag-1 … drag-6): plan and edit on one screen. The calendar is
 * calendar-base state=open with the recipe shelf: drag a recipe onto a day to plan it there, or on an
 * empty day tap Recipe to search for one. Meals of the selected day can be moved or copied by dragging
 * them onto days, given another meal time, or deleted.
 */
export function EditScreen() {
  const { plans, selectedDay } = usePlanner();
  // The plans when Edit opened, to tell which days changed on Done.
  const [startPlans] = useState(plans);
  const dispatch = usePlannerDispatch();
  const meals = mealsOn(plans, selectedDay);
  const planOf = (key: PlanKey) => meals.find((p) => keyOf(p) === key);

  const [picked, setPicked] = useState<PlanKey | null>(null);
  const [keep, setKeep] = useState(true);
  const [history, setHistory] = useState<History>({});
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  /** Plans added by accepting a suggestion, so "×" can take them back. */
  const [added, setAdded] = useState<PlanEntry[] | null>(null);
  const [deleted, setDeleted] = useState<{ day: DayKey; meal: PlannedMeal } | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [landed, setLanded] = useState<DayKey | null>(null);
  const [toast, setToastState] = useState<EditToast>(HINT);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const binRef = useRef<HTMLButtonElement>(null);

  // What the toast goes back to after a short message.
  const restingToast = useCallback(
    (s: Suggestion | null, p: PlanKey | null): EditToast =>
      s ? { kind: 'sugg', text: `${s.lead} · 4 weeks` } : p ? pickToast(mealOf(p)) : HINT,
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

  const select = (day: DayKey) => dispatch({ type: 'selectDay', day });

  const place = (key: PlanKey, day: DayKey) => {
    const src = selectedDay;
    const plan = planOf(key);
    setPicked(null);
    setAdded(null);
    setDeleted(null);
    if (!plan) return;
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
    setToast({ kind: 'ok', text: 'Plans added!' }, 1400);
  };

  // A recipe dragged from the shelf onto a day is planned there (Figma edit-3: PLAN ADDED).
  const { drag: shelfDrag, startDrag } = useMealDrag((_, plan, day) => {
    setPicked(null);
    setAdded(null);
    setDeleted(null);
    select(day);
    if (mealsOn(plans, day).some((p) => keyOf(p) === keyOf(plan))) {
      setToast({ kind: 'fail', text: `It's already on ${shortLabel(day)}` }, 2200);
      return;
    }
    dispatch({ type: 'addPlans', entries: [{ day, meal: plan.meal, recipeId: plan.recipeId }] });
    setLanded(day);
    setTimeout(() => setLanded(null), 500);
    setToast({ kind: 'ok', text: 'Plan added' }, 1400);
  });

  /** Empty day (Figma edit-2): RECIPE opens the recipe search for that day. */
  const findRecipe = () => {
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
    setDeleted({ day: selectedDay, meal: plan });
    setToast({ kind: 'deleted', text: 'Plan deleted' });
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
    setToast({ kind: 'ok', text: 'Changes saved!' }, 1400);
  };

  const undoDelete = () => {
    if (!deleted) return;
    dispatch({ type: 'addPlans', entries: [{ day: deleted.day, ...deleted.meal }] });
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
    setToast({ kind: 'sugg', text: `${entries.length} more ${entries.length === 1 ? 'day' : 'days'} · 4 weeks` });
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
  const start = useRef<{ x: number; y: number; meal: PlanKey; id: number } | null>(null);

  const hitTest = (x: number, y: number): Pick<Drag, 'overDay' | 'nearBin'> => {
    const r = binRef.current?.getBoundingClientRect();
    const nearBin = !!r && x > r.left - 28 && x < r.right + 28 && y > r.top - 28 && y < r.bottom + 28;
    if (nearBin) return { overDay: null, nearBin };
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-day]');
    return { overDay: el?.dataset.day ?? null, nearBin: false };
  };

  const onPointerDown = (meal: PlanKey) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY, meal, id: e.pointerId };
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
    if (!drag) {
      setPicked(null);
      setToast({ kind: 'hint', text: 'Drop it on a day' });
    }
    setDrag({ meal: s.meal, x: e.clientX, y: e.clientY, ...hitTest(e.clientX, e.clientY) });
  };

  const onPointerUp = (cancelled: boolean) => () => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    if (!drag) {
      if (!cancelled) togglePick(s.meal);
      return;
    }
    const d = drag;
    setDrag(null);
    if (cancelled) return setToast(restingToast(suggestion, null));
    if (d.nearBin) remove(d.meal);
    else if (d.overDay) place(d.meal, d.overDay);
    else setToast(restingToast(suggestion, null));
  };

  // Keyboard: Enter/Space on a card picks it (pointer events don't fire for keyboard clicks).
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

  const finish = () => {
    const days = changedDays;
    dispatch({ type: 'navigate', screen: 'home' });
    // Figma calendar-base: "Plans added!" when Edit only added meals, "Changes saved!" when any meal
    // was moved, changed or deleted.
    const onlyAdded = days.every((day) =>
      mealsOn(startPlans, day).every((p) =>
        mealsOn(plans, day).some((q) => q.meal === p.meal && q.recipeId === p.recipeId),
      ),
    );
    const text = onlyAdded ? 'Plans added!' : 'Changes saved!';
    dispatch({ type: 'showToast', toast: { kind: 'ok', text, durationMs: 2200, days } });
  };

  return (
    <section className={styles.screen} aria-label="Edit plans">
      <OverlayHeader onClose={() => dispatch({ type: 'goHome' })} />
      <div className={styles.body}>
        {/* Figma calendar-edit → calendar-base: state=open, recipe-list on, disclosure button off */}
        <Calendar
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
          recipeList={
            <HomeRecipeList
              size="sm"
              state="open"
              drag={shelfDrag}
              startDrag={startDrag}
              onOpen={(recipeId) => hasRecipePage(recipeId) && dispatch({ type: 'openRecipe', recipeId, returnTo: 'edit' })}
            />
          }
        />

        <div className={`${styles.toastSlot} ${toast.kind === 'sugg' ? styles.right : ''}`}>
          <ToastView
            toast={toast}
            onUndo={undoDelete}
            onAccept={acceptSuggestion}
            onDismiss={dismissSuggestion}
          />
        </div>

        <div className={styles.editPart}>
          <div className={`${styles.date} label-sm-regular`}>{chipLabel(selectedDay)}</div>
          <div className={styles.cards}>
            {meals.length === 0 ? (
              <Link variant="outline-all" className={styles.findRecipe} onClick={findRecipe}>
                <Icon name="search" size={16} />
                Recipe
              </Link>
            ) : (
              meals.map((p) => (
                <div className={styles.slot} key={keyOf(p)}>
                  <MealTimeSelect value={p.meal} onChange={(m) => changeMealTime(p, m)} />
                  <button
                    type="button"
                    className={[
                      styles.card,
                      picked === keyOf(p) && styles.picked,
                      drag?.meal === keyOf(p) && styles.dim,
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    aria-label={`${MEAL_LABEL[p.meal]} recipe. Drag onto a day, or press to pick it and then choose a day.`}
                    aria-pressed={picked === keyOf(p)}
                    onPointerDown={onPointerDown(keyOf(p))}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp(false)}
                    onPointerCancel={onPointerUp(true)}
                    onClick={onCardKeyClick(keyOf(p))}
                  >
                    <CroppedImage src={RECIPES[p.recipeId].thumb} />
                  </button>
                </div>
              ))
            )}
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
            aria-label="Delete plan. Drag a recipe here to remove it from this day."
            onClick={() => (picked ? remove(picked) : setToast({ kind: 'hint', text: 'Drag a recipe onto the bin' }, 2000))}
          >
            <Icon name="trash" size={20} />
          </Button>
          {/* Figma edit-2: Done is disabled until something changed */}
          <Button variant="default" className={styles.done} disabled={!changedDays.length} onClick={finish}>
            Done
          </Button>
        </div>
      </div>

      <RecipeDragGhost drag={shelfDrag} />
      {drag &&
        createPortal(
          <div className={styles.ghost} style={{ left: drag.x, top: drag.y }}>
            {drag.nearBin && <span className={`${styles.tip} label-xs-regular-upper`}>Remove</span>}
            {!drag.nearBin && drag.overDay && (
              <span className={`${styles.tip} label-xs-regular-upper`}>{shortLabel(drag.overDay)}</span>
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

function ToastView({
  toast,
  onUndo,
  onAccept,
  onDismiss,
}: {
  toast: EditToast;
  onUndo: () => void;
  onAccept: () => void;
  onDismiss: () => void;
}) {
  if (toast.kind === 'sugg') {
    return (
      <div className={`${styles.toast} ${styles.sugg} label-xs-bold-upper`} role="status">
        <span className={styles.suggText}>
          <Icon name="sparkle" size={12} />
          {toast.text}
        </span>
        <span className={styles.suggActions}>
          <button type="button" aria-label="Accept" onClick={onAccept}>
            <Icon name="checkOrange" size={20} />
          </button>
          <span className={styles.divider} />
          <button type="button" aria-label="Dismiss" onClick={onDismiss}>
            <Icon name="closeBlack" size={20} />
          </button>
        </span>
      </div>
    );
  }
  return (
    <div className={`${styles.toast} ${styles[toast.kind === 'deleted' ? 'ok' : toast.kind]} label-xs-bold-upper`} role="status">
      <span>{toast.text}</span>
      {toast.kind === 'deleted' && (
        <button type="button" className={styles.undo} aria-label="Undo delete" onClick={onUndo}>
          <Icon name="undo" size={20} />
        </button>
      )}
    </div>
  );
}
