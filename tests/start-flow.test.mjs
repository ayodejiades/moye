import assert from "node:assert/strict";
import { test } from "node:test";
import { firstStart, nextStart } from "../lib/start-flow.ts";
import { nextPlacementRun, placementIndex } from "../lib/placement-run.ts";

const placement = { startingLevelId: "s2" };
const events = [
  { type: "typed", name: "Bo" },
  { type: "place", curriculum: "england-nc" },
  { type: "saved" },
  { type: "theme", theme: "space" },
  { type: "scored", placement },
  { type: "back" },
  { type: "have-profile" },
  { type: "new-here" },
];
const draft = firstStart(null).draft;
// For each screen, the events that move on and where they lead. Everything else is ignored.
const moves = [
  [{ at: "name", draft }, { typed: "name", place: "theme", "have-profile": "profiles" }],
  [{ at: "theme", draft }, { theme: "quiz", back: "name" }],
  [{ at: "quiz", draft }, { scored: "result", back: "theme", saved: "leaving" }],
  [{ at: "result", draft, placement }, { back: "theme", saved: "leaving" }],
  // Once a profile is saved nothing can save a second one.
  [{ at: "leaving", draft }, {}],
  [{ at: "profiles" }, { "new-here": "name" }],
];

test("every start event on every screen", () => {
  for (const [start, expected] of moves) {
    for (const event of events) {
      const got = nextStart(start, event);
      if (expected[event.type]) assert.equal(got.at, expected[event.type], `${start.at} ${event.type}`);
      else assert.equal(got, start, `${start.at} should ignore ${event.type}`);
    }
  }
});

test("the profiles link opens the saved profiles", () => {
  assert.equal(firstStart("profiles").at, "profiles");
  assert.equal(firstStart("signin").at, "profiles");
  assert.equal(firstStart("other").at, "name");
});

test("answers are kept and the typed name survives going back", () => {
  const named = nextStart(firstStart(null), { type: "typed", name: "Bo" });
  const back = nextStart(nextStart(named, { type: "place", curriculum: "england-nc" }), { type: "back" });
  assert.equal(back.draft.name, "Bo");
});

test("a placement run ignores a second tap and counts questions from answers", () => {
  const answer = { questionId: "q", skillId: "s", tier: 1, isCorrect: true };
  const asking = { at: "asking", answers: [] };
  const answered = nextPlacementRun(asking, { type: "pick", optionId: "a", answer });
  assert.equal(answered.at, "answered");
  assert.equal(placementIndex(answered), 0);
  assert.equal(nextPlacementRun(answered, { type: "pick", optionId: "b", answer }), answered);
  assert.equal(nextPlacementRun(asking, { type: "advance" }), asking);
  assert.equal(placementIndex(nextPlacementRun(answered, { type: "advance" })), 1);
});
