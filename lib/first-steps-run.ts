import type { Snapshot } from "./first-pack";

/** Where First Steps is. A screen that needs a child's place always carries it, so none can be shown without it. */
export type Screen =
  | { at: "pictures" }
  | { at: "open" | "pause" | "next" | "done" | "report"; model: Snapshot };

export interface FirstStepsRun {
  screen: Screen;
  /** The save being read or written. While it has failed, answers wait: nothing is judged that cannot be kept. */
  save: "idle" | "busy" | "failed";
  /** True once a line could not be said, by a recording or by this device. */
  silent: boolean;
  /** True once someone turned the voice off. It speaks only after a tap, and stays off until it is turned on again. */
  hushed: boolean;
}

export type FirstStepsEvent =
  | { type: "saving" }
  | { type: "opened"; model: Snapshot }
  | { type: "answered"; model: Snapshot; lastInSession: boolean }
  | { type: "failed" }
  | { type: "no-voice" }
  | { type: "hush" }
  | { type: "pause" }
  | { type: "carry-on" }
  | { type: "report" }
  | { type: "leave" };

export const FIRST_STEPS_START: FirstStepsRun = { screen: { at: "pictures" }, save: "idle", silent: false, hushed: false };

export function nextFirstSteps(run: FirstStepsRun, event: FirstStepsEvent): FirstStepsRun {
  const { screen } = run;
  switch (event.type) {
    case "saving":
      return { ...run, save: "busy" };
    case "opened":
      return { ...run, save: "idle", screen: { at: "open", model: event.model } };
    case "answered": {
      const { model } = event;
      return { ...run, save: "idle", screen: { at: model.needsHelp ? "open" : event.lastInSession ? "done" : "next", model } };
    }
    case "failed":
      return { ...run, save: "failed" };
    case "no-voice":
      return { ...run, silent: true };
    case "hush":
      return { ...run, hushed: !run.hushed };
    case "pause":
      return screen.at === "open" ? { ...run, screen: { ...screen, at: "pause" } } : run;
    case "carry-on":
      return screen.at === "pause" || screen.at === "next" ? { ...run, screen: { ...screen, at: "open" } } : run;
    case "report":
      return screen.at === "done" ? { ...run, screen: { ...screen, at: "report" } } : run;
    case "leave":
      return run.save === "busy" ? run : { ...FIRST_STEPS_START, hushed: run.hushed };
  }
}
