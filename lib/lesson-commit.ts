/** One answer, one committed change. Pure decision in applyAnswer; commitLessonAnswer is the only writer.
 *
 * Decisions read the stored state, never a React closure, so a double tap or a stale handler cannot
 * credit twice. The reward seed comes from the caller and must be stable for the question (not a clock),
 * so replaying the same answer gives the same drop. A tired session never completes a level. */
import { DEFAULT_BKT_PARAMS, updatePKnown, type MasteryUpdateResult } from "./mastery";
import { computeHoneyReward, earnedToday, rewardDay, type HoneyRewardResult } from "./honey";
import { sparkAfterPractice } from "./streak";
import { getMoyeState, LEVEL_SEQUENCE, persistMoyeState, READING_LEVEL_SEQUENCE, type AttemptLog, type MoyeAppState } from "./moye-store";

export interface AnswerEvent {
  /** Unique per tap. A repeated delivery of the same tap carries the same ID. */
  eventId: string;
  /** The profile the screen opened with. A different active profile refuses the answer. */
  profileId: string;
  /** Stable for one level, one local day and one profile, so a reload does not start a new run. */
  runId: string;
  levelId: string;
  questionId: string;
  skillId: string;
  optionId: string;
  isCorrect: boolean;
  misconceptionTag?: string;
  /** Fixed per question. Never a clock reading. */
  seed: number;
  /** Local YYYY-MM-DD for the daily cap. */
  day: string;
  /** True when this correct answer finishes every question in the run. */
  levelDone: boolean;
  /** False for a tired session: finishing it does not complete the level. */
  levelCounts: boolean;
  /** Only used for the attempt log. */
  at?: number;
}

export type AnswerStatus = "applied" | "repeat" | "refused" | "not-saved";

export interface AnswerOutcome {
  status: AnswerStatus;
  reason?: "wrong-profile" | "bad-answer";
  reward: HoneyRewardResult;
  /** Set only when this answer was the first independent one for the question in this run. */
  mastery: MasteryUpdateResult | null;
}

export interface AnswerDecision extends AnswerOutcome {
  /** Keys that differ from the current state. Empty when nothing changes. */
  patch: Partial<MoyeAppState>;
}

export function answerKeys(ev: Pick<AnswerEvent, "profileId" | "runId" | "questionId">) {
  const scope = `${ev.profileId}|${ev.runId}|${ev.questionId}`;
  return { observed: `observed|${scope}`, reward: `reward|${scope}` };
}

const LEDGER_LIMIT = 1000;
const ATTEMPT_LIMIT = 2000;

function zeroReward(daily: number): HoneyRewardResult {
  return { amount: 0, dropType: "small", capped: false, newDailyTotal: daily, hitDailyCap: false };
}

function unlockAfter(levelId: string): { completed: string; next: string } {
  const track = READING_LEVEL_SEQUENCE.includes(levelId) ? READING_LEVEL_SEQUENCE : LEVEL_SEQUENCE;
  const index = track.indexOf(levelId);
  return { completed: levelId, next: index !== -1 && index + 1 < track.length ? track[index + 1] : levelId };
}

