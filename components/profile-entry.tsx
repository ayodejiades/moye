"use client";

import { Suspense, useCallback, useEffect, useReducer, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AdultAccess, type Intent } from "@/components/adult-access";
import { ComfortButton } from "@/components/comfort-button";
import { PlacementQuiz, PlacementSummary } from "@/components/placement-quiz";
import { MoyoScene } from "@/components/moyo-scene";
import { MoyoStill } from "@/components/landing/moyo-still";
import { useAccessibility } from "@/lib/accessibility-context";
import { googleIsOn, liveGoogle } from "@/lib/adult-google";
import { CONTENT_LENSES } from "@/lib/content.generated";
import { planRestore, restorePatch, type RestorePlan } from "@/lib/learner-restore";
import { exportProfileCopy, getMoyeState, getStorageStatus, persistMoyeState, useMoyeStore } from "@/lib/moye-store";
import { type PlacementResult } from "@/lib/placement";
import { firstStart, nextStart, type Draft } from "@/lib/start-flow";
import {
  AdaAvatar,
  ChidiAvatar,
  DinosaurIcon,
  FootballIcon,
  RocketIcon,
} from "@/components/ui/svg-icons";

const THEMES = [
  { id: "dinosaurs", name: "Dinosaurs", Icon: DinosaurIcon, place: "ridge" },
  { id: "football", name: "Football", Icon: FootballIcon, place: "pitch" },
  { id: "space", name: "Space", Icon: RocketIcon, place: "sky" },
] as const;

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
  const [caring, setCaring] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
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
    setNotice(`A copy of ${name} was saved to your downloads.`);
  };
  const [plan, setPlan] = useState<RestorePlan | null>(null);
  const [restoreError, setRestoreError] = useState("");
  const pickRef = useRef<HTMLInputElement>(null);
  const planRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (plan) planRef.current?.focus();
  }, [plan]);

  const chooseFile = async (file: File | undefined) => {
    setNotice("");
    setPlan(null);
    if (!file) return;
    if (file.size > 2_000_000) {
      setRestoreError("That file is too large to be a Moye copy.");
      return;
    }
    const result = planRestore(getMoyeState(), await file.text());
    if (result.ok) {
      setRestoreError("");
      setPlan(result);
    } else {
      setRestoreError(result.reason);
    }
    if (pickRef.current) pickRef.current.value = "";
  };
  const applyRestore = (mode: "add" | "keep-both" | "replace") => {
    if (!plan) return;
    const name = plan.learner.name;
    const done = persistMoyeState(restorePatch(getMoyeState(), plan, mode)).ok;
    setPlan(null);
    setNotice(done ? `${name} was restored on this device.` : `${name} could not be restored because this device cannot save changes right now.`);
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
  const saving = useRef(false);
  const begin = (draft: Draft, placement?: PlacementResult) => {
    if (!mounted || saving.current) return;
    saving.current = true;
    const name = draft.name.trim() || `Learner ${state.profiles.length+1}`;
    if (!createProfile({ ...draft, name, role: "learner", placement })) {
      saving.current = false;
      setNotice("This device is full, so the profile was not saved. Free some space, then try again.");
      return;
    }
    router.push(`/lesson?level=${placement?.startingLevelId ?? "s1"}`);
  };

  const scored = useCallback((placement: PlacementResult) => send({ type: "scored", placement }), []);

  if (!mounted) return <p role="status">Opening your profiles…</p>;
  return (
    <div className="flex min-h-screen flex-col items-center bg-[var(--paper)] px-4 pb-8 text-[var(--plum-900)]">
      <header className="flex h-16 w-full max-w-lg items-center justify-between">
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

      <main ref={boxRef} className="flex w-full max-w-lg flex-col items-center gap-4">
        {start.at === "name" && (
          <>
            <div className="w-40">
              <MoyoScene place="meadow" quiet={reducedMotion}><MoyoStill pose="smile" eager className="h-full w-auto"/></MoyoScene>
            </div>
            <h1 tabIndex={-1} className="text-center text-3xl font-bold">Create a profile</h1>
            <button type="button" onClick={()=>send({type:"have-profile"})} className={textLink}>Use a saved profile</button>
            <label className="w-full text-xl font-semibold" htmlFor="child-name">Nickname (optional)</label>
            <input id="child-name" data-demo="name" aria-describedby="save-note" autoComplete="off" maxLength={30}
              className="min-h-14 w-full rounded-2xl border border-[var(--plum-700)] bg-white px-4 text-xl"
              value={start.draft.name} onChange={e=>send({type:"typed",name:e.target.value})} />
            <p id="save-note" className="text-base">Saved in this browser. Anyone here can open it. You can leave the name blank.</p>
            <div data-demo="country" className="w-full">
              <h2 className="mb-3 text-center text-2xl font-bold">Choose a course to continue</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {CONTENT_LENSES.map((lens) => (
                  <button
                    key={lens.id}
                    type="button"
                    data-demo={`lens-${lens.id}`}
                    onClick={() => send({ type: "place", curriculum: lens.id })}
                    className={`btn-3d btn-3d-card flex-col text-base`}

                  >
                    <span>{lens.region}</span>
                    <span className="text-base font-normal text-[var(--fg-muted)]">{lens.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <Link href="/first-steps" className={textLink}>Try a picture activity</Link>
          </>
        )}

        {start.at === "theme" && (
          <>
            <h1 tabIndex={-1} className="text-center text-3xl font-bold outline-none">
              Choose a story
            </h1>
            <p className="text-xl">Pick a place to practise. The skill stays the same.</p>
            <div className="grid w-full gap-3 sm:grid-cols-3">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  data-demo={`theme-${theme.id}`}
                  onClick={() => send({ type: "theme", theme: theme.id })}
                  className="theme-choice btn-3d btn-3d-card h-auto min-h-24 justify-start gap-4 text-xl sm:flex-col sm:justify-center"
                >
                  <div className="w-24 max-w-full shrink-0">
                    <MoyoScene place={theme.place} quiet={reducedMotion}>
                      <MoyoStill pose="smile" className="h-full w-auto" />
                    </MoyoScene>
                  </div>
                  <theme.Icon size={24} />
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
          <PlacementSummary result={start.placement} onContinue={() => begin(start.draft, start.placement)} />
        )}

        {/* There are no accounts and no passwords. Profiles live in this browser, so this is a
            switcher, and it says so rather than asking for credentials it would never check. */}
        {start.at === "profiles" && (
          <>
            <div className="w-40">
              <MoyoScene place="porch" quiet={reducedMotion}><MoyoStill pose="smile" eager className="h-full w-auto"/></MoyoScene>
            </div>
            <h1 tabIndex={-1} className="text-center text-3xl font-bold outline-none">
              Choose your profile
            </h1>
            <p className="text-xl">On this device</p>
            {state.profiles.length > 0 ? (
              <div className="flex w-full flex-col gap-3">
                {state.profiles.map((profile, i) => {
                  const Avatar = i % 2 === 0 ? AdaAvatar : ChidiAvatar;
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
                          <Avatar size={40} />
                        </span>
                        <span className="min-w-0 flex-1 break-words text-left">{profile.name}
                          {shared && <span className="block text-base font-normal">Profile {i + 1}</span>}
                        </span>
                      </button>
                      {removing === profile.id ? (
                        <div role="alertdialog" aria-label={`Remove ${label}`} className="rounded-2xl border border-[var(--plum-700)] bg-white p-4 text-base">
                          <p className="font-semibold">Remove {label} from this device?</p>
                          <p className="mt-1">Their honey, progress and outfits are deleted here. Other profiles are not touched. This cannot be undone. Save a copy first if you might want it back.</p>
                          <div className="mt-3 flex flex-wrap gap-3">
                            <button ref={keepRef} type="button" onClick={() => setRemoving(null)} className="btn-3d btn-3d-plum text-base">Keep {label}</button>
                            <button type="button" onClick={() => { const ok = removeProfile(profile.id); setRemoving(null); setNotice(ok ? `${label} was removed from this device.` : `${label} could not be removed because this device cannot save changes right now.`); }} className="btn-3d btn-3d-card text-base">Remove</button>
                          </div>
                        </div>
                      ) : caring && (
                        <div className="flex flex-wrap gap-x-6">
                          <button type="button" onClick={() => saveCopy(profile.id, profile.name)} className={textLink}>Save a copy of {label}</button>
                          <button type="button" onClick={() => setRemoving(profile.id)} className={textLink}>Remove {label}</button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-lg">No profiles are saved on this device yet.</p>
            )}

            <p role="status" className="-my-2 min-h-6 text-center text-base">{notice}</p>
            <button type="button" aria-expanded={caring} onClick={() => { setCaring(!caring); setRemoving(null); setPlan(null); setRestoreError(""); }} className={textLink}>
              {caring ? "Done looking after profiles" : "Look after profiles, for grown ups"}
            </button>
            <div className={`w-full flex-col items-center gap-2 ${caring ? "flex" : "hidden"}`}>
              <input ref={pickRef} id="restore-file" aria-label="Choose a saved Moye copy" tabIndex={-1} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => void chooseFile(e.target.files?.[0])} />
              <button type="button" onClick={() => pickRef.current?.click()} className={textLink}>Restore a saved copy</button>
              {restoreError && <p role="alert" className="w-full rounded-2xl border border-[var(--plum-700)] bg-white p-4 text-base font-semibold">{restoreError} Nothing was changed.</p>}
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
                        <button type="button" onClick={() => setPlan(null)} className="btn-3d btn-3d-card text-base">Cancel</button>
                      </div>
                    </>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-3">
                      <button ref={planRef} type="button" onClick={() => applyRestore("add")} className="btn-3d btn-3d-plum text-base">Restore {plan.summary.name}</button>
                      <button type="button" onClick={() => setPlan(null)} className="btn-3d btn-3d-card text-base">Cancel</button>
                    </div>
                  )}
                </div>
              )}
            </div>
            {(storageStatus === "unavailable" || storageStatus === "damaged") && (
              <p role="alert" className="w-full rounded-2xl border border-[var(--plum-700)] bg-white p-4 text-base font-semibold">
                This device is not keeping profiles right now. Storage is blocked or its saved data cannot be read. Leave private browsing or free some space. Nothing changes here until then.
              </p>
            )}
            <div data-demo="profiles-note" className="w-full rounded-3xl bg-[var(--plum-100)] p-4 text-base">
              <p className="font-bold">Profiles stay in this browser</p>
              <p className="mt-2">
                Moye needs no account or password to learn. Anyone using this device can open these profiles, and they do
                not move to another device.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-8">
              <button type="button" onClick={() => send({ type: "new-here" })} className={textLink}>
                Create a profile
              </button>
              <Link href="/grownups" className={textLink}>
                Grown ups report
              </Link>
            </div>
          </>
        )}
        {(start.at==="profiles" || start.at==="name") &&
          <AdultAccess key={start.at} initial={start.at==="profiles"?"signin":"signup"} begin={googleIsOn ? beginGoogle : undefined} />}
      </main>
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
