"use client";

import { DressedMoyo, type DressedPose } from "@/components/dressed-moyo";
import type { Turn } from "@/lib/lesson-turn";
import { useMoyeStore } from "@/lib/moye-store";

const lessonPoses = {
  example: "read",
  asking: "smile",
  almost: "think",
  right: "cheer",
  paused: "sleepy",
} as const satisfies Record<Turn["phase"] | "paused", DressedPose>;

type Props =
  | { lesson: keyof typeof lessonPoses }
  | { pose: DressedPose; size: number };

/** The child's own Moyo, in the outfit they chose. While a question waits she breathes and blinks beside it. */
export function ChildMoyo(props: Props) {
  const { state } = useMoyeStore();
  const inLesson = "lesson" in props;
  // In a lesson her size follows --moyo, set in globals.css, so she is small on a phone and big on a laptop.
  const size = inLesson ? (props.lesson === "paused" ? "10rem" : "var(--moyo)") : `${props.size}px`;
  // Every picture leaves room for a hat. With no hat, the lesson takes that room back.
  const spare = inLesson && props.lesson !== "paused" && !state.equippedHat ? `calc(${size} * -0.23)` : 0;
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-end justify-center" style={{ width: inLesson ? `calc(${size} * 0.75)` : size, height: size, marginTop: spare }}>
      <DressedMoyo look={state} pose={inLesson ? lessonPoses[props.lesson] : props.pose} idle={inLesson && props.lesson === "asking"} />
    </span>
  );
}
