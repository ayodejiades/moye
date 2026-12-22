/** A level is finished, open to play now, or for later. */
export type LevelStatus = "done" | "now" | "later";

export function levelStatus(id: string, completed: string[], unlocked: string[]): LevelStatus {
  if (completed.includes(id)) return "done";
  return unlocked.includes(id) ? "now" : "later";
}

/**
 * The one level that gets Moyo and the Start button. The child's current level when it is
 * open, else the furthest open level (where placement put them). Null when nothing is left.
 */
export function focusLevel(ids: string[], completed: string[], unlocked: string[], currentId: string): string | null {
  const open = ids.filter((id) => levelStatus(id, completed, unlocked) === "now");
  return open.includes(currentId) ? currentId : (open.at(-1) ?? null);
}

/** An open level the quiz passed over: it sits before the Start button and was never finished. */
export function isSkippable(id: string, ids: string[], completed: string[], unlocked: string[], focusId: string | null): boolean {
  if (focusId === null || levelStatus(id, completed, unlocked) !== "now") return false;
  return ids.indexOf(id) < ids.indexOf(focusId);
}
