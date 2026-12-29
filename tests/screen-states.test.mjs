import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FIRST_STEPS_START, nextFirstSteps } from "../lib/first-steps-run.ts";
import { DESK_CLOSED, nextDesk } from "../lib/profile-desk.ts";
import { initial } from "../lib/first-pack.ts";

const play = (next, start, ...events) => events.reduce(next, start);
const model = initial("Bee");

test("First Steps: every screen past the pictures carries the child's place", () => {
  const events = [{ type: "saving" }, { type: "opened", model }, { type: "answered", model, lastInSession: false }, { type: "answered", model, lastInSession: true },
    { type: "answered", model: { ...model, needsHelp: true }, lastInSession: true }, { type: "failed" }, { type: "no-voice" }, { type: "hush" }, { type: "pause" }, { type: "carry-on" }, { type: "report" }, { type: "leave" }];
  let seen = [FIRST_STEPS_START];
  const known = new Map();
  while (seen.length) {
    const run = seen.pop(), key = JSON.stringify(run);
    if (known.has(key)) continue;
    known.set(key, run);
    if (run.screen.at !== "pictures") assert.ok(run.screen.model, key);
    seen.push(...events.map((e) => nextFirstSteps(run, e)));
  }
  assert.deepEqual([...new Set([...known.values()].map((r) => r.screen.at))].sort(), ["done", "next", "open", "pause", "pictures", "report"]);
});

test("First Steps: a miss stays on the question, a right answer moves on, the sixth ends", () => {
  const at = (needsHelp, lastInSession) => play(nextFirstSteps, FIRST_STEPS_START, { type: "opened", model }, { type: "answered", model: { ...model, needsHelp }, lastInSession }).screen.at;
  assert.deepEqual([at(true, false), at(false, false), at(false, true)], ["open", "next", "done"]);
});

test("First Steps: a failed save keeps the question and blocks answers, and nothing leaves in the middle of a save", () => {
  const failed = play(nextFirstSteps, FIRST_STEPS_START, { type: "opened", model }, { type: "saving" }, { type: "failed" });
  assert.equal(failed.screen.at, "open");
  assert.equal(failed.save, "failed");
  const saving = play(nextFirstSteps, FIRST_STEPS_START, { type: "opened", model }, { type: "saving" });
  assert.equal(nextFirstSteps(saving, { type: "leave" }), saving);
  assert.deepEqual(nextFirstSteps(failed, { type: "leave" }), FIRST_STEPS_START);
});

test("First Steps: a voice that was turned off stays off, on every screen and after leaving", () => {
  const run = play(nextFirstSteps, FIRST_STEPS_START, { type: "hush" }, { type: "opened", model }, { type: "pause" }, { type: "carry-on" }, { type: "answered", model, lastInSession: true }, { type: "leave" });
  assert.equal(run.hushed, true);
  assert.equal(nextFirstSteps(run, { type: "hush" }).hushed, false);
});

test("Profiles: asking to remove one child drops a restore that was waiting, and the other way round", () => {
  const plan = { learner: { name: "Ada" } };
  const both = play(nextDesk, DESK_CLOSED, { type: "toggle" }, { type: "read", plan }, { type: "ask-remove", id: "a" });
  assert.deepEqual(both, { at: "removing", id: "a", notice: "" });
  assert.equal(nextDesk(both, { type: "read", plan }).at, "restoring");
});

test("Profiles: a file that finishes loading after the desk is closed changes nothing", () => {
  const closed = play(nextDesk, DESK_CLOSED, { type: "toggle" }, { type: "reading" }, { type: "toggle" });
  assert.equal(nextDesk(closed, { type: "read", plan: {} }), closed);
  assert.equal(nextDesk(closed, { type: "ask-remove", id: "a" }), closed);
});

test("Profiles: finishing says what happened and leaves the desk open", () => {
  assert.deepEqual(play(nextDesk, DESK_CLOSED, { type: "toggle" }, { type: "ask-remove", id: "a" }, { type: "settle", notice: "Gone." }), { at: "open", notice: "Gone." });
});

test("these screens keep one state, not a set of flags", () => {
  const count = (file) => (readFileSync(file, "utf8").match(/useState[<(]/g) ?? []).length;
  assert.equal(count("app/first-steps/page.tsx"), 0);
  assert.equal(count("components/first-steps/word-tiles.tsx"), 1);
  assert.equal(count("components/profile-entry.tsx"), 0);
  assert.equal(count("app/offline/page.tsx"), 1);
});
