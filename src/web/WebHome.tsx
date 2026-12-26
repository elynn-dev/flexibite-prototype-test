import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import type { DayKey, MealTime, RecipeId } from '../data/types';
import { CALENDAR_MONTH, TODAY } from '../lib/dates';
import { draftTypes } from '../state/plannerReducer';
import { MonthGrid, type DayMeal } from './MonthGrid';
import { YearGrid } from './YearGrid';
import { PrintNotes } from './NoteShelf';
import { WebHeader } from './WebHeader';
import type { WebPanel } from './panels';
import styles from './WebHome.module.css';

/** The AI agent is open: the calendar switches to mode=edit and can hand it a day. */
export interface AgentCalendar {
  /** The agent is waiting for a day (its calendar step). */
  picking: boolean;
  /** The calendar button was pressed: the calendar is in edit mode. */
  edit: boolean;
  /** The day and meal the agent is planning. */
  picked: DayMeal | null;
  onPick: (pick: DayMeal) => void;
  /** The meal time already chosen in the conversation: clicking a date picks it, without the meal select. */
  meal: MealTime | null;
  /** Rearrange my plans: the days picked so far while the calendar picks days (null = it picks a day and meal). */
  days: DayKey[] | null;
  onPickDay: (day: DayKey) => void;
  /** Rearrange my plans, moving a meal: the days that already have that meal time. */
  moving: { recipeId: RecipeId; meal: MealTime; days: DayKey[] } | null;
}

interface WebHomeProps {
  panel: WebPanel;
  onPanel: (panel: WebPanel) => void;
  /** Closes any panel and puts the calendar in edit mode to pick a day. */
  onPickDate: () => void;
  onMenu: () => void;
  agent: AgentCalendar | null;
  /** The panel's calendar button: the calendar is in edit mode. */
  planEdit?: boolean;
  /** A day and meal were picked for the open recipe. */
  onMoveMeal: (pick: DayMeal) => void;
  /** month = L1 · Home, year = L1 · Home(yearly) (the calendar icon switches between them). */
  view?: 'month' | 'year';
  onView?: (view: 'month' | 'year') => void;
}

