"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { googleIsOn, liveGoogle } from "@/lib/adult-google";

type State = "off" | "busy" | "verified" | "failed" | "closing" | "closed" | "uncertain";

const WORDS: Record<State, string> = {
  off: "Google accounts are off in this version. Everything a child needs works without one.",
  busy: "Checking your account…",
  verified: "Signed in. No learner is linked to this account.",
  failed: "Sign in did not finish. Start again in this same tab.",
  closing: "Signing out…",
  closed: "Signed out on this device. Learners saved here are still here.",
  uncertain: "This tab is signed out, but the account service did not confirm it. Try again when you are online.",
};

/** Where Google sends a grown up back to. It never touches a learner's saved work. */
export default function AccountReturnPage() {
  const [state, setState] = useState<State>(googleIsOn ? "busy" : "off");

  useEffect(() => {
    let here = true;
    liveGoogle()?.finish().then(
      () => here && setState("verified"),
      () => here && setState("failed"),
    );
    // Back can restore this page from memory after signing out. Load it again so nothing old is shown.
    const restored = (e: PageTransitionEvent) => {
      if (e.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", restored);
    return () => {
      here = false;
      window.removeEventListener("pageshow", restored);
    };
  }, []);

  async function close() {
    setState("closing");
    try {
      await liveGoogle()?.end();
      setState("closed");
    } catch {
      setState("uncertain");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader home="/" />
      <main className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-8">
        <h1 className="text-3xl font-bold">For grown ups</h1>
        <p role="status" className="text-lg">
          {WORDS[state]}
        </p>
        {(state === "verified" || state === "uncertain") && (
          <button type="button" onClick={close} className="btn-3d btn-3d-card text-base">
            Sign out
          </button>
        )}
        {state === "failed" && (
          <Link href="/signin" className="btn-3d btn-3d-card text-base">
            Try again
          </Link>
        )}
        <Link href="/start?mode=profiles" className="btn-3d btn-3d-plum text-base">
          Continue on this device
        </Link>
      </main>
    </div>
  );
}