/** Pure: what this answer changes. Nothing is written here. */
export function applyAnswer(state: MoyeAppState, ev: AnswerEvent): AnswerDecision {
  const day = rewardDay(state.honeyToday, ev.day);
  const daily = earnedToday(state.honeyToday, day);
  const refuse = (reason: "wrong-profile" | "bad-answer"): AnswerDecision => ({
    status: "refused", reason, reward: zeroReward(daily), mastery: null, patch: {},
  });
  if (ev.profileId !== state.currentProfileId) return refuse("wrong-profile");
  if (!ev.optionId || !ev.questionId || !ev.skillId) return refuse("bad-answer");

  const keys = answerKeys(ev);
  const ledger = state.lessonLedger ?? [];
  const seen = new Set(ledger);
  const newLedger: string[] = [];

  // Every distinct tap is logged, so a retry is visible in the grown-up report. The same tap twice is not.
  const logged = state.attemptLogs.some((log) => log.id === ev.eventId);
  const attemptLogs: AttemptLog[] = logged ? state.attemptLogs : [
    ...state.attemptLogs,
    {
      id: ev.eventId,
      questionId: ev.questionId,
      skillId: ev.skillId,
      isCorrect: ev.isCorrect,
      misconceptionTag: ev.isCorrect ? undefined : ev.misconceptionTag,
      timestamp: ev.at ?? 0,
    },
  ].slice(-ATTEMPT_LIMIT);

  let mastery: MasteryUpdateResult | null = null;
  let skillMastery = state.skillMastery;
  if (!seen.has(keys.observed)) {
    mastery = updatePKnown(state.skillMastery[ev.skillId]?.pKnown ?? DEFAULT_BKT_PARAMS.pInit, ev.isCorrect);
    skillMastery = { ...state.skillMastery, [ev.skillId]: { pKnown: mastery.newPKnown, tier: mastery.recommendedTier } };
    newLedger.push(keys.observed);
  }

  let reward = zeroReward(daily);
  let honeyBalance = state.honeyBalance;
  let honeyToday = state.honeyToday;
  if (ev.isCorrect && !seen.has(keys.reward)) {
    reward = computeHoneyReward(daily, ev.seed);
    honeyBalance = state.honeyBalance + reward.amount;
    honeyToday = { day, amount: reward.newDailyTotal };
    newLedger.push(keys.reward);
  }

  let completedLevels = state.completedLevels;
  let unlockedLevels = state.unlockedLevels;
  let currentLevelId = state.currentLevelId;
  const completeKey = `complete|${ev.profileId}|${ev.levelId}`;
  if (ev.isCorrect && ev.levelDone && ev.levelCounts && !seen.has(completeKey)) {
    const { completed, next } = unlockAfter(ev.levelId);
    completedLevels = Array.from(new Set([...state.completedLevels, completed]));
    unlockedLevels = Array.from(new Set([...state.unlockedLevels, completed, next]));
    currentLevelId = next;
    newLedger.push(completeKey);
  }

  const spark = logged ? state.spark : sparkAfterPractice(state.spark, ev.day);

  const patch: Partial<MoyeAppState> = {};
  if (spark && spark !== state.spark) {
    patch.spark = spark;
    patch.streakDays = spark.sparkCount;
  }
  if (attemptLogs !== state.attemptLogs) patch.attemptLogs = attemptLogs;
  if (skillMastery !== state.skillMastery) patch.skillMastery = skillMastery;
  if (honeyBalance !== state.honeyBalance) patch.honeyBalance = honeyBalance;
  if (JSON.stringify(honeyToday) !== JSON.stringify(state.honeyToday)) patch.honeyToday = honeyToday;
  if (completedLevels !== state.completedLevels) patch.completedLevels = completedLevels;
  if (unlockedLevels !== state.unlockedLevels) patch.unlockedLevels = unlockedLevels;
  if (currentLevelId !== state.currentLevelId) patch.currentLevelId = currentLevelId;
  if (newLedger.length) patch.lessonLedger = [...ledger, ...newLedger].slice(-LEDGER_LIMIT);

  const status: AnswerStatus = Object.keys(patch).length ? "applied" : "repeat";
  return { status, reward, mastery, patch };
}

/** The only writer for an answer. One storage call. A refused write changes nothing and is reported. */
export function commitLessonAnswer(ev: AnswerEvent): AnswerOutcome {
  const decision = applyAnswer(getMoyeState(), ev);
  const outcome: AnswerOutcome = { status: decision.status, reason: decision.reason, reward: decision.reward, mastery: decision.mastery };
  if (decision.status !== "applied") return outcome;
  const { ok, held } = persistMoyeState(decision.patch);
  // Held means the device keeps nothing and the screen already says so. Practice carries on.
  if (ok || held) return outcome;
  return { ...outcome, status: "not-saved", reward: zeroReward(earnedToday(getMoyeState().honeyToday, ev.day)), mastery: null };
}

/** A stable number for a text key (FNV-1a). Same key, same seed, so a replayed answer gives the same drop. */
export function seedFrom(key: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
