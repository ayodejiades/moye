import type { World } from "@/components/landing/stage";

/** Meadow took the place of the Football story, so a learner who had chosen Football carries on in the meadow. */
export const storyOf = (theme: string): string => (theme === "football" ? "meadow" : theme);

/** The world that goes with a story theme. */
export const worldOf = (theme: string): World => (theme === "dinosaurs" || theme === "space" ? theme : "meadow");
