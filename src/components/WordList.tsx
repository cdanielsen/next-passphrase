import { useEffect, useRef, useState, type PointerEvent } from "react";

import Dice from "./Dice";
import { CloseIcon, DieIcon } from "./icons";
import { useRollingWords } from "../hooks/useRollingWords";
import { DICE_PER_WORD, diceForWord } from "../lib/dice";
import styles from "./WordList.module.css";

interface WordListProps {
  /** A new array restarts the roll animation for the `roll` rows. */
  words: readonly string[];
  /** Rows that roll in, in order; all of them when left out. */
  roll?: readonly number[];
  /** Accessible name for the list. */
  label: string;
  /** Briefly outline the card, e.g. after copying. */
  flash?: boolean;
  onReroll: (index: number) => void;
  onRemove: (index: number) => void;
  /** False once the list is at its minimum length. */
  canRemove: boolean;
}

const BLANK_DICE = Array.from({ length: DICE_PER_WORD }, () => 1);

/** Pixels a touch must travel before it counts as a swipe or a scroll. */
const SLOP = 8;

interface Drag {
  pointerId: number;
  startX: number;
  startY: number;
  /** Offset when the touch began: 0 closed, -width open. */
  base: number;
  /** Width of the actions the row slides back to reveal. */
  width: number;
  axis: "x" | "y" | null;
}

interface WordRowProps {
  word: string;
  shown: string;
  rolling: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReroll: () => void;
  onRemove: () => void;
  canRemove: boolean;
}

/**
 * One word with its reroll and remove actions. With a mouse they appear on
 * hover; on touch screens the row swipes left to reveal them. Keyboard focus
 * shows them either way.
 */
const WordRow = ({
  word,
  shown,
  rolling,
  open,
  onOpenChange,
  onReroll,
  onRemove,
  canRemove,
}: WordRowProps) => {
  const actionsRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [offset, setOffset] = useState<number | null>(null);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    // A mouse gets the hover buttons instead
    if (e.pointerType === "mouse" || !actionsRef.current) return;
    const width = actionsRef.current.offsetWidth;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      base: open ? -width : 0,
      width,
      axis: null,
    };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (d?.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    if (d.axis === null) {
      if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
      d.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (d.axis === "y") {
        // A scroll: leave it to the browser
        dragRef.current = null;
        return;
      }
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    const next = d.base + dx;
    // Resist past either end instead of stopping dead
    const resisted =
      next > 0
        ? next / 4
        : next < -d.width
          ? -d.width + (next + d.width) / 4
          : next;
    setOffset(resisted);
  };

  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (d?.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (d.axis !== "x" || offset === null) return;
    // Snap toward whichever end is closer, nudged by the swipe direction
    const moved = offset - d.base;
    const opening =
      moved < 0 ? offset < -d.width / 4 : offset < (-d.width * 3) / 4;
    setOffset(null);
    onOpenChange(opening);
  };

  return (
    <li className={styles.item} data-open={open || undefined}>
      <div className={styles.actions} ref={actionsRef}>
        <button
          type="button"
          className={styles.reroll}
          aria-label={`Reroll ${word}`}
          title="Reroll this word"
          onClick={onReroll}
        >
          <DieIcon />
        </button>
        <button
          type="button"
          className={styles.remove}
          aria-label={`Remove ${word}`}
          title={canRemove ? "Remove this word" : "Three words is the minimum"}
          aria-disabled={!canRemove || undefined}
          onClick={() => {
            if (canRemove) onRemove();
          }}
        >
          <CloseIcon />
        </button>
      </div>
      <div
        className={styles.content}
        data-dragging={offset !== null || undefined}
        style={
          offset === null
            ? undefined
            : { transform: `translateX(${String(offset)}px)` }
        }
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClick={() => {
          if (open) onOpenChange(false);
        }}
      >
        <Dice values={diceForWord(shown) ?? BLANK_DICE} />
        <span className={styles.word} data-rolling={rolling || undefined}>
          {/* Screen readers get the real word, never the shuffle */}
          <span className="visually-hidden">{word}</span>
          <span aria-hidden="true">{shown}</span>
        </span>
      </div>
    </li>
  );
};

/** The passphrase as a card of words, each beside the dice roll it matches. */
const WordList = ({
  words,
  roll,
  label,
  flash,
  onReroll,
  onRemove,
  canRemove,
}: WordListProps) => {
  const rows = useRollingWords(words, roll);
  const listRef = useRef<HTMLOListElement>(null);
  // At most one row swiped open at a time
  const [openRow, setOpenRow] = useState<number | null>(null);

  // A touch anywhere outside the open row closes it
  useEffect(() => {
    if (openRow === null) return;
    const close = (e: globalThis.PointerEvent) => {
      const row = listRef.current?.children[openRow];
      if (!(e.target instanceof Node) || !row?.contains(e.target)) {
        setOpenRow(null);
      }
    };
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
    };
  }, [openRow]);

  return (
    <ol
      ref={listRef}
      className={styles.list}
      aria-label={label}
      data-flash={flash ? true : undefined}
    >
      {rows.map(({ shown, rolling }, i) => (
        <WordRow
          // Rows are positions: rerolling keeps the row (and its focus) in place
          // eslint-disable-next-line @eslint-react/no-array-index-key
          key={i}
          word={words[i]}
          shown={shown}
          rolling={rolling}
          open={openRow === i}
          onOpenChange={(open) => {
            setOpenRow(open ? i : null);
          }}
          onReroll={() => {
            setOpenRow(null);
            onReroll(i);
          }}
          onRemove={() => {
            setOpenRow(null);
            onRemove(i);
            // Removing the last row takes its button away: keep focus in the list
            if (
              i === words.length - 1 &&
              listRef.current?.contains(document.activeElement)
            ) {
              requestAnimationFrame(() => {
                listRef.current
                  ?.querySelector<HTMLButtonElement>(
                    `li:nth-child(${String(i)}) button[aria-label^="Remove"]`,
                  )
                  ?.focus();
              });
            }
          }}
          canRemove={canRemove}
        />
      ))}
    </ol>
  );
};

export default WordList;
