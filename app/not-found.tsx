// app/not-found.tsx - a dead link should still look like the product (features.md D3).
import Link from "next/link";
import { MoyinStill } from "@/components/landing/moyin-still";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 bg-[var(--paper)] text-[var(--plum-900)] px-6 py-12 text-center">
      <MoyinStill pose="smile" eager className="h-40 w-32" />

      <h1 className="max-w-md text-2xl font-bold">This page is not here</h1>

      <Link href="/learn" data-demo="notfound-learn" className="btn-3d btn-3d-plum text-base">
        See the learning path
      </Link>
      <Link href="/" data-demo="notfound-home" className="inline-flex min-h-11 items-center text-base font-semibold text-[var(--plum-700)] hover:underline">
        Back to the start
      </Link>
    </main>
  );
}
