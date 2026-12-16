/** One pass through the placement questions. The question number is read from the answers. */
import type { PlacementAnswer } from "./placement";

export type PlacementRun =
  | { at: "asking"; answers: PlacementAnswer[] }
  | { at: "answered"; answers: PlacementAnswer[]; optionId: string };

export type PlacementEvent = { type: "pick"; optionId: string; answer: PlacementAnswer } | { type: "advance" };

export function nextPlacementRun(run: PlacementRun, event: PlacementEvent): PlacementRun {
  if (event.type === "pick") {
    return run.at === "asking" ? { at: "answered", optionId: event.optionId, answers: [...run.answers, event.answer] } : run;
  }
  return run.at === "answered" ? { at: "asking", answers: run.answers } : run;
}

export function placementIndex(run: PlacementRun): number {
  return run.at === "asking" ? run.answers.length : run.answers.length - 1;
}
