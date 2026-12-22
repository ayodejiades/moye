/**
 * Restoring one learner from a copy saved by `exportProfileCopy`.
 *
 * Pure and strict. A copy is accepted only if every field is the right kind and every id (course,
 * story, level, skill, outfit) is one this version of Moye knows. Anything else is refused with a
 * plain reason, never repaired by guessing. Nothing here touches storage: the caller shows the
 * summary, asks, and then applies the patch.
 */
import { storyOf } from "./theme-world";
import { CONTENT_LENSES, CONTENT_THEMES, ALL_CONTENT_QUESTIONS } from "./content.generated";
import { HIVE_COSMETICS } from "./honey";
import { SKILL_NODES } from "./levels";
import { SKILL_TITLES } from "./lesson-bank";
import type { AttemptLog, MoyeAppState, ProfileProgress, UserProfile } from "./moye-store";
import { switchProfilePatch } from "./moye-store";

export const MAX_COPY_BYTES = 2_000_000;
const MAX_ATTEMPTS = 2000;
const MAX_HONEY = 1_000_000;
const MAX_STREAK = 100_000;

export interface RestorePlan {
  ok: true;
  learner: UserProfile & { progress: ProfileProgress };
  savedAt: string;
  /** The learner already on this device with the same id, if any. */
  conflict: UserProfile | null;
  summary: { name: string; honey: number; levelsDone: number; answers: number };
}
export type RestoreRefusal = { ok: false; reason: string };

const refuse = (reason: string): RestoreRefusal => ({ ok: false, reason });
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isCount = (v: unknown, max: number): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max;
const isText = (v: unknown, max: number): v is string => typeof v === "string" && v.length > 0 && v.length <= max;

function knownSkills(): Set<string> {
  const set = new Set(Object.keys(SKILL_TITLES));
  for (const q of ALL_CONTENT_QUESTIONS) set.add(q.skillId);
  return set;
}
const SLOTS = [
  ["equippedHat", "hat"],
  ["equippedGlasses", "glasses"],
  ["equippedScarf", "scarf"],
  ["equippedPet", "pet"],
  ["equippedDecor", "decor"],
] as const;

function readProgress(raw: unknown): ProfileProgress | string {
  if (!isObject(raw)) return "This copy has no progress section.";
  const levels = new Set(SKILL_NODES.map((n) => n.id));
  const skills = knownSkills();
  const cosmetics = new Map(HIVE_COSMETICS.map((c) => [c.id, c.category]));

  const idList = (key: string, allowed: Set<string>): string[] | string => {
    const v = raw[key];
    if (!Array.isArray(v) || v.length > 200) return `${key} is not a short list.`;
    for (const id of v) if (typeof id !== "string" || !allowed.has(id)) return `${key} names something this version does not know.`;
    return [...new Set(v as string[])];
  };
  const unlocked = idList("unlockedLevels", levels);
  if (typeof unlocked === "string") return unlocked;
  const completed = idList("completedLevels", levels);
  if (typeof completed === "string") return completed;
  if (completed.some((id) => !unlocked.includes(id))) return "A finished level is not unlocked.";
  if (typeof raw.currentLevelId !== "string" || !levels.has(raw.currentLevelId)) return "The current level is not one this version knows.";
  const owned = idList("ownedCosmetics", new Set(cosmetics.keys()));
  if (typeof owned === "string") return owned;

  const equipped: Record<string, string | null> = {};
  for (const [key, category] of SLOTS) {
    const v = raw[key];
    if (v === null || v === undefined) {
      equipped[key] = null;
    } else if (typeof v === "string" && owned.includes(v) && cosmetics.get(v) === category) {
      equipped[key] = v;
    } else {
      return `${key} is not an owned outfit of the right kind.`;
    }
  }

  const mastery: ProfileProgress["skillMastery"] = {};
  if (!isObject(raw.skillMastery)) return "The skill estimates are missing.";
  for (const [skill, entry] of Object.entries(raw.skillMastery)) {
    if (!skills.has(skill) || !isObject(entry)) return "A skill estimate names a skill this version does not know.";
    const { pKnown, tier } = entry;
    if (typeof pKnown !== "number" || !(pKnown >= 0 && pKnown <= 1) || ![1, 2, 3].includes(tier as number)) return "A skill estimate is out of range.";
    mastery[skill] = { pKnown, tier: tier as number };
  }

  const logsRaw = raw.attemptLogs;
  if (!Array.isArray(logsRaw) || logsRaw.length > MAX_ATTEMPTS) return "The answer history is missing or too long.";
  const questions = new Set(ALL_CONTENT_QUESTIONS.map((q) => q.id));
  const seen = new Set<string>();
  const logs: AttemptLog[] = [];
  for (const entry of logsRaw) {
    if (!isObject(entry) || !isText(entry.id, 120) || seen.has(entry.id)) return "An answer record is damaged or repeated.";
    if (typeof entry.questionId !== "string" || !questions.has(entry.questionId)) return "An answer record names a question this version does not know.";
    if (typeof entry.skillId !== "string" || !skills.has(entry.skillId)) return "An answer record names a skill this version does not know.";
    if (typeof entry.isCorrect !== "boolean" || typeof entry.timestamp !== "number" || !Number.isFinite(entry.timestamp) || entry.timestamp < 0) return "An answer record has a wrong field.";
    if (entry.misconceptionTag !== undefined && !isText(entry.misconceptionTag, 80)) return "An answer record has a wrong tag.";
    seen.add(entry.id);
    logs.push({ id: entry.id, questionId: entry.questionId, skillId: entry.skillId, isCorrect: entry.isCorrect, timestamp: entry.timestamp, ...(entry.misconceptionTag ? { misconceptionTag: entry.misconceptionTag } : {}) });
  }

  let honeyToday: ProfileProgress["honeyToday"] = null;
  if (raw.honeyToday !== null && raw.honeyToday !== undefined) {
    const h = raw.honeyToday;
    if (!isObject(h) || typeof h.day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(h.day) || !isCount(h.amount, 1000)) return "Today's honey record is damaged.";
    honeyToday = { day: h.day, amount: h.amount };
  }

  return {
    unlockedLevels: unlocked,
    completedLevels: completed,
    currentLevelId: raw.currentLevelId,
    equippedHat: equipped.equippedHat,
    equippedGlasses: equipped.equippedGlasses,
    equippedScarf: equipped.equippedScarf,
    equippedPet: equipped.equippedPet,
    equippedDecor: equipped.equippedDecor,
    ownedCosmetics: owned,
    skillMastery: mastery,
    attemptLogs: logs,
    honeyToday,
  };
}

