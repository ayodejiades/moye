"use client";

import { MoyoStill } from "@/components/landing/moyo-still";
import { MoyoMascot } from "@/components/moyo-mascot";
import { canShowIn3D, hatIn3D } from "@/lib/outfit";
import { useMoyeStore } from "@/lib/moye-store";

/**
 * Moyo as this child dressed her: a photograph of the 3D Moyo when one exists for the
 * outfit, else the drawing. Every Moyo on a page goes through here, so the two never mix.
 */
export function ChildMoyo({ pose, size }: { pose: "smile" | "cheer" | "sleepy"; size: number }) {
  const { state } = useMoyeStore();
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-end justify-center" style={{ width: size, height: size }}>
      {canShowIn3D(state) ? (
        <span className="block h-full" style={{ width: size * 0.75 }}>
          <MoyoStill pose={pose} hat={hatIn3D(state.equippedHat)} eager className="h-full w-full" />
        </span>
      ) : (
        <MoyoMascot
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
