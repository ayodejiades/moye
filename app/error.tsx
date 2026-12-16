// app/error.tsx - a thrown error must not be a blank screen (features.md D3).
"use client";

import Link from "next/link";
import { MoyinStill } from "@/components/landing/moyin-still";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 bg-[var(--paper)] text-[var(--plum-900)] px-6 py-12 text-center">
      <MoyinStill pose="smile" eager className="h-40 w-32" />

      <div className="max-w-md flex flex-col gap-3">
        <h1 className="text-2xl font-bold">This page did not load</h1>
        {/* The reference is here for a grown up helping, kept out of the way of a child. */}
        {error.digest && <p className="text-base text-[var(--fg-muted)]">Reference: {error.digest}</p>}
      </div>

      <button type="button" onClick={reset} data-demo="error-retry" className="btn-3d btn-3d-plum text-base">
        Try again
      </button>
      <Link href="/" data-demo="error-home" className="inline-flex min-h-11 items-center text-base font-semibold text-[var(--plum-700)] hover:underline">
        Back to the start
      </Link>
    </main>
  );
}
