/** A small flag for each course. Decorative: the course is always named beside it. */
export function FrameworkFlag({ flag, width = 18 }: { flag: string; width?: number }) {
  const art =
    flag === "ng" ? (
      <>
        <rect width="6" height="13" fill="#008751" />
        <rect x="6" width="6" height="13" fill="#FFFFFF" />
        <rect x="12" width="6" height="13" fill="#008751" />
      </>
    ) : flag === "uk" ? (
      <>
        <rect width="18" height="13" fill="#012169" />
        <path d="M0 0L18 13M18 0L0 13" stroke="#C8102E" strokeWidth="1.2" />
        <path d="M9 0V13M0 6.5H18" stroke="#C8102E" strokeWidth="2.5" />
      </>
    ) : flag === "us" ? (
      <>
        <rect width="18" height="13" fill="#B22234" />
        <rect y="2" width="18" height="1.8" fill="#FFF" />
        <rect y="5.5" width="18" height="1.8" fill="#FFF" />
        <rect y="9" width="18" height="1.8" fill="#FFF" />
        <rect width="8" height="7" fill="#3C3B6E" />
      </>
    ) : null;
  if (!art) return null;
  return (
    <svg width={width} height={(width * 13) / 18} viewBox="0 0 18 13" fill="none" className="inline-block shrink-0" aria-hidden="true">
      {art}
    </svg>
  );
}
