import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ComfortButton } from "@/components/comfort-button";
import { HoneyDropIcon } from "@/components/ui/svg-icons";

/** The one header for every screen after the landing page: logo, one thing, comfort settings. */
export function AppHeader({
  home = "/learn",
  homeDemo,
  children,
}: {
  home?: "/" | "/learn";
  homeDemo?: string;
  children?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-40 bg-[var(--paper)] border-b border-[var(--border)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <Link href={home} data-demo={homeDemo} className="flex items-center gap-2 min-h-11 shrink-0">
          <Image src="/moyin/face.webp" alt="" width={44} height={44} unoptimized loading="eager" />
          <span className="text-2xl font-bold tracking-tight text-[var(--plum-900)] lowercase select-none">moye</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          {children}
          <ComfortButton quiet />
        </div>
      </div>
    </header>
  );
}

/** The honey balance. With `link`, it is the way into the hive. */
export function HoneyCount({ amount, link = false }: { amount: number; link?: boolean }) {
  const body = (
    <>
      <HoneyDropIcon size={20} />
      <span>{amount}</span>
      <span className="sr-only">{link ? "honey, open the hive" : "honey"}</span>
    </>
  );
  const look = "inline-flex items-center gap-2 min-h-11 text-base font-bold text-[var(--honey-700)]";
  return link ? (
    <Link href="/hive" title="Honey. Open Moyin's hive" className={`${look} px-2 hover:underline`}>
      {body}
    </Link>
  ) : (
    <span className={look}>{body}</span>
  );
}
