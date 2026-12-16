import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { HeroMascotInteractive } from "@/components/hero-mascot-interactive";
import { ComfortButton } from "@/components/comfort-button";
import { Reveal } from "@/components/reveal";
import { Playground } from "@/components/landing/playground";
import { NightFooter } from "@/components/landing/night-footer";

/** Stagger index for the hero entrance. Read by .hero-enter in app/globals.css. */
const step = (i: number) => ({ "--i": i }) as CSSProperties;

const FRAMEWORKS = [
  { name: "Nigeria (UBE)", flag: "ng" },
  { name: "England (NC)", flag: "uk" },
  { name: "US (Common Core)", flag: "us" },
  { name: "India (CBSE)", flag: "in" },
  { name: "Australia (AC)", flag: "au" },
] as const;

function FrameworkFlag({ flag }: { flag: (typeof FRAMEWORKS)[number]["flag"] }) {
  if (flag === "ng") {
    return (
      <svg width="18" height="13" viewBox="0 0 18 13" fill="none" className="inline-block shrink-0" aria-hidden="true">
        <rect width="6" height="13" fill="#008751" />
        <rect x="6" width="6" height="13" fill="#FFFFFF" />
        <rect x="12" width="6" height="13" fill="#008751" />
      </svg>
    );
  }
  if (flag === "uk") {
    return (
      <svg width="18" height="13" viewBox="0 0 18 13" fill="none" className="inline-block shrink-0" aria-hidden="true">
        <rect width="18" height="13" fill="#012169" />
        <path d="M0 0L18 13M18 0L0 13" stroke="#C8102E" strokeWidth="1.2" />
        <path d="M9 0V13M0 6.5H18" stroke="#C8102E" strokeWidth="2.5" />
      </svg>
    );
  }
  if (flag === "us") {
    return (
      <svg width="18" height="13" viewBox="0 0 18 13" fill="none" className="inline-block shrink-0" aria-hidden="true">
        <rect width="18" height="13" fill="#B22234" />
        <rect y="2" width="18" height="1.8" fill="#FFF" />
        <rect y="5.5" width="18" height="1.8" fill="#FFF" />
        <rect y="9" width="18" height="1.8" fill="#FFF" />
        <rect width="8" height="7" fill="#3C3B6E" />
      </svg>
    );
  }
  if (flag === "in") {
    return (
      <svg width="18" height="13" viewBox="0 0 18 13" fill="none" className="inline-block shrink-0" aria-hidden="true">
        <rect width="18" height="13" fill="#FF9933" />
        <rect y="4.33" width="18" height="4.34" fill="#FFFFFF" />
        <rect y="8.67" width="18" height="4.33" fill="#138808" />
        <circle cx="9" cy="6.5" r="1.5" fill="none" stroke="#000080" strokeWidth="0.8" />
      </svg>
    );
  }
  return (
    <svg width="18" height="13" viewBox="0 0 18 13" fill="none" className="inline-block shrink-0" aria-hidden="true">
      <rect width="18" height="13" fill="#00247D" />
      <rect width="9" height="6.5" fill="#012169" />
      <path d="M0 0L9 6.5M9 0L0 6.5" stroke="#C8102E" strokeWidth="0.6" />
      <path d="M4.5 0V6.5M0 3.25H9" stroke="#C8102E" strokeWidth="1.2" />
      <circle cx="4.5" cy="9.5" r="0.9" fill="#FFF" />
      <circle cx="13.5" cy="3.5" r="0.6" fill="#FFF" />
      <circle cx="15" cy="5.5" r="0.6" fill="#FFF" />
      <circle cx="13.5" cy="8" r="0.6" fill="#FFF" />
      <circle cx="12" cy="6" r="0.6" fill="#FFF" />
    </svg>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 inline-flex items-center justify-center min-h-11 min-w-11 focus:px-4 bg-[var(--plum-900)] text-white font-semibold text-base"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 bg-[var(--paper)] border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 min-h-11 shrink-0">
            <Image src="/moyin/face.webp" alt="" width={44} height={44} unoptimized loading="eager" />
            <span className="text-2xl font-bold tracking-tight text-[var(--plum-900)] lowercase select-none">
              moye
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-4 text-sm font-semibold text-[var(--fg-muted)]">
            <Link
              href="/grownups"
              className="hidden sm:inline-flex sm:items-center min-h-11 hover:text-[var(--plum-700)] transition-colors"
            >
              For Grown Ups
            </Link>
            <ComfortButton quiet />
            <Link
              href="/start"
              data-demo="start-header"
              className="btn-3d btn-3d-header btn-3d-plum font-semibold"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        {/* Hero: the words are server rendered, the toy below them loads after. */}
        <HeroMascotInteractive>
          <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-3 px-4 text-center">
            <h1
              style={step(0)}
              className="hero-enter text-4xl sm:text-5xl font-bold tracking-tight text-[var(--hero-ink)] leading-tight"
            >
              Learn at your pace with Moye
            </h1>

            <p style={step(1)} className="hero-enter text-base sm:text-lg text-[var(--hero-muted)] max-w-2xl font-medium">
              Short, gentle lessons that adjust to each child. No timers, no shame.
            </p>

            <div style={step(2)} className="hero-enter pt-1 flex flex-wrap gap-3 justify-center">
              <Link href="/start" data-demo="start" className="btn-3d btn-3d-plum text-base sm:min-w-40">
                Get Started
              </Link>
            </div>
          </div>
        </HeroMascotInteractive>

        {/* Curriculum strip */}
        <Reveal>
          <div
            className="border-y border-[var(--border)] bg-white py-4 px-6 overflow-x-auto"
            tabIndex={0}
            role="group"
            aria-label="Curriculum alignment, scrolls sideways on a small screen"
          >
            <div className="mx-auto w-max flex items-center gap-4 whitespace-nowrap">
              <span className="text-xs font-bold text-[var(--fg-muted)] shrink-0">Aligned to</span>
              <div className="flex items-center gap-6 text-sm font-semibold text-[var(--plum-900)] shrink-0">
                {FRAMEWORKS.map((f) => (
                  <span
                    key={f.name}
                    className="inline-flex items-center gap-2 shrink-0"
                  >
                    <FrameworkFlag flag={f.flag} />
                    <span>{f.name}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <Playground />
      </main>

      <NightFooter />
    </div>
  );
}
