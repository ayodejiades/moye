// app/not-found.tsx - a dead link should still look like the product (features.md D3).
import Link from "next/link";
import { LandFoot } from "@/components/land-foot";
import { MoyoStill } from "@/components/landing/moyo-still";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--plum-900)]">
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-8 text-center">
      <MoyoStill pose="lost" eager className="h-40 w-40" />

      <h1 className="max-w-md text-3xl font-bold">This page is not here</h1>

      <Link href="/learn" data-demo="notfound-learn" className="btn-3d btn-3d-plum text-base">
        See the learning path
      </Link>
      <Link href="/" data-demo="notfound-home" className="inline-flex min-h-11 items-center text-base font-semibold text-[var(--plum-700)] hover:underline">
        Back to the start
      </Link>
    </main>
    <LandFoot time="noon" />
    </div>
  );
}
