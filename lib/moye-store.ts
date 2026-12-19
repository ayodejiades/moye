"use client";

import { levelsToUnlock, type PlacementResult } from "./placement";
import { useCallback, useSyncExternalStore } from "react";
import { computeHoneyReward, earnedToday, localDay, type HoneyDay, type HoneyRewardResult } from "./honey";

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
  /** Facts already committed, such as "reward|profile|run|question". Bounded. Lets a repeated event change nothing. */
  lessonLedger?: string[];
}

export const LEVEL_SEQUENCE = ["s1", "s2", "s3", "s4"];

/** Reading levels follow the maths ones (features.md B1, SPEC 6.3 priority 2). */
export const READING_LEVEL_SEQUENCE = ["r1", "r2", "r3", "r4"];

const STORAGE_KEY = "moye_global_state_v2";

export const DEFAULT_PROFILES: UserProfile[] = [
  {
    id: "profile-ayodeji",
    name: "Ayodeji",
    role: "learner",
    curriculum: "ng-ube",
    theme: "football",
    honeyBalance: 24,
    streakDays: 6,
  },
];

const DEFAULT_STATE: MoyeAppState = {
  currentProfileId: "profile-ayodeji",
  activeProfileName: "Ayodeji",
  userRole: "learner",
  userEmail: "",
  selectedCurriculum: "ng-ube",
  selectedTheme: "football",
  profiles: DEFAULT_PROFILES,
  honeyBalance: 24,
  streakDays: 6,
  unlockedLevels: ["s1", "r1"],
  completedLevels: [],
  currentLevelId: "s1",
  equippedHat: null,
  equippedGlasses: null,
  equippedScarf: null,
  equippedPet: null,
  equippedDecor: null,
  ownedCosmetics: [],
  skillMastery: {
    "addition-foundations": { pKnown: 0.5, tier: 2 },
  },
  attemptLogs: [],
  honeyToday: null,
};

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
  skillMastery: { "addition-foundations": { pKnown: 0.5, tier: 2 } },
  attemptLogs: [],
  honeyToday: null,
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

let cachedRaw: string | null = null;
let cachedState: MoyeAppState = DEFAULT_STATE;

export type StorageStatus = "ok" | "empty" | "damaged" | "unavailable";
let storageStatus: StorageStatus = "ok";

/** What the last read found. "damaged" means bytes exist but cannot be read, so nothing may overwrite them. */
export function getStorageStatus(): StorageStatus {
  return storageStatus;
}

export function getMoyeState(): MoyeAppState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) raw = localStorage.getItem("moye_global_state_v1");
  } catch {
    // Blocked storage (private mode, disabled site data): the app runs, and nothing is kept.
    storageStatus = "unavailable";
    return DEFAULT_STATE;
  }
  if (!raw) {
    storageStatus = "empty";
    return DEFAULT_STATE;
  }
  if (raw === cachedRaw) {
    storageStatus = "ok";
    return cachedState;
  }
  try {
    const parsed = JSON.parse(raw);
    const updatedProfiles = (parsed.profiles || DEFAULT_PROFILES)
      .map((p: UserProfile) => {
      if (p.id === "profile-ada") return { ...p, id: "profile-anjola", name: "Anjola" };
      if (p.id === "profile-chidi") return { ...p, id: "profile-ayodeji", name: "Ayodeji" };
      return p;
    })
    // the retired seeded profile, including a legacy "Ada" that was renamed to it
    .filter((p: UserProfile) => p.id !== "profile-anjola");
    // A nickname never identifies a seed. Two different children can share it.
    const activeProfileName = parsed.currentProfileId === "profile-chidi"
      ? "Ayodeji" : parsed.activeProfileName || "Ayodeji";
    const currentProfileId =
      parsed.currentProfileId === "profile-ada"
        ? "profile-anjola"
        : parsed.currentProfileId === "profile-chidi"
        ? "profile-ayodeji"
        : parsed.currentProfileId || "profile-ayodeji";

    const activeStillExists = updatedProfiles.some((p: UserProfile) => p.id === currentProfileId);
    const fallback = updatedProfiles[0];

    cachedRaw = raw;
    cachedState = {
      ...DEFAULT_STATE,
      ...parsed,
      profiles: updatedProfiles,
      activeProfileName: activeStillExists || !fallback ? activeProfileName : fallback.name,
      currentProfileId: activeStillExists || !fallback ? currentProfileId : fallback.id,
    };
    storageStatus = "ok";
    return cachedState;
  } catch {
    // Unreadable bytes. Keep them: the next write is refused until a learner chooses to set them aside.
    storageStatus = "damaged";
    return DEFAULT_STATE;
  }
}

/** Moves unreadable bytes to a separate key with a time stamp, then starts an empty record. Never deletes silently. */
export function setAsideDamagedState(now: number = Date.now()): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (storageStatus !== "damaged" || raw === null) return false;
    localStorage.setItem(`${STORAGE_KEY}.damaged-${now}`, raw);
    localStorage.removeItem(STORAGE_KEY);
    cachedRaw = null;
    storageStatus = "empty";
    return true;
  } catch {
    return false;
  }
}

/** Adds a lesson reward to the jar. Only what was earned today counts toward the daily cap. */
export function earnHoney(seed: number, today: string = localDay()): HoneyRewardResult {
  const current = getMoyeState();
  const reward = computeHoneyReward(earnedToday(current.honeyToday, today), seed);
  saveMoyeState({
    honeyBalance: current.honeyBalance + reward.amount,
    honeyToday: { day: today, amount: reward.newDailyTotal },
  });
  return reward;
}

