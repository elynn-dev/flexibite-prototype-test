import { TODAY } from "../lib/dates";
import { useCallback, useEffect, useState } from "react";
import { SnackBar } from "../components/Controls";
import { ToastMessage } from "../components/ToastMessage";
import { AssistantSheet } from "../overlays/assistant/AssistantSheet";
import { usePlanner, usePlannerDispatch } from "../state/PlannerContext";
import { NavFab, type WebTab } from "./NavFab";
import { CartPanel } from "./panels/CartPanel";
import { CreatePlanPanel } from "./panels/CreatePlanPanel";
import { DayPanel } from "./panels/DayPanel";
import { JoinPanel } from "./panels/JoinPanel";
import { LogPanel } from "./panels/LogPanel";
import { NeedsPanel } from "./panels/NeedsPanel";
import { PushPanel } from "./panels/PushPanel";
import { RecipePanel } from "./panels/RecipePanel";
import type { DayMeal } from "./MonthGrid";
import { RECIPES } from "../data/recipes";
import type { DayKey, MealTime, RecipeId } from "../data/types";
import { WebHome } from "./WebHome";
import { WebProfile } from "./WebProfile";
import { WebPantry } from "./pantry/WebPantry";
import { PROFILE_SCREENS, type WebPanel } from "./panels";
import { WEB_PLANS } from "./webRecipes";
import styles from "./WebApp.module.css";

