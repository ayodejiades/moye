import type { RestorePlan } from "./learner-restore";

/**
 * The grown up's desk on the profile screen: copies, restore and removal. One thing at a time, so removing one
 * child and restoring another can never both be waiting for a yes.
 */
export type Desk = { notice: string } & (
  | { at: "closed" }
  | { at: "open" }
  | { at: "removing"; id: string }
  | { at: "restoring"; plan: RestorePlan }
  | { at: "bad-copy"; reason: string }
);

export type DeskEvent =
  | { type: "toggle" }
  | { type: "ask-remove"; id: string }
  | { type: "reading" }
  | { type: "read"; plan: RestorePlan }
  | { type: "unreadable"; reason: string }
  /** Cancelled or finished. The desk stays open, with word of what happened if anything did. */
  | { type: "settle"; notice?: string }
  | { type: "say"; notice: string };

export const DESK_CLOSED: Desk = { at: "closed", notice: "" };

export function nextDesk(desk: Desk, event: DeskEvent): Desk {
  if (event.type === "say") return { ...desk, notice: event.notice };
  if (event.type === "toggle") return { at: desk.at === "closed" ? "open" : "closed", notice: desk.notice };
  // A file can finish loading after the desk was closed. A closed desk does nothing.
  if (desk.at === "closed") return desk;
  switch (event.type) {
    case "ask-remove":
      return { at: "removing", id: event.id, notice: "" };
    case "reading":
      return { at: "open", notice: "" };
    case "read":
      return { at: "restoring", plan: event.plan, notice: "" };
    case "unreadable":
      return { at: "bad-copy", reason: event.reason, notice: "" };
    case "settle":
      return { at: "open", notice: event.notice ?? "" };
  }
}