/** Writes a patch in one storage call. ok is false when the browser refused the write (full, blocked or private). */
export function persistMoyeState(state: Partial<MoyeAppState>): { ok: boolean; state: MoyeAppState } {
  const current = getMoyeState();
  // Unreadable or blocked storage: refuse, so unreadable bytes are never overwritten and no save is claimed.
  if (typeof window !== "undefined" && (storageStatus === "damaged" || storageStatus === "unavailable")) {
    return { ok: false, state: current };
  }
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
  try {
    const serialized = JSON.stringify(updated);
    localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedState = updated;
    storageStatus = "ok";
    window.dispatchEvent(new Event("moye_state_updated"));
    return { ok: true, state: updated };
  } catch {
    // Storage unavailable: the cache keeps the last saved state.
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
    () => DEFAULT_STATE
  );
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const spendHoney = useCallback((amount: number): boolean => {
    const current = getMoyeState();
    if (current.honeyBalance < amount) return false;
    saveMoyeState({ honeyBalance: current.honeyBalance - amount });
    return true;
  }, []);

  const logAttempt = useCallback((attempt: Omit<AttemptLog, "id" | "timestamp">) => {
    const current = getMoyeState();
    const newLog: AttemptLog = {
      ...attempt,
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    saveMoyeState({ attemptLogs: [...current.attemptLogs, newLog] });
  }, []);

  const updateSkillMastery = useCallback((skillId: string, pKnown: number, tier: number) => {
    const current = getMoyeState();
    saveMoyeState({
      skillMastery: {
        ...current.skillMastery,
        [skillId]: { pKnown, tier },
      },
    });
  }, []);

  const completeLevelAndUnlockNext = useCallback((levelId: string) => {
    const current = getMoyeState();
    const completedSet = new Set(current.completedLevels);
    completedSet.add(levelId);

    const unlockedSet = new Set(current.unlockedLevels);
    unlockedSet.add(levelId);

    // Maths and reading levels are separate tracks; unlock the next one on the same track.
    const track = READING_LEVEL_SEQUENCE.includes(levelId) ? READING_LEVEL_SEQUENCE : LEVEL_SEQUENCE;
    const currentIndex = track.indexOf(levelId);
    let nextLevelId = levelId;
    if (currentIndex !== -1 && currentIndex + 1 < track.length) {
      nextLevelId = track[currentIndex + 1];
      unlockedSet.add(nextLevelId);
    }

    saveMoyeState({
      completedLevels: Array.from(completedSet),
      unlockedLevels: Array.from(unlockedSet),
      currentLevelId: nextLevelId,
    });
  }, []);

  const setCurrentLevel = useCallback((levelId: string) => {
    saveMoyeState({ currentLevelId: levelId });
  }, []);

  /** Raw patch write, for callers that need to set several fields at once. */
  const saveState = useCallback((patch: Partial<MoyeAppState>) => {
    saveMoyeState(patch);
  }, []);

  const buyAndEquipCosmetic = useCallback((id: string, cost: number, category: "hat" | "glasses" | "scarf" | "pet" | "decor") => {
    const current = getMoyeState();
    if (current.honeyBalance < cost && !current.ownedCosmetics.includes(id)) return false;

    const newBalance = current.ownedCosmetics.includes(id) ? current.honeyBalance : current.honeyBalance - cost;
    const newOwned = current.ownedCosmetics.includes(id) ? current.ownedCosmetics : [...current.ownedCosmetics, id];
    
    const patch: Partial<MoyeAppState> = {
      honeyBalance: newBalance,
      ownedCosmetics: newOwned,
    };
    if (category === "hat") patch.equippedHat = id;
    if (category === "glasses") patch.equippedGlasses = id;
    if (category === "scarf") patch.equippedScarf = id;
    if (category === "pet") patch.equippedPet = id;
    if (category === "decor") patch.equippedDecor = id;

    saveMoyeState(patch);
    return true;
  }, []);

  const toggleEquipCosmetic = useCallback((id: string, category: "hat" | "glasses" | "scarf" | "pet" | "decor") => {
    const current = getMoyeState();
    if (category === "hat") saveMoyeState({ equippedHat: current.equippedHat === id ? null : id });
    if (category === "glasses") saveMoyeState({ equippedGlasses: current.equippedGlasses === id ? null : id });
    if (category === "scarf") saveMoyeState({ equippedScarf: current.equippedScarf === id ? null : id });
    if (category === "pet") saveMoyeState({ equippedPet: current.equippedPet === id ? null : id });
    if (category === "decor") saveMoyeState({ equippedDecor: current.equippedDecor === id ? null : id });
  }, []);

  const removeProfile = useCallback((profileId: string) => {
    const current = getMoyeState();
    if (!current.profiles.some((p) => p.id === profileId)) return false;
    return persistMoyeState(removeProfilePatch(current, profileId)).ok;
  }, []);

  const signInProfile = useCallback((profileId: string) => {
    const current = getMoyeState();
    const found = current.profiles.find((p) => p.id === profileId);
    if (!found) return false;
    saveMoyeState(switchProfilePatch(current, found));
    return true;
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
    const cleanName = data.name.trim() || "Anjola";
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
    saveMoyeState({
      ...next,
      profiles: [...next.profiles!, newProfile],
    });
    return newProfile;
  }, []);

  return {
    state,
    mounted,
    earnHoney,
    spendHoney,
    logAttempt,
    updateSkillMastery,
    completeLevelAndUnlockNext,
    setCurrentLevel,
    saveState,
    buyAndEquipCosmetic,
    toggleEquipCosmetic,
    signInProfile,
    removeProfile,
    createProfile,
  };
}
