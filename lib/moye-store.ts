"use client";

import { storyOf } from "./theme-world";
import { levelsToUnlock, type PlacementResult } from "./placement";
import { useCallback, useSyncExternalStore } from "react";
import type { SparkStreakState } from "./streak";
import type { HoneyDay } from "./honey";

export interface AttemptLog {
  id: string;
  questionId: string;
  skillId: string;
  isCorrect: boolean;
  misconceptionTag?: string;
  timestamp: number;
}

export interface UserProfile {
  id: string;
  name: string;
  role: "learner" | "teacher" | "parent";
  curriculum: string;
  theme: string;
  honeyBalance: number;
  streakDays: number;
  email?: string;
  /** This child's own progress. Absent on profiles saved before progress was per-profile. */
  progress?: ProfileProgress;
}

/** Everything that belongs to one child rather than to the device. */
export interface ProfileProgress {
  unlockedLevels: string[];
  completedLevels: string[];
  currentLevelId: string;
  equippedHat: string | null;
  equippedGlasses: string | null;
  equippedScarf: string | null;
  equippedPet: string | null;
  equippedDecor: string | null;
  ownedCosmetics: string[];
  skillMastery: Record<string, { pKnown: number; tier: number }>;
  attemptLogs: AttemptLog[];
  honeyToday: HoneyDay | null;
  /** Days of practice in a row, with rest days. Absent until the first answer. */
  spark?: SparkStreakState | null;
}

export interface MoyeAppState {
  currentProfileId: string;
  activeProfileName: string;
  userRole: "learner" | "teacher" | "parent";
  userEmail: string;
  selectedCurriculum: string;
  selectedTheme: string;
  profiles: UserProfile[];
  honeyBalance: number;
  streakDays: number;
  unlockedLevels: string[];
  completedLevels: string[];
  currentLevelId: string;
  equippedHat: string | null;
  equippedGlasses: string | null;
  equippedScarf: string | null;
  equippedPet: string | null;
  equippedDecor: string | null;
  ownedCosmetics: string[];
  skillMastery: Record<string, { pKnown: number; tier: number }>;
  attemptLogs: AttemptLog[];
  honeyToday: HoneyDay | null;
  spark?: SparkStreakState | null;
  /** Facts already committed, such as "reward|profile|run|question". Bounded. Lets a repeated event change nothing. */
  lessonLedger?: string[];
}

export const LEVEL_SEQUENCE = ["s1", "s2", "s3", "s4"];

/** Reading levels follow the maths ones (features.md B1, SPEC 6.3 priority 2). */
export const READING_LEVEL_SEQUENCE = ["r1", "r2", "r3", "r4"];

const STORAGE_KEY = "moye_global_state_v2";

const PROGRESS_KEYS: (keyof ProfileProgress)[] = [
  "unlockedLevels",
  "completedLevels",
  "currentLevelId",
  "equippedHat",
  "equippedGlasses",
  "equippedScarf",
  "equippedPet",
  "equippedDecor",
  "ownedCosmetics",
  "skillMastery",
  "attemptLogs",
  "honeyToday",
  "spark",
];

/** A new child starts from the beginning, not from whoever used the device before. */
const FRESH_PROGRESS: ProfileProgress = {
  unlockedLevels: ["s1", "r1"],
  completedLevels: [],
  currentLevelId: "s1",
  equippedHat: null,
  equippedGlasses: null,
  equippedScarf: null,
  equippedPet: null,
  equippedDecor: null,
  ownedCosmetics: [],
  skillMastery: {},
  attemptLogs: [],
  honeyToday: null,
  spark: null,
};

/** A device nobody has used yet: no learner, no honey, nothing made up. */
const EMPTY_STATE: MoyeAppState = {
  currentProfileId: "",
  activeProfileName: "",
  userRole: "learner",
  userEmail: "",
  selectedCurriculum: "ng-ube",
  selectedTheme: "meadow",
  profiles: [],
  honeyBalance: 0,
  streakDays: 0,
  ...FRESH_PROGRESS,
};

export function newLearnerProgress(result?: PlacementResult): ProfileProgress {
  const currentLevelId = result?.startingLevelId ?? "s1";
  return {
    ...FRESH_PROGRESS,
    currentLevelId,
    unlockedLevels: [...levelsToUnlock(currentLevelId, LEVEL_SEQUENCE), "r1"],
    skillMastery: { ...result?.masterySeed },
  };
}

