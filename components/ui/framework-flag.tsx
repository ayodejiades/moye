import { useId } from "react";

const STRIPE = 40 / 13;

/** A small flag for each course, all three by two. Decorative: the course is always named beside it. */
export function FrameworkFlag({ flag, width = 18 }: { flag: string; width?: number }) {
  const id = useId();
  const art =
    flag === "ng" ? (
      <>
        <rect width="60" height="40" fill="#FFFFFF" />
        <rect width="20" height="40" fill="#008751" />
        <rect x="40" width="20" height="40" fill="#008751" />
      </>
    ) : flag === "uk" ? (
      <>
        {/* The red diagonals sit to one side of the white ones, and swap sides at the middle. */}
        <clipPath id={`${id}-half`}>
          <path d="M30 20H60V40ZV40H0ZH0V0ZV0H60Z" />
        </clipPath>
        <rect width="60" height="40" fill="#012169" />
        <path d="M0 0L60 40M60 0L0 40" stroke="#FFFFFF" strokeWidth="8" />
        <path d="M0 0L60 40M60 0L0 40" clipPath={`url(#${id}-half)`} stroke="#C8102E" strokeWidth="5" />
        <path d="M30 0V40M0 20H60" stroke="#FFFFFF" strokeWidth="13" />
        <path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="8" />
      </>
    ) : flag === "us" ? (
      <>
        <rect width="60" height="40" fill="#FFFFFF" />
        {[0, 2, 4, 6, 8, 10, 12].map((i) => (
          <rect key={i} y={i * STRIPE} width="60" height={STRIPE} fill="#B22234" />
        ))}
        <rect width="26" height={7 * STRIPE} fill="#3C3B6E" />
        {[0, 1, 2, 3].flatMap((row) =>
          [0, 1, 2, 3, 4].map((col) => <circle key={`${row}${col}`} cx={3.5 + col * 4.75} cy={3.4 + row * 4.9} r="1.1" fill="#FFFFFF" />),
        )}
      </>
    ) : null;
  if (!art) return null;
  return (
    <svg width={width} height={(width * 2) / 3} viewBox="0 0 60 40" fill="none" className="inline-block shrink-0" aria-hidden="true">
      <clipPath id={`${id}-edge`}>
        <rect width="60" height="40" rx="5" />
      </clipPath>
      <g clipPath={`url(#${id}-edge)`}>{art}</g>
      <rect x="0.5" y="0.5" width="59" height="39" rx="4.5" stroke="#2A1B4D" strokeOpacity="0.2" />
    </svg>
  );
}