/** Figma "L1 · Home": header and the month calendar. */
export function WebHome({ panel, onPanel, onPickDate, onMenu, agent, planEdit = false, onMoveMeal, view = 'month', onView }: WebHomeProps) {
  const { draft, shopReview } = usePlanner();
  const dispatch = usePlannerDispatch();
  const planning = panel?.kind === 'plan';
  // The day of the open panel stays selected, also when a meal is opened from it.
  // "You may need" is still that plan: its days stay on the calendar until it is added.
  const reviewing = panel?.kind === 'needs' && shopReview?.pending ? shopReview.entries : null;
  const openDays = agent?.days ? agent.days : planning ? draft.dates : reviewing ? reviewing.map((e) => e.day) : panel?.kind === 'day' ? [panel.day] : panel?.kind === 'recipe' ? [panel.move?.day ?? panel.day] : [];
  // Picking days for the agent or a plan happens on the month calendar.
  const yearly = view === 'year' && !agent && !planning;

  const picks: DayMeal[] = agent
    ? agent.picked
      ? [agent.picked]
      : []
    : planning
      ? draft.dates.flatMap((day) => draftTypes(draft, day).map((meal) => ({ day, meal })))
      : reviewing
        ? reviewing.map(({ day, meal }) => ({ day, meal }))
      : panel?.kind === 'recipe' && panel.move
        ? [panel.move]
        : [];

  // Create a plan: each picked meal is added to its day (the × on the date takes it out again).
  const addToDraft = (day: DayKey, meal: MealTime) => {
    const types = draft.types[day] ?? [];
    dispatch({
      type: 'updateDraft',
      draft: {
        pendingDay: undefined,
        dates: draft.dates.includes(day) ? draft.dates : [...draft.dates, day],
        types: { ...draft.types, [day]: types.includes(meal) ? types : [...types, meal] },
      },
    });
  };

  // Who gets a day picked on the calendar; nobody = a date opens its planned meals.
  const pickMeal =
    agent && (agent.picking || agent.edit)
      ? (day: DayKey, meal: MealTime) => agent.onPick({ day, meal })
      : planning
        ? addToDraft
        : planEdit && !panel && draft.recipeId
          ? // A recipe tapped on the shelf: the day and meal picked on the calendar open its plan in the panel.
            (day: DayKey, meal: MealTime) => {
              if (day < TODAY) {
                dispatch({ type: 'showToast', toast: { kind: 'fail', text: "Can't plan a day that has passed", durationMs: 2200 } });
                return;
              }
              addToDraft(day, meal);
              onPanel({ kind: 'plan' });
            }
          : planEdit
            ? (day: DayKey, meal: MealTime) => onMoveMeal({ day, meal })
            : undefined;

  const meal = agent?.meal;
  const pickDay = agent?.days
    ? agent.onPickDay
    : agent && meal && (agent.picking || agent.edit)
      ? (day: DayKey) => agent.onPick({ day, meal })
      : undefined;

  const startPlan = (day: DayKey) => {
    dispatch({ type: 'startDraft' });
    // The day is picked, its meal time isn't yet: the panel's date shows "Meal time".
    dispatch({ type: 'updateDraft', draft: { pendingDay: day } });
    onPanel({ kind: 'plan' });
  };

  return (
    <main className={`${styles.main} ${yearly ? styles.yearly : styles.monthly}`}>
      <WebHeader onMenu={onMenu} onProfile={() => dispatch({ type: 'navigate', screen: 'profile' })} onCheckIn={() => onPanel({ kind: 'join', checkIn: true })} />
      {yearly ? (
        <YearGrid
          onMonthly={() => onView?.('month')}
          onOpenMonth={(month, year) =>
            month === CALENDAR_MONTH && year === Number(TODAY.slice(0, 4))
              ? onView?.('month')
              : dispatch({ type: 'showToast', toast: { kind: 'hint', text: 'Only this month is planned in this prototype', durationMs: 2200 } })
          }
        />
      ) : (
        <MonthGrid
          beside={!!panel || !!agent}
          onYearly={() => onView?.('year')}
          selectedDays={openDays}
          openMeal={panel?.kind === 'recipe' ? { day: panel.day, recipeId: panel.recipeId } : null}
          mode={agent?.edit || planEdit ? 'edit' : 'view'}
          picks={picks}
          onPickMeal={pickMeal}
          onPickDay={pickDay}
          blocked={agent?.moving ?? undefined}
          onOpenDay={(day) => onPanel({ kind: 'day', day })}
          onOpenMeal={(day, recipeId) => onPanel({ kind: 'recipe', day, recipeId })}
          onLog={(day, meal, recipeId) => onPanel({ kind: 'log', day, meal, recipeId })}
          onOpenRecipe={(recipeId) => {
            // Tap to move: the calendar goes to edit mode to pick the day (the panel slides in once it is picked).
            dispatch({ type: 'startDraft' });
            dispatch({ type: 'updateDraft', draft: { recipeId } });
            onPickDate();
          }}
          onOpenNote={(recipeId) => onPanel({ kind: 'recipe', day: '', recipeId, note: true })}
          onPlan={() => {
            if (panel?.kind === 'plan') return; // already there: keep what is being planned
            dispatch({ type: 'startDraft' });
            onPanel({ kind: 'plan' });
          }}
          onMoved={(from, to, recipeId) => {
            // The open recipe follows its card.
            if (panel?.kind === 'recipe' && panel.day === from && panel.recipeId === recipeId) onPanel({ kind: 'recipe', recipeId, day: to });
          }}
          onAdd={planning ? undefined : startPlan}
          keepPanel={agent ? agent.picking || agent.edit : planEdit}
        />
      )}
      {!yearly && <PrintNotes />}
    </main>
  );
}
