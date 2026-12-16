import Image from "next/image";

/** One colour for each pair, so a child can see that every patch is the last one plus two. */
const PAIRS = ["rose", "lilac", "cream", "rose"] as const;

export type LastPatch = "empty" | "hint" | "grown";

/**
 * 2, 4, 6 and the answer, as flowers. A picture of the sum beside the question, so it is decorative.
 * `last` is the fourth patch: bare, two faint flowers as a hint, or all eight in bloom.
 */
export function FlowerPatches({ last }: { last: LastPatch }) {
  return (
    <div className="flex items-end gap-1 sm:gap-3">
      {[1, 2, 3, 4].map((patch) => {
        const pairs = patch < 4 ? patch : last === "empty" ? 0 : 4;
        return (
          <div key={patch} className="flex w-8 flex-col min-[360px]:w-10 items-center sm:w-14">
            <div className="flex w-full flex-col-reverse">
              {PAIRS.slice(0, pairs).map((colour, row) => {
                const faint = patch === 4 && last === "hint" && row === 3;
                return (
                  <div key={row} style={{ zIndex: 4 - row }} className={`relative flex justify-center ${row ? "-mb-4 sm:-mb-6" : ""} ${faint ? "opacity-40" : ""}`}>
                    {[0, 1].map((n) => (
                      <Image
                        // The key changes when the hint becomes the answer, so the last pair blooms.
                        key={`${n}-${faint}`}
                        src={`/moyin/flower-${colour}.webp`}
                        alt=""
                        width={180}
                        height={240}
                        unoptimized
                        style={{ "--i": patch === 4 ? row * 2 + n : patch } as React.CSSProperties}
                        className="pop-in h-8 w-6 max-w-none sm:h-12 sm:w-9 -mx-0.5"
                      />
                    ))}
                  </div>
                );
              })}
            </div>
            <span className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-lg font-bold text-[var(--plum-900)]">
              {patch < 4 ? patch * 2 : last === "grown" ? 8 : "?"}
            </span>
          </div>
        );
      })}
    </div>
  );
}