function progressOf(state: MoyeAppState): ProfileProgress {
  const out = {} as Record<string, unknown>;
  for (const key of PROGRESS_KEYS) out[key] = state[key];
  return out as unknown as ProfileProgress;
}

/**
 * The patch that makes `target` the active profile. The profile being left is saved first
 * (so a profile from before per-profile progress keeps what it had), and the target's own
 * progress is loaded, or a fresh start when it has none yet.
 */
export function switchProfilePatch(current: MoyeAppState, target: UserProfile): Partial<MoyeAppState> {
  const profiles = current.profiles.map((p) =>
    p.id === current.currentProfileId
      ? { ...p, honeyBalance: current.honeyBalance, streakDays: current.streakDays, progress: progressOf(current) }
      : p,
  );
  const saved = target.id === current.currentProfileId ? progressOf(current) : target.progress;
  return {
    profiles,
    currentProfileId: target.id,
    activeProfileName: target.name,
    userRole: target.role,
    userEmail: target.email || "",
    selectedCurriculum: target.curriculum,
    selectedTheme: target.theme,
    honeyBalance: target.honeyBalance,
    streakDays: target.streakDays,
    // Over a fresh start, so a key missing from an older save never leaks from the child being left.
    ...FRESH_PROGRESS,
    ...saved,
  };
}

/**
 * One learner's saved copy, as text the adult can keep. It carries only that learner: version,
 * date and scope are stated, and nothing about other learners on the device is included.
 */
export function exportProfileCopy(current: MoyeAppState, id: string, now: Date = new Date()): string | null {
  const profile = current.profiles.find((p) => p.id === id);
  if (!profile) return null;
  const live = id === current.currentProfileId;
  const out = {
    format: "moye-learner-copy",
    version: 1,
    savedAt: now.toISOString(),
    scope: "one learner",
    learner: {
      ...profile,
      honeyBalance: live ? current.honeyBalance : profile.honeyBalance,
      streakDays: live ? current.streakDays : profile.streakDays,
      progress: live ? progressOf(current) : profile.progress,
    },
  };
  return JSON.stringify(out, null, 2);
}

/**
 * The patch that removes one learner and everything stored under them: their progress, honey,
 * attempts and cosmetics live on the profile, so dropping it drops them. Every other learner is
 * left exactly as it was. If the removed learner was signed in, the first remaining learner
 * takes over with their own saved progress, or the device returns to a blank start.
 */
export function removeProfilePatch(current: MoyeAppState, id: string): Partial<MoyeAppState> {
  if (!current.profiles.some((p) => p.id === id)) return {};
  const remaining = current.profiles.filter((p) => p.id !== id);
  if (id !== current.currentProfileId) return { profiles: remaining };
  const next = remaining[0];
  if (!next) {
    return {
      profiles: [],
      currentProfileId: "",
      activeProfileName: "",
      userRole: "learner",
      userEmail: "",
      honeyBalance: 0,
      streakDays: 0,
      ...FRESH_PROGRESS,
    };
  }
  // Switch from a state that no longer holds the removed learner, so nothing is saved back to them.
  const without: MoyeAppState = { ...current, profiles: remaining, currentProfileId: next.id };
  return { ...switchProfilePatch(without, next), profiles: remaining };
}

/** Profiles earlier versions put on every device. A real child may still have used one. */
const SAMPLE_IDS: Record<string, string> = {
  "profile-ada": "profile-anjola",
  "profile-chidi": "profile-ayodeji",
  "profile-anjola": "profile-anjola",
  "profile-ayodeji": "profile-ayodeji",
};

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const absentOr = (v: unknown, ok: (v: unknown) => boolean) => v === undefined || v === null || ok(v);
const isAmount = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0;
const isTextList = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "string");
const isAttemptList = (v: unknown) =>
  Array.isArray(v) && v.every((a) => isRecord(a) && typeof a.questionId === "string" && typeof a.skillId === "string" && typeof a.isCorrect === "boolean");

