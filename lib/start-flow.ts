/** Where a child is on the way from the landing page to the first question. */
import type { PlacementResult } from "./placement";

export type Draft = { name: string; curriculum: string; theme: string };

export type Start =
  | { at: "name"; draft: Draft }
  | { at: "theme"; draft: Draft }
  | { at: "quiz"; draft: Draft }
  | { at: "result"; draft: Draft; placement: PlacementResult }
  /** The profile is saved and the first lesson is on its way, so nothing here can save a second one. */
  | { at: "leaving"; draft: Draft }
  | { at: "profiles" };

export type StartEvent =
  | { type: "typed"; name: string }
  | { type: "place"; curriculum: string }
  | { type: "theme"; theme: string }
  | { type: "scored"; placement: PlacementResult }
  | { type: "back" }
  | { type: "saved" }
  | { type: "have-profile" }
  | { type: "new-here" };

const FIRST_DRAFT: Draft = { name: "", curriculum: "ng-ube", theme: "dinosaurs" };

export function firstStart(mode: string | null): Start {
  return mode === "profiles" || mode === "signin" ? { at: "profiles" } : { at: "name", draft: FIRST_DRAFT };
}

/** Events that make no sense where the child is return the same object. */
export function nextStart(start: Start, event: StartEvent): Start {
  switch (start.at) {
    case "leaving":
      return start;
    case "profiles":
      return event.type === "new-here" ? { at: "name", draft: FIRST_DRAFT } : start;
    case "name":
      if (event.type === "typed") return { at: "name", draft: { ...start.draft, name: event.name } };
      if (event.type === "place") return { at: "theme", draft: { ...start.draft, curriculum: event.curriculum } };
      return event.type === "have-profile" ? { at: "profiles" } : start;
    case "theme":
      if (event.type === "theme") return { at: "quiz", draft: { ...start.draft, theme: event.theme } };
      return event.type === "back" ? { at: "name", draft: start.draft } : start;
    case "quiz":
      if (event.type === "scored") return { at: "result", draft: start.draft, placement: event.placement };
      if (event.type === "saved") return { at: "leaving", draft: start.draft };
      return event.type === "back" ? { at: "theme", draft: start.draft } : start;
    case "result":
      if (event.type === "saved") return { at: "leaving", draft: start.draft };
      return event.type === "back" ? { at: "theme", draft: start.draft } : start;
  }
}
