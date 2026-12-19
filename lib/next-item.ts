import { DEFAULT_BKT_PARAMS, updatePKnown } from "./mastery";

type Item = { id: string; skillId: string; tier: number };
type Estimates = Record<string, { pKnown: number; tier: number }>;

export function observeSkill(saved: Estimates, skillId: string, correct: boolean) {
  return updatePKnown(saved[skillId]?.pKnown ?? DEFAULT_BKT_PARAMS.pInit, correct);
}

// Preserve the skill order. Move one available item of the same skill into the
// next slot. Never reorder a completed item or an appended, explicit retry.
export function selectAt<Q extends Item>(queue: Q[], index: number, end: number, saved: Estimates): Q[] {
  const slot = queue[index];
  if (!slot || index >= end) return queue;
  const wanted = saved[slot.skillId]?.tier ?? 1;
  let best = index;
  for (let i = index + 1; i < Math.min(end, queue.length); i++) {
    const candidate = queue[i];
    if (candidate.skillId !== slot.skillId) continue;
    if (Math.abs(candidate.tier - wanted) < Math.abs(queue[best].tier - wanted)) best = i;
  }
  if (best === index) return queue;
  const ordered = queue.slice();
  [ordered[best], ordered[index]] = [ordered[index], ordered[best]];
  return ordered;
}
