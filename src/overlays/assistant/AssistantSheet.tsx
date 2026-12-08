import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../../components/Button';
import { Count } from '../../components/Count';
import { DataDisplay } from '../../components/DataDisplay';
import { ListItem } from '../../components/ListItem';
import { Icon, type IconName } from '../../components/Icon';
import { MealMarker } from '../../components/MealTime';
import { MealCard } from '../../components/MealCard';
import { PanelHeader } from '../../components/PanelHeader';
import { SectionHeader } from '../../components/SectionHeader';
import { RECIPES } from '../../data/recipes';
import type { DayKey, MealTime } from '../../data/types';
import { TODAY, addDays, chipLabel, fromKey, toKey } from '../../lib/dates';
import { usePlannerDispatch } from '../../state/PlannerContext';
import avocadoToast from '../../assets/images/avocado-toast.jpg';
import rainbowSalad from '../../assets/images/rainbow-salad.jpg';
import prep1 from '../../assets/images/prep-1.jpg';
import prep2 from '../../assets/images/prep-2.jpg';
import prep3 from '../../assets/images/prep-3.jpg';
import avocadoPhoto from '../../assets/ingredients/photos/avocado.jpg';
import onionPhoto from '../../assets/ingredients/photos/onion.jpg';
import avocadoCutout from '../../assets/ingredients/no-bg/avocado.png';
import onionCutout from '../../assets/ingredients/no-bg/onion.png';
import carrotCutout from '../../assets/ingredients/no-bg/carrot.png';
import { DatePicker } from './DatePicker';
import styles from './AssistantSheet.module.css';

/**
 * The assistant conversation (Figma AI-agent-1 … 8). Each step is one "message" in the sheet.
 * Steps ending in "Loading" show only the user's choice for a second before the reply appears.
 */
type Step =
  | 'start'
  | 'pantryLoading'
  | 'pantry'
  | 'ideasLoading'
  | 'ideas'
  | 'mealLoading'
  | 'pickDay'
  | 'calendar'
  | 'dayPicked'
  | 'prepLoading'
  | 'prep';

const AUTO_NEXT: Partial<Record<Step, Step>> = {
  pantryLoading: 'pantry',
  ideasLoading: 'ideas',
  mealLoading: 'pickDay',
  dayPicked: 'prepLoading',
  prepLoading: 'prep',
};

/** Which "message" each step belongs to. */
const MESSAGE: Record<Step, string> = {
  start: 'start',
  pantryLoading: 'pantry',
  pantry: 'pantry',
  ideasLoading: 'ideas',
  ideas: 'ideas',
  mealLoading: 'meal',
  pickDay: 'meal',
  calendar: 'calendar',
  dayPicked: 'calendar',
  prepLoading: 'prep',
  prep: 'prep',
};

/** Web: the day question, the calendar and the picked day stay one message. */
const WEB_MESSAGE: Record<Step, string> = { ...MESSAGE, calendar: 'meal', dayPicked: 'meal' };

/** The web conversation with a step added: a step of the same message replaces the one before it. */
const withStep = (log: Step[], to: Step) =>
  log.length && WEB_MESSAGE[log[log.length - 1]] === WEB_MESSAGE[to] ? [...log.slice(0, -1), to] : [...log, to];

const LOREM = 'loram sumloram sumloram sumloram sumloram sum';

const QUICK_DAYS: [string, DayKey][] = [
  ['Today', TODAY],
  ['Tomorrow', toKey(addDays(fromKey(TODAY), 1))],
  ['This Saturday', toKey(addDays(fromKey(TODAY), 3))],
];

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
  onPickingChange?: (state: { picking: boolean; edit: boolean; picked: { day: DayKey; meal: MealTime } | null }) => void;
  /** panel: a day picked on the web calendar; a new object each time. */
  calendarPick?: { day: DayKey; meal: MealTime } | null;
}

