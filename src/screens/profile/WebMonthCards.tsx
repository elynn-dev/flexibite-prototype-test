import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "../../components/Icon";
import { RECIPES } from "../../data/recipes";
import type { RecipeId } from "../../data/types";
import { MonthTimeline } from "./MonthTimeline";
import { timesWord, type YourMonth } from "./yourMonth";
import styles from "./WebMonthCards.module.css";

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export type MonthDetail = 'back' | 'collection' | 'comeback' | 'rhythm';

interface WebMonthCardsProps {
  m: YourMonth;
  /** The usual cooking days, by name ("Sunday"). */
  usual: string[];
  onLog: () => void;
  onPlanAgain: (recipeId: RecipeId) => void;
  onRecurring: () => void;
  /** Phone: the cards are compact, and the arrow opens the card's own page. */
  compact?: boolean;
  onDetail?: (detail: MonthDetail) => void;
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
  compact,
  onDetail,
}: WebMonthCardsProps) {
  const open = (d: MonthDetail, action?: () => void) => (onDetail ? () => onDetail(d) : action);
  return (
    <div className={`${styles.wrap} ${compact ? styles.compact : ''}`}>
      <div className={styles.cards}>
        <Card
          compact={compact}
          eyebrow="Coming back"
          value={m.comebacks ? capital(timesWord(m.comebacks)) : "None"}
          text={
            m.comebacks
              ? "You picked things\nback up"
              : m.meals
                ? "No breaks to come back from"
                : "Nothing cooked yet"
          }
          action={onDetail ? 'Coming back' : 'See your log'}
          onAction={open('back', onLog)}
        >
          <FitTimeline m={m} />
        </Card>

        <Card
          compact={compact}
          eyebrow={`${m.name.slice(0, 3)} collection`}
          action={onDetail ? 'Collection' : 'See your log'}
          onAction={open('collection', onLog)}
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
          compact={compact}
          eyebrow={compact ? "Comeback meal" : "Your comeback meal"}
          value={m.comeback ? capital(timesWord(m.comeback.times)) : "No data"}
          text={
            m.comeback
              ? "Helped you get back\non track"
              : "No comeback meal this month"
          }
          thumb={compact && m.comeback ? RECIPES[m.comeback.recipeId].thumb : undefined}
          action={
            onDetail ? 'Your comeback meal' : m.comeback ? `Plan ${m.comeback.name} again` : "Plan it again"
          }
          onAction={open('comeback', m.comeback ? () => onPlanAgain(m.comeback!.recipeId) : undefined)}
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
          compact={compact}
          eyebrow="Your rhythm"
          value={
            m.rhythmReady
              ? usual.map((d) => d.slice(0, 3)).join(" / ")
              : "No data"
          }
          text={
            m.rhythmReady
              ? "You usually cook on\n\u200b"
              : "Your usual days show after 4 weeks of cooking"
          }
          action={onDetail ? 'Your rhythm' : 'Go to choose a meal'}
          onAction={open('rhythm', m.rhythmReady ? onRecurring : undefined)}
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
  compact,
  thumb,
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
  /** Phone (Figma 17430:37671): 10px text, a 32px arrow, no picture, the comeback meal as a 24px thumb beside its figure. */
  compact?: boolean;
  thumb?: string;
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
      <Icon name={compact ? "chevronRight16" : "chevronRightSm"} size={compact ? 12 : 20} />
    </button>
  );
  return (
    <section className={styles.card}>
      <div className={styles.data}>
        <span className={`${styles.eyebrow} ${compact ? "label-xs-regular-upper" : "label-sm-regular-upper"}`}>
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
              <Figure {...figures[0]} compact={compact} />
            </div>
            <div className={`${styles.foot} ${styles.footFigures}`}>
              <Figure {...figures[1]} compact={compact} />
              {arrow}
            </div>
          </>
        ) : (
          <>
            <div className={`${styles.value} ${compact ? "heading-h6" : "heading-h5"}`}>
              {thumb && <img className={styles.thumb} src={thumb} alt="" />}
              {value}
            </div>
            <div className={styles.foot}>
              <span className={`${styles.text} ${compact ? "label-xs-regular" : "label-lg-regular"}`}>{compact ? text : text?.replace(/\n\u200b?/g, " ").trim()}</span>
              {arrow}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function Figure({ figure, unit, compact }: { figure: number; unit: string; compact?: boolean }) {
  return (
    <div className={styles.figure}>
      <span className={`${styles.number} ${compact ? "heading-h6" : "heading-h3"}`}>{figure}</span>
      <span className={`${styles.unit} ${compact ? "label-xs-regular" : "label-lg-regular"}`}>{unit}</span>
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