function goodProgress(v: Record<string, unknown>): boolean {
  return (
    absentOr(v.unlockedLevels, isTextList) &&
    absentOr(v.completedLevels, isTextList) &&
    absentOr(v.ownedCosmetics, isTextList) &&
    absentOr(v.attemptLogs, isAttemptList) &&
    absentOr(v.skillMastery, (m) => isRecord(m) && Object.values(m).every((x) => isRecord(x) && isAmount(x.pKnown) && isAmount(x.tier))) &&
    absentOr(v.honeyToday, (h) => isRecord(h) && typeof h.day === "string" && isAmount(h.amount))
  );
}

/**
 * Reads the text this or an earlier version saved. Returns null when it is not a record Moye can trust,
 * so the caller keeps the bytes and says so. It never repairs a wrong value into a right looking one.
 *
 * Earlier versions put sample children on every device. A sample nobody practised with is left out. One
 * that holds answers, finished levels or outfits belongs to somebody now, so it stays.
 */
export function readSaved(raw: string): MoyeAppState | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(parsed) || !goodProgress(parsed)) return null;
  if (!absentOr(parsed.honeyBalance, isAmount) || !absentOr(parsed.streakDays, isAmount) || !absentOr(parsed.lessonLedger, isTextList)) return null;
  const list = parsed.profiles ?? [];
  if (!Array.isArray(list)) return null;
  for (const p of list) {
    if (!isRecord(p) || typeof p.id !== "string" || typeof p.name !== "string") return null;
    if (!absentOr(p.honeyBalance, isAmount) || !absentOr(p.progress, (x) => isRecord(x) && goodProgress(x))) return null;
  }

  // IDs decide who is who. A nickname never does: two children can share one.
  const renamed = (id: string) => SAMPLE_IDS[id] ?? id;
  const activeId = typeof parsed.currentProfileId === "string" ? renamed(parsed.currentProfileId) : "";
  const state = { ...EMPTY_STATE, ...parsed, currentProfileId: activeId } as MoyeAppState;
  state.selectedTheme = storyOf(state.selectedTheme);
  const used = (p: UserProfile) => {
    const own: Partial<ProfileProgress> = p.id === activeId ? state : p.progress ?? {};
    return Boolean(own.attemptLogs?.length || own.completedLevels?.length || own.ownedCosmetics?.length);
  };
  const profiles = (list as UserProfile[])
    .map((p) => (renamed(p.id) === p.id && storyOf(p.theme) === p.theme ? p : { ...p, id: renamed(p.id), theme: storyOf(p.theme) }))
    .filter((p, i, all) => all.findIndex((q) => q.id === p.id) === i)
    .filter((p) => !(p.id in SAMPLE_IDS) || used(p));

  const active = profiles.find((p) => p.id === activeId);
  if (active) return { ...state, profiles, activeProfileName: active.name };
  // Whoever was active is gone. Their live progress must not land on the next child, who loads their own.
  const next = profiles[0];
  const blank: MoyeAppState = { ...EMPTY_STATE, profiles, lessonLedger: state.lessonLedger };
  return next ? { ...blank, ...switchProfilePatch(blank, next), profiles } : blank;
}

let cachedRaw: string | null = null;
let cachedState: MoyeAppState = EMPTY_STATE;
/** Practice that lives only until the page closes, when this device cannot keep anything. */
let held: MoyeAppState | null = null;

/** ok: saved. empty: nothing saved yet. damaged: bytes exist but cannot be read, so nothing may overwrite
 * them. unavailable: the browser keeps nothing. In the last two, practice carries on in memory only. */
export type StorageStatus = "ok" | "empty" | "damaged" | "unavailable";
let storageStatus: StorageStatus = "ok";

export function getStorageStatus(): StorageStatus {
  return storageStatus;
}

export function getMoyeState(): MoyeAppState {
  if (typeof window === "undefined") return EMPTY_STATE;
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    // Version 1 is only read. The first save writes version 2 and leaves the old copy where it is.
    if (!raw) raw = localStorage.getItem("moye_global_state_v1");
  } catch {
    storageStatus = "unavailable";
    return held ?? EMPTY_STATE;
  }
  if (!raw) {
    storageStatus = "empty";
    return EMPTY_STATE;
  }
  if (raw === cachedRaw) {
    storageStatus = "ok";
    return cachedState;
  }
  const saved = readSaved(raw);
  if (!saved) {
    storageStatus = "damaged";
    return held ?? EMPTY_STATE;
  }
  cachedRaw = raw;
  cachedState = saved;
  storageStatus = "ok";
  return cachedState;
}

