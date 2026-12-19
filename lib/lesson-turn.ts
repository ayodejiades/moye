/** One question on screen. "example" shows a solved one first, and takes no answers. */
import type { HoneyRewardResult } from "./honey";

export type Turn =
  | { phase: "example" }
  | { phase: "asking" }
  | { phase: "almost"; optionId: string }
  | { phase: "right"; optionId: string; reward: HoneyRewardResult };

export type TurnEvent =
  | { type: "example-read" }
  | { type: "missed"; optionId: string }
  | { type: "solved"; optionId: string; reward: HoneyRewardResult }
  | { type: "next"; hasExample: boolean }
  | { type: "model" };

/** How a question opens. */
export function firstTurn(hasExample: boolean): Turn {
  return hasExample ? { phase: "example" } : { phase: "asking" };
}

export function nextTurn(turn: Turn, event: TurnEvent): Turn {
  if (turn.phase === "example") return event.type === "example-read" ? { phase: "asking" } : turn;
  if (event.type === "next") return firstTurn(event.hasExample);
  if (turn.phase === "right") return turn; // Only Continue moves on.
  if (event.type === "model") return turn.phase === "almost" ? { phase: "example" } : turn;
  switch (event.type) {
    case "example-read":
      return turn;
    case "missed":
      return { phase: "almost", optionId: event.optionId };
    case "solved":
      return { phase: "right", optionId: event.optionId, reward: event.reward };
  }
}
