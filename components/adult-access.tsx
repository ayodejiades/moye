"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export type Intent = "signin"|"signup";
type Begin = (intent: Intent) => Promise<void>;

/** The default bundle makes no identity request. Only the separate adult build
 * may inject a provider after its privacy copy, branding and callback are ready. */
export function AdultAccess({begin,initial}: {begin?:Begin;initial:Intent}) {
  const [intent,setIntent]=useState(initial);
  const [status,setStatus]=useState<"ready"|"opening"|"failed"|"offline">("ready");
  const lock=useRef(false);
  // Pressing Back from Google can restore this page exactly as it was left, mid opening.
  useEffect(()=>{
    const restored=(e:PageTransitionEvent)=>{if (e.persisted) {lock.current=false;setStatus("ready");}};
    window.addEventListener("pageshow",restored);
    return ()=>window.removeEventListener("pageshow",restored);
  },[]);
  const joining=intent==="signup";
  const title=joining?"Sign up with Google":"Sign in with Google";
  const start=async()=>{
    if (!begin || lock.current) return;
    if (!navigator.onLine) {setStatus("offline");return;}
    lock.current=true;
    setStatus("opening");
    try { await begin(intent); }
    catch {lock.current=false;setStatus("failed");}
  };
  return (
    <details className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-1">
      <summary className="min-h-14 cursor-pointer py-3 text-xl font-semibold">Google account, for grown ups</summary>
      <div className="grid gap-3">
        <h2 className="text-2xl font-bold">{joining?"Create an adult account":"Open an adult account"}</h2>
        <p className="text-base">{begin?"Google may create an adult account on your first visit. No learner is linked automatically.":
          "Preview only. Google accounts are off in this version. Choose a local profile to learn."}</p>
        <button type="button" disabled={!begin || status==="opening"} onClick={start}
          className="flex min-h-14 w-full items-center justify-center rounded-md border border-[var(--fg-muted)] bg-white px-3 py-2 text-base font-semibold text-[var(--plum-900)]">
          {title}
        </button>
        <button type="button" className="min-h-14 text-base font-semibold text-[var(--plum-700)]"
          disabled={status==="opening"} onClick={()=>{setIntent(joining?"signin":"signup");setStatus("ready");}}>
          {joining?"I already have an account":"Create an adult account"}
        </button>
        <p role="status" className="text-base">
          {status==="opening"?"Opening Google…":status==="offline"?"You are offline. You can learn on this device.":status==="failed"?"Google did not open. Try again or choose a local profile.":""}
        </p>
        <Link href="/privacy" className="min-h-14 text-base underline">How Moye uses your information</Link>
      </div>
    </details>
  );
}