/** Moves unreadable bytes to a separate key with a time stamp, then starts an empty record. Never deletes silently. */
export function setAsideDamagedState(now: number = Date.now()): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (storageStatus !== "damaged" || raw === null) return false;
    localStorage.setItem(`${STORAGE_KEY}.damaged-${now}`, raw);
    localStorage.removeItem(STORAGE_KEY);
    cachedRaw = null;
    held = null;
    storageStatus = "empty";
    return true;
  } catch {
    return false;
  }
}

export interface WriteResult {
  /** True only when the change is on the device. */
  ok: boolean;
  /** True when the change lasts until the page closes, because the device keeps nothing. */
  held?: boolean;
  state: MoyeAppState;
}

/** Writes a patch in one storage call. Unreadable bytes are never overwritten and a save is never claimed. */
export function persistMoyeState(state: Partial<MoyeAppState>): WriteResult {
  const current = getMoyeState();
  const updated: MoyeAppState = { ...current, ...state };
  // Honey, streak and progress belong to the signed in profile. Write them back to that
  // profile on every save, or they are lost or shared with the next child to sign in.
  const touchesProfile =
    "honeyBalance" in state || "streakDays" in state || PROGRESS_KEYS.some((k) => k in state);
  if (touchesProfile && !("profiles" in state) && !("currentProfileId" in state)) {
    updated.profiles = current.profiles.map((p) =>
      p.id === current.currentProfileId
        ? { ...p, honeyBalance: updated.honeyBalance, streakDays: updated.streakDays, progress: progressOf(updated) }
        : p,
    );
  }
  if (typeof window === "undefined") return { ok: true, state: updated };
  if (storageStatus === "damaged" || storageStatus === "unavailable") {
    held = updated;
    window.dispatchEvent(new Event("moye_state_updated"));
    return { ok: false, held: true, state: updated };
  }
  try {
    const serialized = JSON.stringify(updated);
    localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedState = updated;
    storageStatus = "ok";
    window.dispatchEvent(new Event("moye_state_updated"));
    return { ok: true, state: updated };
  } catch {
    // Full or refused: the last saved state stands.
    return { ok: false, state: current };
  }
}

export function saveMoyeState(state: Partial<MoyeAppState>): MoyeAppState {
  return persistMoyeState(state).state;
}

function subscribeMoyeStore(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("moye_state_updated", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("moye_state_updated", callback);
    window.removeEventListener("storage", callback);
  };
}

export function useMoyeStore() {
  const state = useSyncExternalStore(
    subscribeMoyeStore,
    getMoyeState,
    () => EMPTY_STATE
  );
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );









  const removeProfile = useCallback((profileId: string) => {
    const current = getMoyeState();
    if (!current.profiles.some((p) => p.id === profileId)) return false;
    return persistMoyeState(removeProfilePatch(current, profileId)).ok;
  }, []);

  const signInProfile = useCallback((profileId: string) => {
    const current = getMoyeState();
    const found = current.profiles.find((p) => p.id === profileId);
    if (!found) return false;
    const wrote = persistMoyeState(switchProfilePatch(current, found));
    return wrote.ok || Boolean(wrote.held);
  }, []);

  const createProfile = useCallback((data: {
    name: string;
    role?: "learner" | "teacher" | "parent";
    curriculum?: string;
    theme?: string;
    email?: string;
    placement?: PlacementResult;
  }) => {
    const current = getMoyeState();
    const cleanName = data.name.trim() || `Learner ${current.profiles.length + 1}`;
    const newProfile: UserProfile = {
      id: `profile-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      role: data.role || "learner",
      curriculum: data.curriculum || "ng-ube",
      theme: data.theme || "dinosaurs",
      honeyBalance: 0,
      streakDays: 0,
      progress: newLearnerProgress(data.placement),
      email: data.email || "",
    };
    const next = switchProfilePatch(current, newProfile);
    const wrote = persistMoyeState({ ...next, profiles: [...next.profiles!, newProfile] });
    return wrote.ok || wrote.held ? newProfile : null;
  }, []);

  return {
    state,
    mounted,
    signInProfile,
    removeProfile,
    createProfile,
  };
}