/** The calendar while the AI agent isn't using it. */
const AGENT_IDLE: {
  picking: boolean;
  edit: boolean;
  picked: DayMeal | null;
  meal: MealTime | null;
  days: DayKey[] | null;
  moving: { recipeId: RecipeId; meal: MealTime; days: DayKey[] } | null;
} = { picking: false, edit: false, picked: null, meal: null, days: null, moving: null };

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
  const { toast, planChange, screen, openRecipeId, recipeReturnTo } = usePlanner();
  // A meal opened from the profile's Log: the profile stays, its recipe slides in beside it.
  const logged = screen === "recipe" && recipeReturnTo === "profile" ? openRecipeId : null;
  const inProfile = PROFILE_SCREENS.includes(screen) || !!logged;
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
  const [agentCalendar, setAgentCalendar] = useState(AGENT_IDLE);
  const [agentPick, setAgentPick] = useState<DayMeal | null>(null);
  const [agentDay, setAgentDay] = useState<{ day: DayKey } | null>(null);
  const close = () => setPanel(null);
  // A recipe tapped on the shelf waits for its day: Escape gives up.
  useEffect(() => {
    if (!planEdit || panel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPlanEdit(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [planEdit, panel]);
  // Days are picked on the month calendar, so a plan started in the pantry moves to Home for it.
  const toggleEdit = () => {
    setTab("home");
    setPlanEdit((e) => !e);
  };
  // The planning page, without a date or recipe yet.
  const openPlanning = (slot?: { day: DayKey; meal: MealTime }, recipeId?: RecipeId) => {
    dispatch({ type: "startDraft" });
    setPanel({ kind: "plan", replacing: slot && recipeId ? { ...slot, recipeId } : undefined });
  };
  const dismissToast = useCallback(
    () => dispatch({ type: "clearToast" }),
    [dispatch],
  );
  const closeAgent = useCallback(() => {
    setAgentOpen(false);
    setAgentCalendar(AGENT_IDLE);
  }, []);

  const openAgent = () => {
    setPanel(null);
    setAgentPick(null);
    setAgentOpen(true);
  };

  /** Shows Home or Pantry. */
  const goTo = (t: "home" | "pantry") => {
    if (inProfile) dispatch({ type: "goHome" });
    setNavOpen(false);
    setTab(t);
  };

  // Same as the phone prototype: a Reset link under the page puts the demo back to its start.
  const reset = () => {
    dispatch({ type: "reset", plans: WEB_PLANS });
    closeAgent();
    setAgentPick(null);
    setPanel(null);
    setNavOpen(false);
    setTab("home");
    setCalendarView("month");
    window.scrollTo({ top: 0 });
  };

  // The profile is its own page: nothing from Home stays open beside it.
  useEffect(() => {
    if (!inProfile) return;
    setPanelOnly(null);
    setPlanEdit(false);
    closeAgent();
  }, [inProfile, closeAgent]);

  // The phone's Join in and group screens are this side panel here: a notification's post, "Go to your group" and a shared log open it.
  useEffect(() => {
    if (screen !== "group" && screen !== "join") return;
    setPanel({ kind: "join", group: screen === "group" });
    dispatch({ type: "goHome" });
  }, [screen, dispatch, setPanel]);

  const page = inProfile ? "profile" : tab;

  return (
    <>
      <div className={styles.app} data-app>
        {!agentOpen && (navOpen || inProfile) && (
          <NavFab
            active={tab}
            onTab={(t) => {
              // Figma hides the rail on Home and Pantry once a page is picked.
              setPanel(null);
              goTo(t);
              if (t === "home") dispatch({ type: "goHome" });
            }}
            joinActive={page === "home" && panel?.kind === "join"}
            onJoinIn={() => {
              if (agentOpen) closeAgent();
              goTo("home");
              if (inProfile || tab !== "home") dispatch({ type: "goHome" });
              setPanel({ kind: "join" });
            }}
            onMakePlan={openAgent}
            onBasket={() => setPanel({ kind: "cart" })}
          />
        )}

        {page === "pantry" && (
          <WebPantry
            onMenu={() => setNavOpen((o) => !o)}
            panelOpen={!!panel || agentOpen}
            onAddToPlan={(recipeId) => {
              dispatch({ type: "startDraft" });
              dispatch({ type: "updateDraft", draft: { recipeId } });
              setPanel({ kind: "plan" });
            }}
          />
        )}
        {page === "profile" && <WebProfile />}
        {page === "home" && (
          <WebHome
            panel={panel}
            onPanel={(p) => {
              if (agentOpen) closeAgent();
              setPanel(p);
            }}
            onMenu={() => setNavOpen((o) => !o)}
            planEdit={planEdit}
            onPickDate={() => {
              if (agentOpen) closeAgent();
              setPanel(null);
              setPlanEdit(true);
            }}
            onMoveMeal={(move) =>
              setPanelOnly((p) => (p?.kind === "recipe" ? { ...p, move } : p))
            }
            view={calendarView}
            onView={setCalendarView}
            agent={
              agentOpen
                ? {
                    ...agentCalendar,
                    onPick: setAgentPick,
                    onPickDay: (day: DayKey) => setAgentDay({ day }),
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
              calendarDay={agentDay}
            />
          </PushPanel>
        )}

        {panel?.kind === "recipe" && (
          <RecipePanel
            key={`${panel.recipeId}${panel.note ? '-note' : ''}`}
            recipeId={panel.recipeId}
            day={panel.day}
            move={panel.move}
            focusNote={panel.note}
            calendarEdit={planEdit}
            onCalendar={toggleEdit}
            onSearch={(slot) => openPlanning(slot, panel.recipeId)}
            onClose={close}
          />
        )}
        {logged && (
          <RecipePanel
            key={`log-${logged}`}
            recipeId={logged}
            // no date picked: it lists what's still coming, as the phone's page does
            day=""
            withLog
            calendarEdit={false}
            onCalendar={() => {
              dispatch({ type: "goHome" });
              setTab("home");
              setPanel({ kind: "recipe", recipeId: logged, day: TODAY });
              setPlanEdit(true);
            }}
            onSearch={() => {
              dispatch({ type: "goHome" });
              setTab("home");
              openPlanning();
            }}
            onClose={() => dispatch({ type: "closeRecipe" })}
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
            replacing={panel.replacing}
            onReplaced={(recipeId, day) => setPanel({ kind: "recipe", recipeId, day })}
            onClose={close}
            calendarEdit={planEdit}
            onCalendar={toggleEdit}
            onReview={() => setPanel({ kind: "needs" })}
          />
        )}
        {panel?.kind === "needs" && (
          <NeedsPanel
            onBack={() => {
              dispatch({ type: "closeShopReview" });
              setPanel({ kind: "plan" });
            }}
            onDone={() => setPanel(null)}
            onPlanMore={() => {
              dispatch({ type: "closeShopReview" });
              setPanel({ kind: "plan" });
              setPlanEdit(true);
            }}
          />
        )}
        {panel?.kind === "log" && (
          <LogPanel
            key={`${panel.day}|${panel.meal}|${panel.recipeId}`}
            day={panel.day}
            meal={panel.meal}
            recipeId={panel.recipeId}
            onClose={close}
          />
        )}
        {panel?.kind === "cart" && (
          <CartPanel
            onClose={close}
            onPantry={() => {
              setPanel(null);
              goTo("pantry");
            }}
          />
        )}
        {panel?.kind === "join" && (
          <JoinPanel
            key={panel.checkIn ? "check-in" : panel.group ? "group" : "join"}
            checkIn={panel.checkIn}
            group={panel.group}
            onPlan={() => {
              dispatch({ type: "startDraft", day: TODAY });
              setPanel({ kind: "plan" });
            }}
            onClose={close}
          />
        )}

        {/* Calendar in edit mode: Figma "Choose a date" (snack-bar state=info), beside the panel. With the AI agent
            only while it is waiting for a date: once one is picked the calendar stays in edit mode without it. */}
        {(planEdit || (agentOpen && agentCalendar.edit && agentCalendar.picking)) && (
          <div className={styles.editSnack} data-keep-panel>
            <SnackBar
              sidePadding={60}
              state="info"
              text="Choose a date"
              description={agentOpen && agentCalendar.moving ? `For ${RECIPES[agentCalendar.moving.recipeId].name}` : agentOpen && agentCalendar.days ? "You can choose multiple days" : undefined}
            />
          </div>
        )}

        {/* Plans added or changed: the snack bar (Figma 16431:37368). Hints stay toasts. */}
        {(planChange || toast?.kind === "ok") && (
          <div className={styles.snack} data-keep-panel>
            <TimedSnackBar
              text={planChange?.text ?? toast!.text}
              onUndo={
                planChange
                  ? () => {
                      dispatch({ type: "undoPlanChange" });
                      // An open recipe goes back with its card.
                      const { movedFrom, before } = planChange;
                      setPanelOnly((p) =>
                        movedFrom &&
                        p?.kind === "recipe" &&
                        !before.plans[p.day]?.some(
                          (m) => m.recipeId === p.recipeId,
                        )
                          ? { ...p, day: movedFrom }
                          : p,
                      );
                    }
                  : toast?.undo
                    ? () => dispatch({ type: "undoDelete" })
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
      <div className={styles.help} data-print-hide>
        <span>
          Click a meal to open its recipe, or the + on an empty day to create a
          plan. The menu opens Pantry and Create a plan (the
          assistant).
        </span>
        <button type="button" onClick={reset}>
          Reset
        </button>
      </div>
    </>
  );
}
