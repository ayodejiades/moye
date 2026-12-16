// app/loading.tsx - route-level loading state, so navigation never flashes a blank page
// (features.md D3). No spinner: it is motion a child has to wait through.
import { MoyinStill } from "@/components/landing/moyin-still";

export default function Loading() {
  return (
    <main
      role="status"
      aria-live="polite"
      className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[var(--paper)] text-[var(--plum-900)] px-6 py-12 text-center"
    >
      <MoyinStill pose="smile" eager className="h-32 w-24" />
      <p className="text-base font-bold">Loading</p>
    </main>
  );
}
