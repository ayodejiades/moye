"use client";

import { useEffect, useState } from "react";
import { buildParentSummary, type SummaryInput } from "@/lib/parent-summary";
import { CheckIcon } from "@/components/ui/svg-icons";

/**
 * Copy this week's summary (features.md B9).
 *
 * Copy only. There is no send button, no email field, and nothing leaves the device.
 * The grown up decides where it goes.
 */
export function CopySummaryButton({ summary }: { summary: SummaryInput }) {
  /** How the last press went, or null. Each press is a new object, so a second copy gets its own full time on screen. */
  const [last, setLast] = useState<{ copied: boolean } | null>(null);
  const copied = last?.copied === true;

  useEffect(() => {
    if (!last) return;
    const id = window.setTimeout(() => setLast(null), last.copied ? 2500 : 4000);
    return () => window.clearTimeout(id);
  }, [last]);

  async function copy() {
    const text = buildParentSummary(summary);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // Older browsers and insecure origins have no async clipboard.
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const worked = document.execCommand("copy");
        document.body.removeChild(area);
        if (!worked) throw new Error("copy refused");
      }
      setLast({ copied: true });
    } catch {
      setLast({ copied: false });
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        data-demo="copy-summary"
        onClick={copy}
        className="btn-3d btn-3d-plum text-base gap-2 self-start"
      >
        {copied ? <CheckIcon size={16} /> : null}
        <span>{copied ? "Copied" : "Copy summary"}</span>
      </button>
      {last && !copied && (
        <p role="status" className="text-base text-[var(--fg-muted)]">
          Copy did not work in this browser. Select the words above and copy them.
        </p>
      )}
    </div>
  );
}
