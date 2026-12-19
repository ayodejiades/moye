import type { ReactNode } from "react";

const TONES = {
  plum: "bg-[var(--plum-100)]",
  night: "bg-[var(--plum-900)] text-white",
  teal: "bg-[color-mix(in_srgb,var(--teal-500)_14%,var(--paper))]",
  honey: "bg-[color-mix(in_srgb,var(--honey-500)_16%,var(--paper))]",
} as const;

/** The frame every landing toy sits in: a heading, one sentence, then the toy itself. */
export function ToyCard({
  tone,
  place,
  title,
  body,
  children,
  action,
}: {
  place: "still"|"shelf"|"trail"|"binding";
  tone: keyof typeof TONES;
  title: string;
  body: string;
  children: ReactNode;
  /** At most one button beside the heading. */
  action?: ReactNode;
}) {
  return (
    <div className={`flex h-full flex-col gap-6 overflow-hidden rounded-3xl p-6 transition-colors duration-300 sm:p-10 ${TONES[tone]}`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-2">
        <h2 className="text-3xl sm:text-4xl font-bold leading-tight">{title}</h2>
        <p className={`text-base leading-relaxed max-w-prose ${tone === "night" ? "text-[var(--plum-100)]" : "text-[var(--fg-muted)]"}`}>
          {body}
        </p>
      </div>
      {action}
      </div>
      <div aria-hidden="true" className="landing-edge" data-land={place} />
      {children}
    </div>
  );
}
