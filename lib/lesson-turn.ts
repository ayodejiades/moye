/** One question on screen. "example" also covers a question with no worked example to read. */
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
  | { type: "next" };

export function nextTurn(turn: Turn, event: TurnEvent): Turn {
  if (event.type === "next") return turn.phase === "example" ? turn : { phase: "example" };
  if (turn.phase === "right") return turn; // Only Continue moves on.
  switch (event.type) {
    case "example-read":
      return turn.phase === "example" ? { phase: "asking" } : turn;
    case "missed":
      return { phase: "almost", optionId: event.optionId };
    case "solved":
      return { phase: "right", optionId: event.optionId, reward: event.reward };
  }
}
