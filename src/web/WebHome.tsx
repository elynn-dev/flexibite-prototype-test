import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import type { DayKey, MealTime } from '../data/types';
import { CALENDAR_MONTH } from '../lib/dates';
import { draftTypes } from '../state/plannerReducer';
import { MonthGrid, type DayMeal } from './MonthGrid';
import { YearGrid } from './YearGrid';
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
}

interface WebHomeProps {
  panel: WebPanel;
  onPanel: (panel: WebPanel) => void;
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
export function WebHome({ panel, onPanel, onMenu, agent, planEdit = false, onMoveMeal, view = 'month', onView }: WebHomeProps) {
  const { draft } = usePlanner();
  const dispatch = usePlannerDispatch();
  const planning = panel?.kind === 'plan';
  // The day of the open panel stays selected, also when a meal is opened from it.
  const openDays = planning ? draft.dates : panel?.kind === 'day' ? [panel.day] : panel?.kind === 'recipe' ? [panel.move?.day ?? panel.day] : [];
  // Picking days for the agent or a plan happens on the month calendar.
  const yearly = view === 'year' && !agent && !planning;

  const picks: DayMeal[] = agent
    ? agent.picked
      ? [agent.picked]
      : []
    : planning
      ? draft.dates.flatMap((day) => draftTypes(draft, day).map((meal) => ({ day, meal })))
      : panel?.kind === 'recipe' && panel.move
        ? [panel.move]
        : [];

  // Create a plan: each picked meal is added to its day (the × on the date takes it out again).
  const addToDraft = (day: DayKey, meal: MealTime) => {
    const types = draft.types[day] ?? [];
    dispatch({
      type: 'updateDraft',
      draft: {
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
        : planEdit
          ? (day: DayKey, meal: MealTime) => onMoveMeal({ day, meal })
          : undefined;

  const startPlan = () => {
    dispatch({ type: 'startDraft' });
    onPanel({ kind: 'plan' });
  };

  return (
    <main className={`${styles.main} ${yearly ? styles.yearly : ''}`}>
      <WebHeader onMenu={onMenu} onJoinIn={() => onPanel(panel?.kind === 'join' ? null : { kind: 'join' })} onCheckIn={() => onPanel({ kind: 'join', checkIn: true })} />
      {yearly ? (
        <YearGrid
          onMonthly={() => onView?.('month')}
          onOpenMonth={(month) =>
            month === CALENDAR_MONTH
              ? onView?.('month')
              : dispatch({ type: 'showToast', toast: { kind: 'hint', text: 'Only April is planned in this prototype', durationMs: 2200 } })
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
          onOpenDay={(day) => onPanel({ kind: 'day', day })}
          onOpenMeal={(day, recipeId) => onPanel({ kind: 'recipe', day, recipeId })}
          onOpenRecipe={(recipeId) => {
            dispatch({ type: 'startDraft' });
            dispatch({ type: 'updateDraft', draft: { recipeId } });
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
    </main>
  );
}
