import { useCallback, useEffect, useState } from "react";
import { SnackBar } from "../components/Controls";
import { ToastMessage } from "../components/ToastMessage";
import type { DayKey, MealTime } from "../data/types";
import { AssistantSheet } from "../overlays/assistant/AssistantSheet";
import { usePlanner, usePlannerDispatch } from "../state/PlannerContext";
import { NavFab, type WebTab } from "./NavFab";
import { CreatePlanPanel } from "./panels/CreatePlanPanel";
import { DayPanel } from "./panels/DayPanel";
import { JoinPanel } from "./panels/JoinPanel";
import { PushPanel } from "./panels/PushPanel";
import { RecipePanel } from "./panels/RecipePanel";
import { WebHome } from "./WebHome";
import { WebPantry } from "./pantry/WebPantry";
import { WebMealIdeas } from "./ideas/WebMealIdeas";
import type { WebPanel } from "./panels";
import styles from "./WebApp.module.css";

/** The snack bar for 5 seconds; each new change starts the time again. */
function TimedSnackBar({
  text,
  onUndo,
  change,
  onDone,
}: {
  text: string;
  onUndo?: () => void;
  change: unknown;
  onDone: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onDone, 5000);
    return () => clearTimeout(t);
  }, [change, text, onDone]);
  return <SnackBar sidePadding={60} text={text} onUndo={onUndo} />;
}

/**
 * Desktop layout from the Figma "Web" page: the nav-fab rail (hidden on Home until the menu button
 * opens it), the main area, and the AI-agent column or a side panel that pushes it aside on the right.
 */
export function WebApp() {
  const { toast, planChange } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [tab, setTab] = useState<WebTab>("home");
  const [navOpen, setNavOpen] = useState(false);
  const [panel, setPanelOnly] = useState<WebPanel>(null);
  const [planEdit, setPlanEdit] = useState(false);
  const [calendarView, setCalendarView] = useState<"month" | "year">("month");
  const setPanel = useCallback((p: WebPanel) => {
    setPanelOnly(p);
    setPlanEdit(false);
  }, []);
  const [agentOpen, setAgentOpen] = useState(false);
  const [agentCalendar, setAgentCalendar] = useState({
    picking: false,
    edit: false,
  });
  const [agentPick, setAgentPick] = useState<{
    day: DayKey;
    meal: MealTime;
  } | null>(null);
  const close = () => setPanel(null);
  const dismissToast = useCallback(
    () => dispatch({ type: "clearToast" }),
    [dispatch],
  );
  const closeAgent = useCallback(() => {
    setAgentOpen(false);
    setAgentCalendar({ picking: false, edit: false });
  }, []);

  const hint = (text: string) =>
    dispatch({
      type: "showToast",
      toast: { kind: "hint", text, durationMs: 2200 },
    });

  const openAgent = () => {
    setPanel(null);
    setAgentPick(null);
    setAgentOpen(true);
  };

  // Same as the phone prototype: a Reset link under the page puts the demo back to its start.
  const reset = () => {
    dispatch({ type: "reset" });
    closeAgent();
    setAgentPick(null);
    setPanel(null);
    setNavOpen(false);
    setTab("home");
    setCalendarView("month");
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <div className={styles.app}>
        {!agentOpen && (navOpen || tab === "ideas") && (
          <NavFab
            active={tab}
            onTab={(t) => {
              // Figma hides the rail on Home and Pantry once a page is picked.
              setPanel(null);
              setNavOpen(false);
              setTab(t);
              if (t === "home") dispatch({ type: "goHome" });
            }}
            onMakePlan={openAgent}
            onIdeas={() => {
              setPanel(null);
              setTab("ideas");
            }}
            onBasket={() => hint("The web grocery list isn’t built yet")}
          />
        )}

        {tab === "ideas" ? (
          <WebMealIdeas
            onClose={() => {
              setTab("home");
              setNavOpen(false);
            }}
          />
        ) : tab === "pantry" ? (
          <WebPantry onMenu={() => setNavOpen((o) => !o)} />
        ) : (
          <WebHome
            panel={panel}
            onPanel={(p) => {
              if (agentOpen) closeAgent();
              setPanel(p);
            }}
            onMenu={() => setNavOpen((o) => !o)}
            planEdit={planEdit}
            view={calendarView}
            onView={setCalendarView}
            agent={
              agentOpen
                ? {
                    ...agentCalendar,
                    picked: agentPick?.day ?? null,
                    onPick: (day) => setAgentPick({ day, meal: "lunch" }),
                  }
                : null
            }
          />
        )}

        {agentOpen && (
          <PushPanel id="agent" width={497} onClose={closeAgent}>
            <AssistantSheet
              layout="panel"
              onClose={closeAgent}
              onPickingChange={setAgentCalendar}
              calendarPick={agentPick}
            />
          </PushPanel>
        )}

        {panel?.kind === "recipe" && (
          <RecipePanel
            key={panel.recipeId}
            recipeId={panel.recipeId}
            onClose={close}
          />
        )}
        {panel?.kind === "day" && (
          <DayPanel
            key={panel.day}
            day={panel.day}
            onClose={close}
            onOpenRecipe={(recipeId) =>
              setPanel({ kind: "recipe", recipeId, day: panel.day })
            }
          />
        )}
        {panel?.kind === "plan" && (
          <CreatePlanPanel
            onClose={close}
            calendarEdit={planEdit}
            onCalendar={() => setPlanEdit((e) => !e)}
          />
        )}
        {panel?.kind === "join" && <JoinPanel onClose={close} />}

        {/* Plans added or changed: the snack bar (Figma 16431:37368). Hints stay toasts. */}
        {(planChange || toast?.kind === "ok") && (
          <div className={styles.snack} data-keep-panel>
            <TimedSnackBar
              text={planChange?.text ?? toast!.text}
              onUndo={
                planChange
                  ? () => dispatch({ type: "undoPlanChange" })
                  : undefined
              }
              change={planChange}
              onDone={dismissToast}
            />
          </div>
        )}
        {toast && toast.kind !== "ok" && (
          <div className={styles.toast} data-keep-panel>
            <ToastMessage toast={toast} onDismiss={dismissToast} />
          </div>
        )}
      </div>
      <div className={styles.help}>
        <span>
          Click a meal to open its recipe, or the + on an empty day to create a
          plan. The menu opens Pantry, Meal ideas and Create a plan (the AI
          agent).
        </span>
        <button type="button" onClick={reset}>
          Reset
        </button>
      </div>
    </>
  );
}
