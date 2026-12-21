import type { World } from "@/components/landing/stage";

/** The world that goes with a story theme. Football is played in the meadow. */
export const worldOf = (theme: string): World => (theme === "dinosaurs" || theme === "space" ? theme : "meadow");
