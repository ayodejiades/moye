import type { ReactNode } from "react";

const TONES = {
  plum: "bg-[var(--plum-100)]",
  night: "bg-[var(--plum-900)] text-white",
  teal: "bg-[color-mix(in_srgb,var(--teal-500)_14%,var(--paper))]",
  honey: "bg-[color-mix(in_srgb,var(--honey-500)_16%,var(--paper))]",
} as const;

/** The frame every landing toy sits in: a heading, one sentence, then the toy itself. */
export function ToyCard({
  id,
  tone,
  title,
  body,
  children,
  action,
}: {
  /** So the island at the end of the page can lead back here. */
  id?: string;
  tone: keyof typeof TONES;
  title: string;
  body: string;
  children: ReactNode;
  /** At most one button beside the heading. */
  action?: ReactNode;
}) {
  return (
    <div id={id} className={`flex h-full scroll-mt-20 flex-col gap-4 overflow-hidden rounded-3xl p-6 transition-colors duration-300 sm:p-8 ${TONES[tone]}`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1">
        <h2 className="text-3xl sm:text-4xl font-bold leading-tight">{title}</h2>
        <p className={`text-base leading-relaxed max-w-prose ${tone === "night" ? "text-[var(--plum-100)]" : "text-[var(--fg-muted)]"}`}>
          {body}
        </p>
      </div>
      {action}
      </div>
      {children}
    </div>
  );
}
