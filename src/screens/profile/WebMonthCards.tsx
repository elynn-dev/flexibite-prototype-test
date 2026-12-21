import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "../../components/Icon";
import { RECIPES } from "../../data/recipes";
import type { RecipeId } from "../../data/types";
import { MonthTimeline } from "./MonthTimeline";
import { timesWord, type YourMonth } from "./yourMonth";
import styles from "./WebMonthCards.module.css";

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface WebMonthCardsProps {
  m: YourMonth;
  /** The usual cooking days, by name ("Sunday"). */
  usual: string[];
  onLog: () => void;
  onPlanAgain: (recipeId: RecipeId) => void;
  onRecurring: () => void;
}

/**
 * Figma "Profile – Your month (web)": the four parts of the month side by side as grey cards: the eyebrow, what it
 * looks like, the figure and a round arrow. Same numbers and no-data states as the phone's sections.
 */
export function WebMonthCards({
  m,
  usual,
  onLog,
  onPlanAgain,
  onRecurring,
}: WebMonthCardsProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.cards}>
        <Card
          eyebrow="Coming back"
          value={m.comebacks ? capital(timesWord(m.comebacks)) : "None"}
          text={
            m.comebacks
              ? "You picked things back up"
              : m.meals
                ? "No breaks to come back from"
                : "Nothing cooked yet"
          }
          action="See your log"
          onAction={onLog}
        >
          <FitTimeline m={m} />
        </Card>

        <Card
          eyebrow={`${m.name.slice(0, 3)} collection`}
          action="See your log"
          onAction={onLog}
          figures={[
            { figure: m.meals, unit: m.meals === 1 ? "meal" : "meals" },
            {
              figure: m.dishes,
              unit: `different ${m.dishes === 1 ? "dish" : "dishes"}`,
            },
          ]}
        >
          {/* Figma: five photos, each overlapping the one before; the rest of the month is behind the arrow */}
          <div className={styles.collection}>
            {m.collection.slice(0, 5).map((c) => (
              <img
                key={c.recipeId}
                src={RECIPES[c.recipeId].thumb}
                alt={c.name}
                title={c.name}
              />
            ))}
          </div>
        </Card>

        <Card
          eyebrow="Your comeback meal"
          value={m.comeback ? capital(timesWord(m.comeback.times)) : "No data"}
          text={
            m.comeback
              ? "Helped you get back on track"
              : "No comeback meal this month"
          }
          action={
            m.comeback ? `Plan ${m.comeback.name} again` : "Plan it again"
          }
          onAction={
            m.comeback ? () => onPlanAgain(m.comeback!.recipeId) : undefined
          }
        >
          <div className={styles.single}>
            {m.comeback ? (
              <img
                src={RECIPES[m.comeback.recipeId].thumb}
                alt={m.comeback.name}
              />
            ) : (
              <span className={styles.empty} aria-hidden="true" />
            )}
          </div>
        </Card>

        <Card
          eyebrow="Your rhythm"
          value={
            m.rhythmReady
              ? usual.map((d) => d.slice(0, 3)).join(" / ")
              : "No data"
          }
          text={
            m.rhythmReady
              ? "You usually cook on"
              : "Your usual days show after 4 weeks of cooking"
          }
          action="Go to choose a meal"
          onAction={m.rhythmReady ? onRecurring : undefined}
          tight
        >
          <div className={styles.week}>
            {m.rhythm.map((d) => (
              <div className={styles.day} key={d.name}>
                <span className={`${styles.letter} label-xs-regular`}>
                  {d.letter}
                </span>
                <span
                  className={`${styles.slot} ${m.rhythmReady && d.usual ? styles.usual : ""} label-xs-regular`}
                >
                  {m.rhythmReady && d.usual
                    ? `${d.weeks}/${m.cookedWeeks}`
                    : ""}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Card({
  eyebrow,
  value,
  text,
  figures,
  action,
  onAction,
  tight,
  children,
}: {
  eyebrow: string;
  /** The one figure under the line, with `text` beside the arrow. */
  value?: ReactNode;
  text?: string;
  /** Or two figures (a number over its unit): the first sits over the line, the second beside the arrow. */
  figures?: [
    { figure: number; unit: string },
    { figure: number; unit: string },
  ];
  action: string;
  onAction?: () => void;
  /** Less space between the eyebrow and the picture (Your rhythm, 16 not 24). */
  tight?: boolean;
  children: ReactNode;
}) {
  const arrow = (
    <button
      type="button"
      className={styles.arrow}
      aria-label={action}
      disabled={!onAction}
      onClick={onAction}
    >
      <Icon name="chevronRightSm" size={20} />
    </button>
  );
  return (
    <section className={styles.card}>
      <div className={styles.data}>
        <span className={`${styles.eyebrow} label-sm-regular-upper`}>
          {eyebrow}
        </span>
        <div className={`${styles.visual} ${tight ? styles.tight : ""}`}>
          {children}
        </div>
      </div>
      <div className={styles.metric}>
        {figures ? (
          <>
            <div className={styles.figures}>
              <Figure {...figures[0]} />
            </div>
            <div className={styles.foot}>
              <Figure {...figures[1]} />
              {arrow}
            </div>
          </>
        ) : (
          <>
            <div className={`${styles.value} heading-h5`}>{value}</div>
            <div className={styles.foot}>
              <span className={`${styles.text} label-lg-regular`}>{text}</span>
              {arrow}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function Figure({ figure, unit }: { figure: number; unit: string }) {
  return (
    <div className={styles.figure}>
      <span className={`${styles.number} heading-h3`}>{figure}</span>
      <span className={`${styles.unit} label-lg-regular`}>{unit}</span>
    </div>
  );
}

/** The month's timeline as wide as the card's inside. */
function FitTimeline({ m }: { m: YourMonth }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(224);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => el.clientWidth && setWidth(el.clientWidth);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className={styles.timeline}>
      <MonthTimeline m={m} width={width} />
    </div>
  );
}
