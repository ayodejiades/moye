"use client";

import Image from "next/image";
import { Suspense, useCallback, useEffect, useReducer, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AdultAccess, type Intent } from "@/components/adult-access";
import { ComfortButton } from "@/components/comfort-button";
import { PlacementQuiz, PlacementSummary } from "@/components/placement-quiz";
import { MoyoScene } from "@/components/moyo-scene";
import { LandFoot } from "@/components/land-foot";
import { FrameworkFlag } from "@/components/ui/framework-flag";
import { MoyoStill } from "@/components/landing/moyo-still";
import { useAccessibility } from "@/lib/accessibility-context";
import { googleIsOn, liveGoogle } from "@/lib/adult-google";
import { CONTENT_LENSES } from "@/lib/content.generated";
import { planRestore, restorePatch } from "@/lib/learner-restore";
import { exportProfileCopy, getMoyeState, getStorageStatus, persistMoyeState, useMoyeStore } from "@/lib/moye-store";
import { type PlacementResult } from "@/lib/placement";
import { firstStart, nextStart, type Draft, type Start } from "@/lib/start-flow";
import { DESK_CLOSED, nextDesk } from "@/lib/profile-desk";
import { STORY_POSE, STORY_THING } from "@/lib/story-art";
import { worldOf } from "@/lib/theme-world";

const THEMES = [
  { id: "meadow", name: "Meadow", place: "meadow" },
  { id: "dinosaurs", name: "Dinosaurs", place: "ridge" },
  { id: "space", name: "Space", place: "sky" },
] as const;

const FLAGS: Record<string, string> = { "ng-ube": "ng", "england-nc": "uk", "common-core": "us" };

/** What Moyo says while she sits on the card. She uses the name as it is typed. */
function hello(start: Start): string | null {
  if (start.at === "profiles") return "Good to see you.";
  if (start.at === "leaving") return "Here we go!";
  const name = start.draft.name.trim();
  if (start.at === "name") return name ? `Hello, ${name}!` : "Hello! What should I call you?";
  return start.at === "theme" ? (name ? `Where shall we go, ${name}?` : "Where shall we go?") : null;
}

/** Looked up when pressed, so the account library loads only for a grown up who asked for it. */
const beginGoogle = async (intent: Intent) => {
  const google = liveGoogle();
  if (!google) throw Error("off");
  await google.begin(intent);
};

const textLink = "inline-flex min-h-14 items-center text-base font-semibold text-[var(--plum-700)] hover:underline";

