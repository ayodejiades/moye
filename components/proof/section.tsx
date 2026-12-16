import type { ReactNode } from "react";

/** One rule: its name, one plain sentence, the thing to try, and where the code is. */
export function ProofSection({
  title,
  body,
  source,
  demo,
  children,
}: {
  title: string;
  body: string;
  source: string;
  demo?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 data-demo={demo} className="text-2xl font-bold">
          {title}
        </h2>
        <p className="text-base text-[var(--fg-muted)]">{body}</p>
      </div>
      {children}
      <p className="text-base text-[var(--fg-muted)]">Where this lives in the code: {source}</p>
    </section>
  );
}
