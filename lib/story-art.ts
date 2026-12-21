import type { StillPose } from "@/components/landing/moyo-still";

/** What Moyo does in each story, and the thing that stands for it. Pictures: scripts/moyo-acts.mjs and scripts/place-stills.mjs. */
export const STORY_POSE: Record<string, StillPose> = { dinosaurs: "explore", football: "ball", space: "orbit" };
export const STORY_THING: Record<string, string> = { dinosaurs: "dinosaur", football: "football", space: "rocket" };