function StartJourney({ entry }: { entry?: "signin"|"signup" }) {
  const router = useRouter();
  const query = useSearchParams();
  const mode = entry ?? query.get("mode");
  const {reducedMotion} = useAccessibility();
  const { state, signInProfile, removeProfile, createProfile, mounted } = useMoyeStore();
  const storageStatus = getStorageStatus();
  /** Copies, restore and removal are grown up jobs, so a child choosing a profile does not meet them. */
  const [desk, tell] = useReducer(nextDesk, DESK_CLOSED);
  const { notice } = desk;
  const caring = desk.at !== "closed";
  const removing = desk.at === "removing" ? desk.id : null;
  const plan = desk.at === "restoring" ? desk.plan : null;
  const keepRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (removing) keepRef.current?.focus();
  }, [removing]);

  const saveCopy = (id: string, name: string) => {
    const text = exportProfileCopy(getMoyeState(), id);
    if (!text) return;
    const link = document.createElement("a");
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    link.href = url;
    link.download = `moye-${name.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "learner"}.json`;
    link.click();
    URL.revokeObjectURL(url);
    tell({ type: "say", notice: `A copy of ${name} was saved to your downloads.` });
  };
  const pickRef = useRef<HTMLInputElement>(null);
  const planRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (plan) planRef.current?.focus();
  }, [plan]);

  const chooseFile = async (file: File | undefined) => {
    tell({ type: "reading" });
    if (!file) return;
    if (file.size > 2_000_000) {
      tell({ type: "unreadable", reason: "That file is too large to be a Moye copy." });
      return;
    }
    const result = planRestore(getMoyeState(), await file.text());
    tell(result.ok ? { type: "read", plan: result } : { type: "unreadable", reason: result.reason });
    if (pickRef.current) pickRef.current.value = "";
  };
  const applyRestore = (mode: "add" | "keep-both" | "replace") => {
    if (!plan) return;
    const name = plan.learner.name;
    const done = persistMoyeState(restorePatch(getMoyeState(), plan, mode)).ok;
    tell({ type: "settle", notice: done ? `${name} was restored on this device.` : `${name} could not be restored because this device cannot save changes right now.` });
  };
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
  const begin = (draft: Draft, placement?: PlacementResult) => {
    if (!mounted) return;
    const name = draft.name.trim() || `Learner ${state.profiles.length+1}`;
    if (!createProfile({ ...draft, name, role: "learner", placement })) {
      tell({ type: "say", notice: "Not saved. This device is full. Free some space, then try again." });
      return;
    }
    send({ type: "saved" });
    router.push(`/lesson?level=${placement?.startingLevelId ?? "s1"}`);
  };

  const scored = useCallback((placement: PlacementResult) => send({ type: "scored", placement }), []);

  if (!mounted) return <p role="status">Opening your profiles…</p>;
  const world = start.at === "quiz" || start.at === "result" || start.at === "leaving" ? worldOf(start.draft.theme) : "meadow";
  const says = hello(start);
  return (
    <div data-land={world} className="start-page flex min-h-screen flex-col items-center text-[var(--plum-900)]">
      <header className="flex h-16 w-full max-w-5xl px-4 items-center justify-between">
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
      </header>

      <main ref={boxRef} className={`relative z-10 w-full flex-1 px-4 ${start.at === "theme" ? "max-w-4xl" : "max-w-2xl"}`}>
        {says && (
          <div className="flex items-end justify-center gap-3">
            <MoyoStill pose={start.at === "theme" || start.at === "leaving" ? "cheer" : "wave"} eager className="-mb-1 h-36 w-[108px] shrink-0 sm:h-44 sm:w-[132px]" />
            <p data-demo="moyo-says" className="mb-12 min-w-0 max-w-64 break-words rounded-2xl bg-white px-4 py-3 text-lg font-semibold sm:text-xl">{says}</p>
          </div>
        )}
        <div className={`start-card w-full flex-col items-center gap-4 rounded-3xl p-4 sm:p-8 ${start.at === "leaving" ? "hidden" : "flex"}`}>
        {start.at === "name" && (
          <>
            <h1 tabIndex={-1} className="text-center text-3xl font-bold">Create a profile</h1>
            <label className="w-full text-xl font-semibold" htmlFor="child-name">Nickname (optional)</label>
            <input id="child-name" data-demo="name" aria-describedby="save-note" autoComplete="off" maxLength={30}
              className="min-h-14 w-full rounded-2xl border border-[var(--plum-700)] bg-white px-4 text-xl"
              value={start.draft.name} onChange={e=>send({type:"typed",name:e.target.value})} />
            <p id="save-note" className="text-base">Saved in this browser. Anyone here can open it.</p>
            <div data-demo="country" className="w-full">
              <h2 className="mb-3 text-center text-2xl font-bold">Choose a course</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {CONTENT_LENSES.map((lens) => (
                  <button
                    key={lens.id}
                    type="button"
                    data-demo={`lens-${lens.id}`}
                    onClick={() => send({ type: "place", curriculum: lens.id })}
                    className="btn-3d btn-3d-card h-auto min-w-0 justify-start gap-4 text-left text-lg sm:flex-col sm:justify-start sm:gap-3 sm:p-4 sm:text-center"
                  >
                    <FrameworkFlag flag={FLAGS[lens.id] ?? ""} width={54} />
                    <span className="min-w-0 flex-1 break-words sm:flex-none">
                      <span className="block">{lens.region}</span>
                      <span className="block text-base font-normal text-[var(--fg-muted)]">{lens.name}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-8">
              <button type="button" onClick={()=>send({type:"have-profile"})} className={textLink}>Use a saved profile</button>
              <Link href="/first-steps" className={textLink}>Try a picture activity</Link>
            </div>
          </>
        )}

        {start.at === "theme" && (
          <>
            <h1 tabIndex={-1} className="text-center text-3xl font-bold outline-none">
              Choose a story
            </h1>
            <p className="text-xl">The skill stays the same.</p>
            <div className="grid w-full gap-3 sm:grid-cols-3">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  data-demo={`theme-${theme.id}`}
                  onClick={() => send({ type: "theme", theme: theme.id })}
                  className="theme-choice btn-3d btn-3d-card h-auto gap-4 overflow-hidden p-2 text-xl sm:flex-col sm:gap-3 sm:pb-4 sm:text-2xl"
                >
                  <div className="w-36 max-w-[50%] shrink-0 sm:w-full sm:max-w-none">
                    <MoyoScene place={theme.place} quiet={reducedMotion}>
                      <MoyoStill pose={STORY_POSE[theme.id]} className="h-full w-auto" />
                    </MoyoScene>
                  </div>
                  <span>{theme.name}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* Six questions to find a real starting point, skippable (features.md A2) */}
        {start.at === "quiz" && (
          <PlacementQuiz lens={start.draft.curriculum} themeId={start.draft.theme} onSkip={() => begin(start.draft)} onFinish={scored} />
        )}

        {start.at !== "profiles" && notice && <p role="alert" className="text-center text-base font-semibold">{notice}</p>}
        {start.at === "result" && (
          <PlacementSummary themeId={start.draft.theme} result={start.placement} onContinue={() => begin(start.draft, start.placement)} />
        )}

        {/* There are no accounts and no passwords. Profiles live in this browser, so this is a
            switcher, and it says so rather than asking for credentials it would never check. */}
        {start.at === "profiles" && (
          <>
            <h1 tabIndex={-1} className="text-center text-3xl font-bold outline-none">
              {state.profiles.length > 0 ? "Choose your profile" : "No profiles here yet"}
            </h1>
            {state.profiles.length > 0 ? (
              <div className="flex w-full flex-col gap-3">
                {state.profiles.map((profile, i) => {
                  const shared = state.profiles.filter((p) => p.name === profile.name).length > 1;
                  const label = shared ? `${profile.name}, profile ${i + 1}` : profile.name;
                  return (
                    <div key={profile.id} className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (signInProfile(profile.id)) router.push("/learn");
                        }}
                        className="btn-3d btn-3d-card min-h-16 justify-start gap-3 text-lg"
                      >
                        <span aria-hidden="true" className="shrink-0">
                          <Image src={`/counters/${STORY_THING[profile.theme] ?? "star"}.webp`} alt="" width={44} height={44} unoptimized className="h-11 w-11 object-contain" />
                        </span>
                        <span className="min-w-0 flex-1 break-words text-left">{profile.name}
                          {shared && <span className="block text-base font-normal">Profile {i + 1}</span>}
                        </span>
                      </button>
                      {removing === profile.id ? (
                        <div role="alertdialog" aria-label={`Remove ${label}`} className="rounded-2xl border border-[var(--plum-700)] bg-white p-4 text-base">
                          <p className="font-semibold">Remove {label} from this device?</p>
                          <p className="mt-1">This deletes their honey, progress and outfits, and cannot be undone. Save a copy first if you might want them back.</p>
                          <div className="mt-3 flex flex-wrap gap-3">
                            <button ref={keepRef} type="button" onClick={() => tell({ type: "settle" })} className="btn-3d btn-3d-plum text-base">Keep {label}</button>
                            <button type="button" onClick={() => { const ok = removeProfile(profile.id); tell({ type: "settle", notice: ok ? `${label} was removed from this device.` : `${label} could not be removed because this device cannot save changes right now.` }); }} className="btn-3d btn-3d-card text-base">Remove</button>
                          </div>
                        </div>
                      ) : caring && (
                        <div className="flex flex-wrap gap-x-6">
                          <button type="button" onClick={() => saveCopy(profile.id, profile.name)} className={textLink}>Save a copy of {label}</button>
                          <button type="button" onClick={() => tell({ type: "ask-remove", id: profile.id })} className={textLink}>Remove {label}</button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <button type="button" onClick={() => send({ type: "new-here" })} className="btn-3d btn-3d-plum w-full max-w-xs text-lg">
                Create a profile
              </button>
            )}

            <p role="status" className="-my-4 min-h-6 text-center text-base">{notice}</p>
            <button type="button" aria-expanded={caring} onClick={() => tell({ type: "toggle" })} className={textLink}>
              {caring ? "Done" : "Look after profiles, for grown ups"}
            </button>
            <div className={`w-full flex-col items-center gap-2 ${caring ? "flex" : "hidden"}`}>
              <input ref={pickRef} id="restore-file" aria-label="Choose a saved Moye copy" tabIndex={-1} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => void chooseFile(e.target.files?.[0])} />
              <button type="button" onClick={() => pickRef.current?.click()} className={textLink}>Restore a saved copy</button>
              {desk.at === "bad-copy" && <p role="alert" className="w-full rounded-2xl border border-[var(--plum-700)] bg-white p-4 text-base font-semibold">{desk.reason} Nothing was changed.</p>}
              {plan && (
                <div role="alertdialog" aria-label="Restore a learner" className="w-full rounded-2xl border border-[var(--plum-700)] bg-white p-4 text-base">
                  <p className="font-semibold">Restore {plan.summary.name} from a copy saved {new Date(plan.savedAt).toLocaleDateString()}?</p>
                  <p className="mt-2">{plan.summary.honey} honey, {plan.summary.levelsDone} levels finished, {plan.summary.answers} saved answers.</p>
                  {plan.conflict ? (
                    <>
                      <p className="mt-2">This device already has a learner with this copy&apos;s id, named {plan.conflict.name}. Replacing overwrites only that learner.</p>
                      <div className="mt-3 flex flex-wrap gap-3">
                        <button ref={planRef} type="button" onClick={() => applyRestore("keep-both")} className="btn-3d btn-3d-plum text-base">Keep both</button>
                        <button type="button" onClick={() => applyRestore("replace")} className="btn-3d btn-3d-card text-base">Replace {plan.conflict.name}</button>
                        <button type="button" onClick={() => tell({ type: "settle" })} className="btn-3d btn-3d-card text-base">Cancel</button>
                      </div>
                    </>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-3">
                      <button ref={planRef} type="button" onClick={() => applyRestore("add")} className="btn-3d btn-3d-plum text-base">Restore {plan.summary.name}</button>
                      <button type="button" onClick={() => tell({ type: "settle" })} className="btn-3d btn-3d-card text-base">Cancel</button>
                    </div>
                  )}
                </div>
              )}
            </div>
            {(storageStatus === "unavailable" || storageStatus === "damaged") && (
              <p role="alert" className="w-full rounded-2xl border border-[var(--plum-700)] bg-white p-4 text-base font-semibold">
                This device is not keeping profiles right now. Leave private browsing or free some space.
              </p>
            )}
            <div data-demo="profiles-note" className="w-full rounded-3xl bg-[var(--plum-100)] p-4 text-base">
              <p className="font-bold">Profiles stay in this browser</p>
              <p className="mt-2">
                No account or password. Anyone using this device can open them.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-8">
              {state.profiles.length > 0 && (
                <button type="button" onClick={() => send({ type: "new-here" })} className={textLink}>
                  Create a profile
                </button>
              )}
              <Link href="/grownups" className={textLink}>
                Grown ups report
              </Link>
            </div>
          </>
        )}
        {(start.at==="profiles" || start.at==="name") &&
          <AdultAccess key={start.at} initial={start.at==="profiles"?"signin":"signup"} begin={googleIsOn ? beginGoogle : undefined} />}
        </div>
      </main>
      <LandFoot time="morning" world={world} className="-mt-24 sm:-mt-40" />
    </div>
  );
}

export function Entry({entry}: {entry?: "signin"|"signup"}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--paper)]" />}>
      <StartJourney entry={entry} />
    </Suspense>
  );
}
