"use client";

import { useState } from "react";

/**
 * Letters to tap in order. The word is checked when the last space fills, and a tap on a filled space takes that letter
 * back, so a slip before then costs nothing. Give it a new key for each try.
 */
export function WordTiles({ letters, length, model, disabled, onTap, onWord }: {
  letters: string[];
  length: number;
  /** After a miss, the word stands pale in the spaces. */
  model: string | null;
  disabled: boolean;
  onTap: (letter: string) => void;
  onWord: (word: string) => void;
}) {
  /** Which tiles are in the spaces, in order. */
  const [picked, setPicked] = useState<number[]>([]);
  const tap = (tile: number) => {
    if (disabled || picked.includes(tile) || picked.length === length) return;
    const next = [...picked, tile];
    setPicked(next);
    if (next.length === length) onWord(next.map((i) => letters[i]).join(""));
    else onTap(letters[tile]);
  };
  return (
    <div className="flex flex-col items-center gap-6">
      <div role="group" aria-label="Your word" className="flex justify-center gap-2">
        {Array.from({ length }, (_, i) => {
          const at = picked[i];
          return (
            <button
              key={i}
              type="button"
              disabled={disabled || at === undefined}
              aria-label={at === undefined ? `Space ${i + 1}, empty` : `Take back ${letters[at]}`}
              onClick={() => setPicked(picked.filter((_, k) => k !== i))}
              className="flex h-20 w-16 items-center justify-center rounded-2xl border-2 border-[var(--plum-500)] bg-white text-4xl font-semibold"
            >
              {at === undefined ? <span className="text-[var(--plum-500)]">{model?.[i]}</span> : letters[at]}
            </button>
          );
        })}
      </div>
      <div role="group" aria-label="Letters" className="flex justify-center gap-2 sm:gap-3">
        {letters.map((letter, i) => (
          <button key={i} type="button" data-tile={letter} disabled={disabled || picked.includes(i)} onClick={() => tap(i)} className={`btn-3d btn-3d-card h-20 w-14 text-4xl! min-[375px]:w-16 sm:w-20 ${picked.includes(i) ? "opacity-30" : ""}`}>
            {letter}
          </button>
        ))}
      </div>
    </div>
  );
}
