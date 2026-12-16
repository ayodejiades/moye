"use client";

import { Suspense, useCallback, useEffect, useReducer, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ComfortButton } from "@/components/comfort-button";
import { PlacementQuiz, PlacementSummary } from "@/components/placement-quiz";
import { MoyinStill } from "@/components/landing/moyin-still";
import { CONTENT_LENSES } from "@/lib/content.generated";
import { LEVEL_SEQUENCE, useMoyeStore } from "@/lib/moye-store";
import { levelsToUnlock, type PlacementResult } from "@/lib/placement";
import { firstStart, nextStart, type Draft } from "@/lib/start-flow";
import {
  AdaAvatar,
  ChidiAvatar,
  DinosaurIcon,
  FootballIcon,
  HoneyDropIcon,
  RocketIcon,
} from "@/components/ui/svg-icons";

const THEMES = [
  { id: "dinosaurs", name: "Dinosaurs", Icon: DinosaurIcon },
  { id: "football", name: "Football", Icon: FootballIcon },
  { id: "space", name: "Space", Icon: RocketIcon },
];

const textLink = "inline-flex min-h-11 items-center text-base font-semibold text-[var(--plum-700)] hover:underline";

function StartJourney() {
  const router = useRouter();
  const mode = useSearchParams().get("mode");
  const { state, signInProfile, createProfile, saveState } = useMoyeStore();
  const [start, send] = useReducer(nextStart, mode, firstStart);

  // Each new screen puts the reader and the keyboard at its question.
  const boxRef = useRef<HTMLElement>(null);
  const shown = useRef(start.at);
  useEffect(() => {
    if (shown.current === start.at) return;
    shown.current = start.at;
    boxRef.current?.querySelector("h1")?.focus();
  }, [start.at]);

  /** Skipping placement is a first class choice, not a failure: start at level one. */
  const begin = (draft: Draft, startingLevelId = "s1") => {
    createProfile({ ...draft, role: "learner" });
    saveState({ unlockedLevels: levelsToUnlock(startingLevelId, LEVEL_SEQUENCE), currentLevelId: startingLevelId });
    router.push(`/lesson?level=${startingLevelId}`);
  };

  const scored = useCallback((placement: PlacementResult) => send({ type: "scored", placement }), []);

  return (
    <div className="flex min-h-screen flex-col items-center bg-[var(--paper)] px-4 pb-16 text-[var(--plum-900)]">
      <div className="flex h-16 w-full max-w-lg items-center justify-between">
        {start.at === "theme" || start.at === "quiz" || start.at === "result" ? (
          <button type="button" onClick={() => send({ type: "back" })} className={textLink}>
            Back
          </button>
        ) : (
          <Link href="/" className={textLink}>
            Home
          </Link>
        )}
        <ComfortButton quiet />
      </div>

      <main ref={boxRef} className="flex w-full max-w-lg flex-col items-center gap-6">
        {start.at === "name" && (
          <>
            <MoyinStill pose="smile" eager className="h-32 w-24" />
            <h1 tabIndex={-1} className="text-center text-3xl font-bold outline-none">
              <label htmlFor="child-name">What is your name?</label>
            </h1>
            <form
              className="flex w-full flex-col gap-3 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                send({ type: "next" });
              }}
            >
              <input
                id="child-name"
                type="text"
                data-demo="name"
                autoComplete="off"
                maxLength={30}
                value={start.draft.name}
                onChange={(e) => send({ type: "typed", name: e.target.value })}
                className="min-h-14 w-full min-w-0 flex-1 rounded-2xl border-2 border-[var(--border)] bg-white px-4 text-lg font-bold outline-none focus:border-[var(--plum-700)]"
              />
              <button type="submit" className="btn-3d btn-3d-plum text-base sm:w-32">
                Next
              </button>
            </form>

            <div data-demo="country" className="w-full">
              <h2 className="mb-3 text-center text-2xl font-bold">Where do you learn?</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {CONTENT_LENSES.map((lens) => (
                  <button
                    key={lens.id}
                    type="button"
                    data-demo={`lens-${lens.id}`}
                    onClick={() => send({ type: "place", curriculum: lens.id })}
                    className={`btn-3d btn-3d-card flex-col text-base ${start.draft.curriculum === lens.id ? "selected" : ""}`}
                    aria-pressed={start.draft.curriculum === lens.id}
                  >
                    <span>{lens.region}</span>
                    <span className="text-base font-normal text-[var(--fg-muted)]">{lens.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <button type="button" onClick={() => send({ type: "have-profile" })} className={textLink}>
              I have a profile here
            </button>
          </>
        )}

        {start.at === "theme" && (
          <>
            <MoyinStill pose="smile" eager className="h-32 w-24" />
            <h1 tabIndex={-1} className="text-center text-3xl font-bold outline-none">
              What do you like?
            </h1>
            <div className="grid w-full gap-4 sm:grid-cols-3">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  data-demo={`theme-${theme.id}`}
                  onClick={() => send({ type: "theme", theme: theme.id })}
                  className="btn-3d btn-3d-card min-h-[120px] flex-col gap-2 text-lg"
                >
                  <theme.Icon size={64} />
                  <span>{theme.name}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* Six questions to find a real starting point, skippable (features.md A2) */}
        {start.at === "quiz" && (
          <PlacementQuiz themeId={start.draft.theme} onSkip={() => begin(start.draft)} onFinish={scored} />
        )}

        {start.at === "result" && (
          <PlacementSummary result={start.placement} onContinue={() => begin(start.draft, start.placement.startingLevelId)} />
        )}

        {/* There are no accounts and no passwords. Profiles live in this browser, so this is a
            switcher, and it says so rather than asking for credentials it would never check. */}
        {start.at === "profiles" && (
          <>
            <MoyinStill pose="cheer" eager className="h-32 w-24" />
            <h1 tabIndex={-1} className="text-center text-3xl font-bold outline-none">
              Who is learning?
            </h1>
            {state.profiles.length > 0 ? (
              <div className="flex w-full flex-col gap-3">
                {state.profiles.map((profile, i) => {
                  const Avatar = i % 2 === 0 ? AdaAvatar : ChidiAvatar;
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => {
                        signInProfile(profile.id);
                        router.push("/learn");
                      }}
                      className="btn-3d btn-3d-card min-h-16 justify-start gap-3 text-lg"
                    >
                      <span aria-hidden="true" className="shrink-0">
                        <Avatar size={40} />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-left">{profile.name}</span>
                      <span className="flex items-center gap-1 text-base text-[var(--honey-700)]">
                        <HoneyDropIcon size={18} />
                        {profile.honeyBalance}
                        <span className="sr-only">honey</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-lg">No profiles are saved on this device yet.</p>
            )}

            <div data-demo="profiles-note" className="w-full rounded-3xl bg-[var(--plum-100)] p-6 text-base">
              <p className="font-bold">Profiles stay in this browser</p>
              <p className="mt-2">
                Moye has no accounts and no passwords. Anyone using this device can open these profiles, and they do
                not move to another device.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-8">
              <button type="button" onClick={() => send({ type: "new-here" })} className={textLink}>
                New here
              </button>
              <Link href="/grownups" className={textLink}>
                Grown ups report
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default function StartPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--paper)]" />}>
      <StartJourney />
    </Suspense>
  );
}
