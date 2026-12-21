import cameBack from '../../assets/profile/came-back.svg';
import cookedFirst from '../../assets/profile/cooked-on.svg';
import cooked from '../../assets/profile/cooked.svg';
import type { YourMonth } from './yourMonth';
import styles from './Profile.module.css';

/** The month's cooking days on a line: dashed for a break, an orange ring where you came back. */
export function MonthTimeline({ m, width }: { m: YourMonth; /** Web card (Figma 17307:50050): this wide, day numbers without the month, smaller marks. */ width?: number }) {
  const tl = m.timeline;
  // Web: day 1 at 6.5 and the last day 10.6 short of the right edge; the marks keep their size.
  const x = (day: number) => (width ? 6.5 + ((tl.x(day) - tl.x(1)) / (tl.endX - tl.x(1))) * (width - 17.1) : tl.x(day));
  const say = (label: string) => (width ? label.replace(/^\D+/, '') : label);
  return (
    <div
      className={width ? `${styles.timeline} ${styles.compact}` : styles.timeline}
      style={width ? { width } : undefined}
      aria-label={
        m.meals
          ? `Cooked on ${tl.cooked.map((c) => c.label).join(', ')}.` +
            (m.comebacks
              ? ` Came back on ${tl.cooked
                  .filter((c) => c.back)
                  .map((c) => c.label)
                  .join(' and ')}.`
              : '')
          : 'Nothing cooked yet.'
      }
    >
      {tl.lines.map((l, i) => (
        <span
          key={i}
          className={`${styles.line} ${l.cooking ? styles.cookingLine : styles.breakLine}`}
          style={{
            left: x(l.from),
            width: x(l.to) - x(l.from),
          }}
        />
      ))}
      {tl.cooked
        .filter((c) => c.back)
        .map((c) => (
          <img key={`r${c.day}`} src={cameBack} alt="" className={styles.ring} style={{ left: x(c.day) - (width ? 5.6 : 7.5) }} />
        ))}
      {tl.cooked.map((c) => (
        <img
          key={c.day}
          src={c.back ? cookedFirst : cooked}
          alt=""
          className={styles.dot}
          style={{ left: x(c.day) - (width ? 2.6 : 3.5) }}
        />
      ))}
      <span className={`${styles.tick} label-xs-regular`} style={{ left: 0 }}>
        {say(tl.start)}
      </span>
      <span className={`${styles.tick} label-xs-regular`} style={{ right: width ? 5 : 345 - tl.endX }}>
        {say(tl.end)}
      </span>
      {tl.cooked
        .filter((c) => c.back)
        .map((c) => (
          <span
            key={`l${c.day}`}
            className={`${styles.tick} ${styles.back} ${!width && x(c.day) < 40 ? '' : styles.centred} label-xs-regular`}
            style={{
              left: !width && x(c.day) < 40 ? x(c.day) + 4.5 : x(c.day),
            }}
          >
            {say(c.label)}
          </span>
        ))}
    </div>
  );
}