export function planRestore(current: MoyeAppState, text: string): RestorePlan | RestoreRefusal {
  if (text.length > MAX_COPY_BYTES) return refuse("That file is too large to be a Moye copy.");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return refuse("That file is not a saved Moye copy. It could not be read.");
  }
  if (!isObject(data) || data.format !== "moye-learner-copy") return refuse("That file is not a saved Moye copy.");
  if (data.version !== 1) return refuse("This copy was saved by a version of Moye this one cannot read.");
  if (data.scope !== "one learner" || !isObject(data.learner)) return refuse("This copy does not hold exactly one learner.");
  if (typeof data.savedAt !== "string" || Number.isNaN(Date.parse(data.savedAt))) return refuse("This copy has no valid date.");

  const l = data.learner;
  if (!isText(l.id, 120)) return refuse("This copy has no learner id.");
  if (!isText(l.name, 30)) return refuse("The learner's name is missing or too long.");
  if (l.role !== "learner") return refuse("Only a learner can be restored.");
  if (typeof l.curriculum !== "string" || !CONTENT_LENSES.some((x) => x.id === l.curriculum)) return refuse("The course in this copy is not one this version offers.");
  if (typeof l.theme !== "string" || !CONTENT_THEMES.some((x) => x.id === storyOf(l.theme as string))) return refuse("The story in this copy is not one this version offers.");
  if (!isCount(l.honeyBalance, MAX_HONEY) || !isCount(l.streakDays, MAX_STREAK)) return refuse("The honey or streak number is out of range.");
  const progress = readProgress(l.progress);
  if (typeof progress === "string") return refuse(progress);

  const learner = { id: l.id, name: l.name, role: "learner" as const, curriculum: l.curriculum, theme: storyOf(l.theme), honeyBalance: l.honeyBalance, streakDays: l.streakDays, progress };
  return {
    ok: true,
    learner,
    savedAt: data.savedAt,
    conflict: current.profiles.find((p) => p.id === learner.id) ?? null,
    summary: { name: learner.name, honey: learner.honeyBalance, levelsDone: progress.completedLevels.length, answers: progress.attemptLogs.length },
  };
}

/** A fresh id for "keep both", so the copy never lands on an existing learner. */
export function freshId(current: MoyeAppState, base: string): string {
  const taken = new Set(current.profiles.map((p) => p.id));
  for (let n = 2; ; n++) {
    const id = `${base}-restored-${n}`;
    if (!taken.has(id)) return id;
  }
}

/**
 * The patch that adds the learner. "keep-both" gives the copy a new id. "replace" overwrites only the
 * learner with the same id. The signed in learner is changed only if that is the one being replaced.
 * No other learner is read or written.
 */
export function restorePatch(current: MoyeAppState, plan: RestorePlan, mode: "add" | "keep-both" | "replace"): Partial<MoyeAppState> {
  if (mode === "replace" && !plan.conflict) return restorePatch(current, plan, "add");
  const learner = mode === "keep-both" ? { ...plan.learner, id: freshId(current, plan.learner.id) } : plan.learner;
  if (mode === "add" && current.profiles.some((p) => p.id === learner.id)) return restorePatch(current, plan, "keep-both");
  if (mode !== "replace") return { profiles: [...current.profiles, learner] };
  const profiles = current.profiles.map((p) => (p.id === learner.id ? learner : p));
  if (current.currentProfileId !== learner.id) return { profiles };
  return { ...switchProfilePatch({ ...current, profiles, currentProfileId: "" }, learner), profiles };
}
