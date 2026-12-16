"use client";

import { MoyinStill } from "@/components/landing/moyin-still";
import { MoyinMascot } from "@/components/moyin-mascot";
import { canShowIn3D, hatIn3D } from "@/lib/outfit";
import { useMoyeStore } from "@/lib/moye-store";

/**
 * Moyin as this child dressed her: a photograph of the 3D Moyin when one exists for the
 * outfit, else the drawing. Every Moyin on a page goes through here, so the two never mix.
 */
export function ChildMoyin({ pose, size }: { pose: "smile" | "cheer" | "sleepy"; size: number }) {
  const { state } = useMoyeStore();
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-end justify-center" style={{ width: size, height: size }}>
      {canShowIn3D(state) ? (
        <span className="block h-full" style={{ width: size * 0.75 }}>
          <MoyinStill pose={pose} hat={hatIn3D(state.equippedHat)} eager className="h-full w-full" />
        </span>
      ) : (
        <MoyinMascot
          pose={pose}
          size={size}
          hat={state.equippedHat}
          glasses={state.equippedGlasses}
          scarf={state.equippedScarf}
          pet={state.equippedPet}
        />
      )}
    </span>
  );
}
