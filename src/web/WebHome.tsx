import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import type { DayKey } from '../data/types';
import { CALENDAR_MONTH } from '../lib/dates';
import { MonthGrid } from './MonthGrid';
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
  picked: DayKey | null;
  onPick: (day: DayKey) => void;
}

interface WebHomeProps {
  panel: WebPanel;
  onPanel: (panel: WebPanel) => void;
  onMenu: () => void;
  agent: AgentCalendar | null;
  /** The panel's calendar button: the calendar is in edit mode. */
  planEdit?: boolean;
  /** A day was picked for the open recipe. */
  onMoveMeal: (day: DayKey) => void;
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
  const openDays = planning ? draft.dates : panel?.kind === 'day' ? [panel.day] : panel?.kind === 'recipe' ? [panel.newDay ?? panel.day] : [];
  // Picking days for the agent or a plan happens on the month calendar.
  const yearly = view === 'year' && !agent && !planning;

  // While Create a plan is open, clicking a day adds it to (or takes it out of) the plan.
  const toggleDraftDay = (day: DayKey) =>
    dispatch({
      type: 'updateDraft',
      draft: { dates: draft.dates.includes(day) ? draft.dates.filter((d) => d !== day) : [...draft.dates, day] },
    });

  const startPlan = (day: DayKey) => {
    dispatch({ type: 'startDraft', day });
    onPanel({ kind: 'plan' });
  };

  return (
    <main className={`${styles.main} ${yearly ? styles.yearly : ''}`}>
      <WebHeader onMenu={onMenu} onJoinIn={() => onPanel(panel?.kind === 'join' ? null : { kind: 'join' })} />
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
          onYearly={() => onView?.('year')}
          selectedDays={openDays}
          openMeal={panel?.kind === 'recipe' ? { day: panel.day, recipeId: panel.recipeId } : null}
          mode={agent?.edit || planEdit ? 'edit' : 'view'}
          picked={agent?.picked ? [agent.picked] : openDays}
          onOpenDay={(day) => {
            if (agent && (agent.picking || agent.edit)) {
              if (agent.picking) agent.onPick(day);
              else dispatch({ type: 'showToast', toast: { kind: 'hint', text: 'Pick a meal first, then choose its day', durationMs: 2200 } });
            } else if (planning) toggleDraftDay(day);
            else if (planEdit) onMoveMeal(day);
            else onPanel({ kind: 'day', day });
          }}
          onOpenMeal={(day, recipeId) => onPanel({ kind: 'recipe', day, recipeId })}
          onAdd={planning ? undefined : startPlan}
          pickDays={planning}
          keepPanel={agent ? agent.picking || agent.edit : planEdit}
        />
      )}
    </main>
  );
}
