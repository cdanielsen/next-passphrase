import styles from "./Dice.module.css";

/** Pip centers on an 18x18 face, by value. */
const PIPS: Record<number, readonly (readonly [number, number])[]> = {
  1: [[9, 9]],
  2: [
    [5, 5],
    [13, 13],
  ],
  3: [
    [5, 5],
    [9, 9],
    [13, 13],
  ],
  4: [
    [5, 5],
    [13, 5],
    [5, 13],
    [13, 13],
  ],
  5: [
    [5, 5],
    [13, 5],
    [9, 9],
    [5, 13],
    [13, 13],
  ],
  6: [
    [5, 5],
    [13, 5],
    [5, 9],
    [13, 9],
    [5, 13],
    [13, 13],
  ],
};

const Die = ({ value }: { value: number }) => (
  <svg className={styles.die} viewBox="0 0 18 18" focusable={false}>
    <rect
      className={styles.face}
      x="0.75"
      y="0.75"
      width="16.5"
      height="16.5"
      rx="4"
    />
    {PIPS[value].map(([cx, cy]) => (
      <circle
        key={`${String(cx)}-${String(cy)}`}
        className={styles.pip}
        cx={cx}
        cy={cy}
        r="1.6"
      />
    ))}
  </svg>
);

/** A row of dice faces. Decorative: the word beside it carries the meaning. */
const Dice = ({ values }: { values: readonly number[] }) => (
  <span className={styles.dice} aria-hidden="true">
    {values.map((value, i) => (
      // Position is the identity: the same value can appear twice
      // eslint-disable-next-line @eslint-react/no-array-index-key
      <Die key={i} value={value} />
    ))}
  </span>
);

export default Dice;
