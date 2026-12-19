"use client";

import { MoyoStill } from "@/components/landing/moyo-still";
import { MoyoMascot, type MoyoPose } from "@/components/moyo-mascot";
import type { Turn } from "@/lib/lesson-turn";
import { canShowIn3D, hatIn3D } from "@/lib/outfit";
import { useMoyeStore } from "@/lib/moye-store";

const lessonPoses = {
  example: "smile",
  asking: "body-double",
  almost: "think",
  right: "cheer",
  paused: "sleepy",
} as const satisfies Record<Turn["phase"] | "paused", MoyoPose>;

type Props =
  | { lesson: keyof typeof lessonPoses }
  | { pose: "smile" | "cheer" | "sleepy"; size: number };

/**
 * The lesson uses one drawing throughout so Moyo can think, blink and cheer
 * without switching styles. Elsewhere use the 3D still when it fits the outfit.
 */
export function ChildMoyo(props: Props) {
  const { state } = useMoyeStore();
  const inLesson = "lesson" in props;
  const size = inLesson ? (props.lesson === "paused" ? 160 : 72) : props.size;
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-end justify-center" style={{ width: size, height: size }}>
      {!inLesson && canShowIn3D(state) ? (
        <span className="block h-full" style={{ width: size * 0.75 }}>
          <MoyoStill pose={props.pose} hat={hatIn3D(state.equippedHat)} eager className="h-full w-full" />
        </span>
      ) : (
        <MoyoMascot
          pose={inLesson ? lessonPoses[props.lesson] : props.pose}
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
