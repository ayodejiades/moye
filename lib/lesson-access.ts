/** Decides whether a lesson route may open. Pure: the page passes the stored unlocks and the bank size. */
export type LessonAccess =
  | { kind: "open"; levelId: string }
  | { kind: "locked"; levelId: string }
  | { kind: "unknown" }
  | { kind: "empty"; levelId: string };

export function lessonAccess(
  candidate: string | null | undefined,
  unlocked: readonly string[],
  knownLevels: readonly string[],
  bankSize: number,
): LessonAccess {
  const levelId = candidate || "s1";
  if (!knownLevels.includes(levelId)) return { kind: "unknown" };
  if (!unlocked.includes(levelId)) return { kind: "locked", levelId };
  if (!Number.isFinite(bankSize) || bankSize < 1) return { kind: "empty", levelId };
  return { kind: "open", levelId };
}
