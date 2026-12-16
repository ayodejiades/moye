/** Where a child is on the way from the landing page to the first question. */
import type { PlacementResult } from "./placement";

export type Draft = { name: string; curriculum: string; theme: string };

export type Start =
  | { at: "name"; draft: Draft }
  | { at: "theme"; draft: Draft }
  | { at: "quiz"; draft: Draft }
  | { at: "result"; draft: Draft; placement: PlacementResult }
  | { at: "profiles" };

export type StartEvent =
  | { type: "typed"; name: string }
  | { type: "place"; curriculum: string }
  | { type: "next" }
  | { type: "theme"; theme: string }
  | { type: "scored"; placement: PlacementResult }
  | { type: "back" }
  | { type: "have-profile" }
  | { type: "new-here" };

const FIRST_DRAFT: Draft = { name: "Anjola", curriculum: "ng-ube", theme: "dinosaurs" };

export function firstStart(mode: string | null): Start {
  return mode === "profiles" || mode === "signin" ? { at: "profiles" } : { at: "name", draft: FIRST_DRAFT };
}

/** Events that make no sense where the child is return the same object. */
export function nextStart(start: Start, event: StartEvent): Start {
  switch (start.at) {
    case "profiles":
      return event.type === "new-here" ? { at: "name", draft: FIRST_DRAFT } : start;
    case "name":
      if (event.type === "typed") return { at: "name", draft: { ...start.draft, name: event.name } };
      if (event.type === "place") return { at: "theme", draft: { ...start.draft, curriculum: event.curriculum } };
      if (event.type === "next") return { at: "theme", draft: start.draft };
      return event.type === "have-profile" ? { at: "profiles" } : start;
    case "theme":
      if (event.type === "theme") return { at: "quiz", draft: { ...start.draft, theme: event.theme } };
      return event.type === "back" ? { at: "name", draft: start.draft } : start;
    case "quiz":
      if (event.type === "scored") return { at: "result", draft: start.draft, placement: event.placement };
      return event.type === "back" ? { at: "theme", draft: start.draft } : start;
    case "result":
      return event.type === "back" ? { at: "theme", draft: start.draft } : start;
  }
}
