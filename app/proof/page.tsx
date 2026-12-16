import { AppHeader } from "@/components/app-header";
import { ClimbToy } from "@/components/landing/climb-toy";
import { ChecksSection } from "@/components/proof/checks-section";
import { HoneySection } from "@/components/proof/honey-section";
import { MasterySection } from "@/components/proof/mastery-section";
import { SparkSection } from "@/components/proof/spark-section";

export default function HowMoyeDecidesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader home="/" />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-12 px-4 sm:px-6 py-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl sm:text-4xl font-bold">How Moye decides</h1>
          <p className="text-lg text-[var(--fg-muted)]">Code decides, models suggest.</p>
        </div>
        <ClimbToy />
        <MasterySection />
        <HoneySection />
        <SparkSection />
        <ChecksSection />
      </main>
    </div>
  );
}
