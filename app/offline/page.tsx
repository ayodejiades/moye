"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import {
  askWorker,
  formatMegabytes,
  readinessOf,
  supportsWorker,
  type WorkerStatus,
} from "@/lib/offline-status";

type Load = "checking" | "done" | "working";

export default function OfflinePage() {
  const [status, setStatus] = useState<WorkerStatus | null>(null);
  const [load, setLoad] = useState<Load>("checking");
  const [message, setMessage] = useState("");
  // Read after hydration, so the saved page and the live page agree on first paint.
  const search = useSyncExternalStore(() => () => {}, () => window.location.search, () => "");
  const supported = useSyncExternalStore(() => () => {}, supportsWorker, () => true);
  const missing = new URLSearchParams(search).get("missing");

  useEffect(() => {
    let live = true;
    void askWorker({ type: "status" }).then((next) => {
      if (!live) return;
      setStatus(next);
      setLoad("done");
    });
    return () => {
      live = false;
    };
  }, []);

  const check = async () => {
    setLoad("checking");
    setStatus(await askWorker({ type: "status" }));
    setLoad("done");
  };

  const fill = async (pack: "core" | "voice") => {
    setLoad("working");
    setMessage("");
    const next = await askWorker({ type: "fill", pack });
    if (next) {
      setStatus(next);
      setMessage(
        next.failed
          ? `${next.failed} files could not be saved. Check the connection and try again. What did save is kept.`
          : "Saved.",
      );
    } else {
      setMessage("No answer from the saved copy of Moye. Reload this page and try again.");
    }
    setLoad("done");
  };

  const readiness = readinessOf(status, supported);
  const core = status?.packs.core;
  const voice = status?.packs.voice;
  const scenery = status?.packs.scenery;
  const busy = load !== "done";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader home="/" />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        {missing && (
          <section role="status" className="rounded-2xl border border-[var(--plum-700)] bg-white p-4 text-base">
            <p className="font-semibold">That page is not saved on this device.</p>
            <p className="mt-1">You are offline, so Moye could not fetch it. Lessons that are saved still work.</p>
            <Link href="/learn" className="btn-3d btn-3d-plum mt-3 inline-flex text-base">Go to practice</Link>
          </section>
        )}

        <h1 className="text-3xl font-bold">Saved on this device</h1>
        <p className="text-lg">
          This page counts what Moye has actually stored, so a lesson can open with no connection. It does not guess from
          whether you are online.
        </p>

        <div role="status" aria-live="polite" className="text-lg font-semibold">
          {load === "checking" && "Checking what is saved…"}
          {load === "working" && "Saving. Keep this page open…"}
          {load === "done" && readiness.kind === "unsupported" && "This browser cannot keep Moye for offline use."}
          {load === "done" && readiness.kind === "not-installed" &&
            "Offline saving has not started on this device. Open Moye once with a connection and wait a minute, then check again."}
          {load === "done" && readiness.kind === "core-missing" &&
            `Some lesson files are missing: ${readiness.saved} of ${readiness.files} saved. Repair them while you have a connection.`}
          {load === "done" && readiness.kind === "ready" && "Ready. Lessons open with no connection."}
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
                  {voice.saved} of {voice.files} saved. {voice.ready ? "Complete." : "Without them the device voice reads each line."}
                </dd>
              </div>
            )}
            {scenery && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <dt className="font-bold">Dinosaur and space scenery ({formatMegabytes(scenery.bytes)})</dt>
                <dd>{scenery.saved} of {scenery.files} saved. Pictures for the front page only. They save as you see them.</dd>
              </div>
            )}
          </dl>
        )}

        {message && <p role="status" className="text-base font-semibold">{message}</p>}

        <div className="flex flex-wrap gap-3">
          <button type="button" disabled={busy} onClick={() => void check()} className="btn-3d btn-3d-card text-base">
            Check again
          </button>
          {core && !core.ready && (
            <button type="button" disabled={busy} onClick={() => void fill("core")} className="btn-3d btn-3d-plum text-base">
              Repair saved lessons
            </button>
          )}
          {voice && !voice.ready && core?.ready && (
            <button type="button" disabled={busy} onClick={() => void fill("voice")} className="btn-3d btn-3d-card text-base">
              Save recorded voices ({formatMegabytes(voice.bytes)})
            </button>
          )}
          <Link href="/learn" className="btn-3d btn-3d-card text-base">Go to practice</Link>
        </div>
      </main>
    </div>
  );
}
