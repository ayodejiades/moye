"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { LandFoot } from "@/components/land-foot";
import { MoyoStill } from "@/components/landing/moyo-still";
import { AppHeader } from "@/components/app-header";
import {
  askWorker,
  formatMegabytes,
  readinessOf,
  supportsWorker,
  type WorkerStatus,
} from "@/lib/offline-status";

/** What the saved copy last said, and what is being done about it. Word of a save only exists once it has ended. */
type Copy = { status: WorkerStatus | null } & ({ at: "checking" } | { at: "saving" } | { at: "known"; message: string });

export default function OfflinePage() {
  const [copy, setCopy] = useState<Copy>({ at: "checking", status: null });
  const { status } = copy;
  // Read after hydration, so the saved page and the live page agree on first paint.
  const search = useSyncExternalStore(() => () => {}, () => window.location.search, () => "");
  const supported = useSyncExternalStore(() => () => {}, supportsWorker, () => true);
  const missing = new URLSearchParams(search).get("missing");

  useEffect(() => {
    let live = true;
    void askWorker({ type: "status" }).then((next) => {
      if (live) setCopy({ at: "known", status: next, message: "" });
    });
    return () => {
      live = false;
    };
  }, []);

  const check = async () => {
    setCopy({ at: "checking", status });
    setCopy({ at: "known", status: await askWorker({ type: "status" }), message: "" });
  };

  const fill = async (pack: "core" | "voice") => {
    setCopy({ at: "saving", status });
    const next = await askWorker({ type: "fill", pack });
    setCopy({
      at: "known",
      status: next ?? status,
      message: !next
        ? "No answer from the saved copy of Moye. Reload this page and try again."
        : next.failed
          ? `${next.failed} files could not be saved. Check the connection and try again. What did save is kept.`
          : "Saved.",
    });
  };

  const readiness = readinessOf(status, supported);
  const core = status?.packs.core;
  const voice = status?.packs.voice;
  const scenery = status?.packs.scenery;
  const known = copy.at === "known";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader home="/" />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6">
        {missing && (
          <section role="status" className="rounded-2xl border border-[var(--plum-700)] bg-white p-4 text-base">
            <p className="font-semibold">That page is not saved on this device.</p>
            <p className="mt-1">Saved lessons still work.</p>
            <Link href="/learn" className="btn-3d btn-3d-plum mt-3 inline-flex text-base">Go to practice</Link>
          </section>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <MoyoStill pose="packed" eager className="h-28 w-28 shrink-0" />
          <h1 className="min-w-0 flex-1 basis-56 text-3xl font-bold">Saved on this device</h1>
        </div>
        <p className="text-lg">
          Counted from what is really stored on this device.
        </p>

        <div role="status" aria-live="polite" className="text-lg font-semibold">
          {copy.at === "checking" && "Checking what is saved…"}
          {copy.at === "saving" && "Saving. Keep this page open…"}
          {known && readiness.kind === "unsupported" && "This browser cannot keep Moye for offline use."}
          {known && readiness.kind === "not-installed" &&
            "Nothing is saved yet. Open Moye once with a connection, wait a minute, then check again."}
          {known && readiness.kind === "core-missing" &&
            `Some lesson files are missing: ${readiness.saved} of ${readiness.files} saved. Repair them while you have a connection.`}
          {known && readiness.kind === "ready" && "Ready. Lessons open with no connection."}
        </div>

        {core && (
          <dl className="grid gap-3 text-base">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <dt className="font-bold">App and lessons ({formatMegabytes(core.bytes)})</dt>
              <dd>{core.saved} of {core.files} files saved. {core.ready ? "Complete." : "Incomplete."}</dd>
            </div>
            {voice && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <dt className="font-bold">Recorded voices ({formatMegabytes(voice.bytes)})</dt>
                <dd>
                  {voice.saved} of {voice.files} saved. {voice.ready ? "Complete." : "The device voice reads the rest."}
                </dd>
              </div>
            )}
            {scenery && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <dt className="font-bold">Dinosaur and space scenery ({formatMegabytes(scenery.bytes)})</dt>
                <dd>{scenery.saved} of {scenery.files} saved. They save as you see them.</dd>
              </div>
            )}
          </dl>
        )}

        {known && copy.message && <p role="status" className="text-base font-semibold">{copy.message}</p>}

        <div className="flex flex-wrap gap-3">
          <button type="button" disabled={!known} onClick={() => void check()} className="btn-3d btn-3d-card text-base">
            Check again
          </button>
          {core && !core.ready && (
            <button type="button" disabled={!known} onClick={() => void fill("core")} className="btn-3d btn-3d-plum text-base">
              Repair saved lessons
            </button>
          )}
          {voice && !voice.ready && core?.ready && (
            <button type="button" disabled={!known} onClick={() => void fill("voice")} className="btn-3d btn-3d-card text-base">
              Save recorded voices ({formatMegabytes(voice.bytes)})
            </button>
          )}
          <Link href="/learn" className="btn-3d btn-3d-card text-base">Go to practice</Link>
        </div>
      </main>
      <LandFoot time="sunset" />
    </div>
  );
}
