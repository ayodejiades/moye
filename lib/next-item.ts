import { DEFAULT_BKT_PARAMS, updatePKnown } from "./mastery";

type Item = { id: string; skillId: string; tier: number };
type Estimates = Record<string, { pKnown: number; tier: number }>;

export function observeSkill(saved: Estimates, skillId: string, correct: boolean) {
  return updatePKnown(saved[skillId]?.pKnown ?? DEFAULT_BKT_PARAMS.pInit, correct);
}

/** Newest timestamp per question, from the attempt log. A question never seen is absent. */
export function lastSeenByQuestion(logs: readonly { questionId: string; timestamp: number }[]): Record<string, number> {
  const seen: Record<string, number> = {};
  for (const log of logs) {
    if (!(log.questionId in seen) || log.timestamp > seen[log.questionId]) seen[log.questionId] = log.timestamp;
  }
  return seen;
}

/** Closer to the wanted tier first. Then the easier tier, the least recently seen, and the stable ID. */
function preferred<Q extends Item>(candidate: Q, best: Q, wanted: number, lastSeen: Record<string, number>): boolean {
  const distance = Math.abs(candidate.tier - wanted) - Math.abs(best.tier - wanted);
  if (distance !== 0) return distance < 0;
  if (candidate.tier !== best.tier) return candidate.tier < best.tier;
  const seenCandidate = lastSeen[candidate.id] ?? -Infinity;
  const seenBest = lastSeen[best.id] ?? -Infinity;
  if (seenCandidate !== seenBest) return seenCandidate < seenBest;
  return candidate.id < best.id;
}

// Preserve the skill order. Move one available item of the same skill into the
// next slot. Never reorder a completed item or an appended, explicit retry.
export function selectAt<Q extends Item>(
  queue: Q[],
  index: number,
  end: number,
  saved: Estimates,
  lastSeen: Record<string, number> = {},
): Q[] {
  const slot = queue[index];
  if (!slot || index >= end) return queue;
  const wanted = saved[slot.skillId]?.tier ?? 1;
  let best = index;
  for (let i = index + 1; i < Math.min(end, queue.length); i++) {
    const candidate = queue[i];
    if (candidate.skillId !== slot.skillId) continue;
    if (preferred(candidate, queue[best], wanted, lastSeen)) best = i;
  }
  if (best === index) return queue;
  const ordered = queue.slice();
  [ordered[best], ordered[index]] = [ordered[index], ordered[best]];
  return ordered;
}
