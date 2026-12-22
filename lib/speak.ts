"use client";

/**
 * The one way Moye speaks. A line plays from its recording in public/voice when there is one,
 * and from the device's voice when there is not. One voice at a time: a new line, stop() or
 * leaving the page ends the old one.
 */
import { useSyncExternalStore } from "react";
import { speakMultilingualText, type VoiceLanguage } from "./multilingual-voice";
import { voiceKey } from "./voice-key";

export type Speech =
  | { state: "quiet" }
  /** `word` is where the word being said starts in the first line, or null when not followed. */
  | { state: "speaking"; source: "recording" | "device"; word: number | null; /** One tapped word or choice, not the page being read. */ tap: boolean };

/** File name, then [character index, seconds] for each word. */
type Recording = [string, [number, number][]];
export interface VoiceManifest {
  voice: string;
  lines: Record<string, Recording>;
}

const QUIET: Speech = { state: "quiet" };
let speech: Speech = QUIET;
const listeners = new Set<() => void>();
function set(next: Speech) {
  speech = next;
  listeners.forEach((l) => l());
}

let manifest: VoiceManifest | null = null;
let loading: Promise<void> | null = null;
/** Reads the list of recordings once. With no list, every line uses the device voice. */
function load(): Promise<void> {
  loading ??= fetch("/voice/manifest.json")
    .then(async (res) => {
      if (res.ok) return res.json();
      await res.arrayBuffer(); // An unread answer leaves the request open and the page never idle.
      return null;
    })
    .then((data) => {
      manifest = data;
    })
    .catch(() => {
      loading = null; // Offline with nothing saved: try again next time.
    });
  return loading;
}

/** Whether the current line is a tapped word or choice. */
let tap = false;

/** Goes up whenever the current line is no longer wanted. */
let turn = 0;
let player: HTMLAudioElement | null = null;
let frame = 0;

export function stop(): void {
  turn++;
  cancelAnimationFrame(frame);
  player?.pause();
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  if (speech.state !== "quiet") set(QUIET);
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", stop);
  void load();
}

/** The part of a recording to play, in seconds. */
interface Slice {
  from: number;
  to: number | null;
}

/** True when the recording played to its end or was stopped, false when it could not play. */
function playRecording(mine: number, [file, words]: Recording, rate: number, follow: boolean, slice?: Slice): Promise<boolean> {
  // One element for the whole visit, so a phone that allowed the first line allows the rest.
  const audio = (player ??= new Audio());
  return new Promise((resolve) => {
    const done = (ok: boolean) => {
      cancelAnimationFrame(frame);
      audio.onended = audio.onerror = audio.onpause = null;
      resolve(ok);
    };
    audio.onended = () => done(true);
    audio.onpause = () => mine !== turn && done(true);
    audio.onerror = () => done(false);
    audio.src = `/voice/${file}`;
    audio.preservesPitch = true;
    audio.playbackRate = rate;
    set({ state: "speaking", source: "recording", word: null, tap });
    if (slice) audio.currentTime = slice.from;
    const track = () => {
      if (mine !== turn) return;
      if (slice?.to && audio.currentTime >= slice.to) {
        audio.onpause = null;
        audio.pause();
        return done(true);
      }
      let at: number | null = null;
      for (const [index, seconds] of words) if (seconds <= audio.currentTime) at = index;
      if (speech.state === "speaking" && speech.word !== at) set({ ...speech, word: at });
      frame = requestAnimationFrame(track);
    };
    if (follow) frame = requestAnimationFrame(track);
    audio.play().catch(() => done(mine !== turn));
  });
}

function playDevice(mine: number, line: string, language: VoiceLanguage, rate: number, follow: boolean): Promise<void> {
  set({ state: "speaking", source: "device", word: null, tap });
  return new Promise((resolve) => {
    speakMultilingualText(line, language, rate, {
      cancelled: () => mine !== turn,
      onWordBoundary: follow
        ? (word) => mine === turn && set({ state: "speaking", source: "device", word, tap })
        : undefined,
      onEnd: resolve,
      onError: () => resolve(),
    });
  });
}

/** Says one line, or several in order. Recordings are English, so other languages use the device. */
export async function speak(
  lines: string | string[],
  { language = "en", rate = 1, follow = false, tapped = false }: { language?: VoiceLanguage; rate?: number; follow?: boolean; tapped?: boolean } = {},
): Promise<void> {
  if (typeof window === "undefined") return;
  stop();
  tap = tapped;
  const mine = turn;
  const speed = Math.max(0.7, Math.min(1.4, rate));
  // No wait when the list is in, so the first line starts inside the tap that asked for it.
  if (!manifest && language === "en") await load();
  for (const [i, line] of [lines].flat().entries()) {
    if (mine !== turn) return;
    const followed = follow && i === 0;
    const recording = language === "en" ? manifest?.lines[voiceKey(line)] : undefined;
    const played = recording ? await playRecording(mine, recording, speed, followed) : false;
    if (!played && mine === turn) await playDevice(mine, line, language, speed, followed);
  }
  if (mine === turn) set(QUIET);
}

/** Says one word of a line, cut from the recording of that line. `index` is where the word starts. */
export async function speakWord(
  line: string,
  index: number,
  { language = "en", rate = 1 }: { language?: VoiceLanguage; rate?: number } = {},
): Promise<void> {
  if (typeof window === "undefined") return;
  stop();
  tap = true;
  const mine = turn;
  const speed = Math.max(0.7, Math.min(1.4, rate));
  if (!manifest && language === "en") await load();
  if (mine !== turn) return;
  const recording = language === "en" ? manifest?.lines[voiceKey(line)] : undefined;
  const at = recording?.[1].findIndex(([start]) => start === index) ?? -1;
  const played =
    recording && at !== -1
      ? await playRecording(mine, recording, speed, true, { from: recording[1][at][1], to: recording[1][at + 1]?.[1] ?? null })
      : false;
  if (!played && mine === turn) await playDevice(mine, line.slice(index).split(/\s/)[0], language, speed, false);
  if (mine === turn) set(QUIET);
}

/**
 * Asks for these recordings, so the service worker keeps them and a lesson opened once can
 * be read aloud offline.
 */
export async function saveForOffline(lines: string[]): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  await navigator.serviceWorker.ready;
  await load();
  const files = [...new Set(lines)].flatMap((line) => manifest?.lines[voiceKey(line)]?.[0] ?? []);
  // Six at once, so a short visit still keeps the whole lesson.
  for (let i = 0; i < files.length; i += 6) {
    // No network: the device voice reads what was not saved.
    if (!navigator.onLine) return;
    await Promise.all(files.slice(i, i + 6).map((file) => fetch(`/voice/${file}`).catch(() => undefined)));
  }
}

export function useSpeech(): Speech {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => speech,
    () => QUIET,
  );
}