export function AssistantSheet({ layout = 'sheet', onClose, onPickingChange, calendarPick }: AssistantSheetProps = {}) {
  const panel = layout === 'panel';
  const dispatch = usePlannerDispatch();
  const [step, setStepOnly] = useState<Step>('start');
  // Web conversation: one entry per message, holding that message's latest step.
  const [log, setLog] = useState<Step[]>(['start']);
  const feedRef = useRef<HTMLDivElement>(null);
  const setStep = useCallback((to: Step) => {
    setStepOnly(to);
    setLog((l) => withStep(l, to));
  }, []);
  const [history, setHistory] = useState<Step[]>([]);
  const [pantryTab, setPantryTab] = useState<'storage' | 'fridge' | 'freezer'>('storage');
  const [date, setDate] = useState<{ day: DayKey; meal: MealTime } | null>(null);
  const [closing, setClosing] = useState(false);
  const sheetRef = useRef<HTMLElement>(null);

  const close = useCallback(() => {
    if (panel) {
      onClose?.();
      return;
    }
    setClosing(true);
    setTimeout(() => dispatch({ type: 'setOverlay', overlay: null }), 300);
  }, [dispatch, panel, onClose]);

  // Web: the day question (and calendar step) take a day picked on the page's month calendar.
  useEffect(() => {
    onPickingChange?.({
      picking: panel && (step === 'pickDay' || step === 'calendar'),
      // Figma keeps the calendar in edit mode with the picked meal while the agent answers.
      edit: panel && ['calendar', 'dayPicked', 'prepLoading', 'prep'].includes(step),
      picked: date,
    });
  }, [panel, step, date, onPickingChange]);

  useEffect(() => {
    if (!calendarPick) return;
    setDate(calendarPick);
    // Once the agent has answered, another pick only changes the date.
    const next = (s: Step): Step => (MESSAGE[s] === 'prep' ? s : 'dayPicked');
    setStepOnly(next);
    setLog((l) => withStep(l, next(l[l.length - 1])));
  }, [calendarPick]);

  // Web: keep the newest message in view.
  useEffect(() => {
    const feed = feedRef.current;
    if (panel && feed) feed.scrollTo({ top: feed.scrollHeight, behavior: 'smooth' });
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
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && step !== 'calendar' && close();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [close, step]);

  const go = (to: Step) => {
    setHistory((h) => [...h, step]);
    setStep(to);
  };

  const back = () => {
    if (step === 'prepLoading' || step === 'prep') {
      setDate(null);
      setStep('pickDay');
      return;
    }
    setStep(history[history.length - 1] ?? 'start');
    setHistory((h) => h.slice(0, -1));
  };

  const pickDate = (day: DayKey, meal: MealTime = 'lunch') => {
    setDate({ day, meal });
    setStep('dayPicked');
  };

  const commit = () => {
    if (!date) return;
    dispatch({ type: 'addPlans', entries: [{ day: date.day, meal: date.meal, recipeId: 'avocado-toast' }] });
    dispatch({ type: 'selectDay', day: date.day });
  };

  const removeDate = () => {
    setDate(null);
    setStep('pickDay');
  };

  const hint = (text: string) => () => dispatch({ type: 'showToast', toast: { kind: 'hint', text, durationMs: 2200 } });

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
  const mealChip = <ListItem picked labelColor="var(--text-action)" image={avocadoToast} label="Avocado Toast" />;
  // selected-date-1: Figma data-display (type=edit) with the meal photo, meal-time + date, and ×
  const dateChip = date && (
    <DataDisplay
      type="edit"
      picked
      className={styles.dateChip}
      image={avocadoToast}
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
   * under the day question (after). `prev` is the message before it in the web conversation.
   */
  const render = (s: Step, prev?: Step) => {
  let body: ReactNode;
  let chip: ReactNode;
  let after: ReactNode;
  let inputLabel = '';
  let placeholder = 'Enter a message';

  switch (s) {
    case 'start':
      body = (
        <>
          <h2 className={`${styles.heading} ${styles.first}`}>How can I help you<br />to plan a meal today?</h2>
          <div className={styles.options}>
            {(
              [
                ['pantryLg', 'Check my pantry', 'pantryLoading'],
                ['recipeLg', 'Find meals for me', 'ideasLoading'],
                ['spatulaLg', 'Plan my prep ahead', null],
              ] as [IconName, string, Step | null][]
            ).map(([icon, text, to]) => (
              <ListItem key={text} image={<Icon name={icon} size={39} />} label={text} onClick={() => to && go(to)} />
            ))}
          </div>
        </>
      );
      break;

    case 'pantryLoading':
    case 'pantry':
      inputLabel = 'Anything else to add?';
      placeholder = 'Type ingredients';
      chip = promptChip('pantryLg', 'Check my pantry');
      body = s === 'pantry' && (
        <>
          {(
            <>
              <h2 className={styles.heading}>Here&rsquo;s what you have<br />in your pantry</h2>
              <div className={styles.tabs} role="tablist">
                {(['storage', 'fridge', 'freezer'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={pantryTab === t}
                    className={styles.tab}
                    onClick={() => setPantryTab(t)}
                  >
                    {t[0].toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
              <div className={styles.pantryRows}>
                {pantryTab === 'storage' && (
                  <>
                    <DataDisplay type="edit" className={styles.pantryRow} image={avocadoPhoto} label="Avocado" quantity={1} unit="Whole" chip="Added recently" />
                    <DataDisplay type="edit" className={styles.pantryRow} image={onionPhoto} label="Onion" quantity={4} unit="Whole" />
                  </>
                )}
              </div>
              <div className={styles.buttonRow}>
                <Button variant="default" onClick={() => go('ideasLoading')}>
                  Suggested meal ideas
                </Button>
              </div>
            </>
          )}
        </>
      );
      break;

    case 'ideasLoading':
    case 'ideas':
      // Web: after the pantry reply its "Suggested meal ideas" button stays in the conversation.
      chip = panel
        ? MESSAGE[prev ?? 'start'] === 'pantry'
          ? null
          : promptChip('recipeLg', 'Find meals for me')
        : promptChip('recipeLg', 'Suggested meal ideas');
      body = s === 'ideas' && (
        <>
          {(
            <>
              <h2 className={styles.heading}>Here&rsquo;s your<br />suggested meal ideas</h2>
              <div className={`${styles.ingredients} hide-scrollbar`}>
                {(
                  [
                    ['Avocado', 1, avocadoCutout, undefined],
                    // Figma "-no-background" image styles: each cut-out has its own crop
                    ['Onion', 4, onionCutout, { top: '-11.70%', left: '-15.81%', width: '131.56%', height: '131.56%' }],
                    ['Carrot', 2, carrotCutout, { top: '-7.48%', left: '-6.12%', width: '121.77%', height: '121.77%' }],
                  ] as const
                ).map(([name, n, img, crop]) => (
                  <DataDisplay
                    key={name}
                    className={styles.ingredient}
                    image={img}
                    imageStyle={crop}
                    label={name}
                    quantity={n}
                    quantityClassName={styles.ingredientQty}
                    unit="whole"
                  />
                ))}
              </div>
              {panel ? (
                <div className={styles.webMeals}>
                  <SectionHeader size="lg" as="h3" titleStyle="label-xlg-medium" icon={<Icon name="pantry24" size={24} />} title="Based on your pantry" />
                  <MealCard type="detail" name="Avocado Toast" image={avocadoToast} crop={RECIPES['avocado-toast'].cardCrop} description={LOREM} onClick={() => go('mealLoading')} />
                  <MealCard type="detail" name="Rainbow Salad" image={rainbowSalad} description={LOREM} onClick={hint('Only Avocado Toast can be planned for now')} />
                </div>
              ) : (
              <>
              <div className={styles.section}>
                <Icon name="pantry" size={16} />
                Based on your pantry
              </div>
              <div className={styles.meals}>
                <button type="button" className={styles.meal} onClick={() => go('mealLoading')}>
                  <img src={avocadoToast} alt="" />
                  <span className={styles.mealText}>
                    <b>Avocado Toast</b>
                    <small>Easy to cook · 20min</small>
                    <span className={`${styles.need} ${styles.available}`}>Available</span>
                  </span>
                </button>
                <button type="button" className={styles.meal}>
                  <img src={rainbowSalad} alt="" />
                  <span className={styles.mealText}>
                    <b>Rainbow Salad</b>
                    <small>Easy to cook · 20min</small>
                    <span className={styles.need}>
                      <Icon name="pantry" size={16} />
                      <span>Need</span>
                      <b>2+</b>
                    </span>
                  </span>
                </button>
              </div>
              </>
              )}
            </>
          )}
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
              <h2 className={styles.heading}>Here&rsquo;s what to prepare<br />ahead of time</h2>
              <div className={styles.prepSteps}>
                {PREP_STEPS.map(([text, img], i) => (
                  <ListItem key={text} image={img} icon={<Count value={i + 1} type="fill" />} label={text} />
                ))}
              </div>
              <div className={styles.buttonRow}>
                <Button variant="outline"
                  onClick={() => {
                    commit();
                    setDate(null);
                    setHistory(['start']);
                    setStep('ideas');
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
  }

  return { chip, body, after, inputLabel, placeholder };
  };

  const current = render(step);
  const { inputLabel, placeholder } = current;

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
        <div ref={feedRef} className={`${styles.feed} hide-scrollbar`} style={panel ? undefined : { bottom: inputLabel ? 112 : 128 }}>
          {/* A new key per message replays the "message arrives" animation. A loading step and the
              reply after it share a key, so the reply just appears under the choice that stays put. */}
          {panel ? (
            // Web: the whole conversation stays, newest at the bottom (Figma content-list, 72px apart).
            <div className={styles.conversation}>
              {log.map((s, i) => {
                const m = render(s, log[i - 1]);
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
        <div className={styles.message}>
          {inputLabel && <div className={styles.messageLabel}>{inputLabel}</div>}
          <label className={styles.input}>
            <span className={styles.inputIcon}>
              <Icon name="message" size={42} />
            </span>
            <input type="text" placeholder={placeholder} aria-label={placeholder} />
          </label>
        </div>
      </section>
      {step === 'calendar' && !panel && (
        <DatePicker
          onPick={(day, meal) => pickDate(day, meal)}
          onClose={() => setStep(history[history.length - 1] ?? 'pickDay')}
        />
      )}
    </>
  );
}
