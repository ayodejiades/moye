import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dayAdvice, growthOf, NEW_DAY, nextDay } from "../lib/landing-day.ts";

const run = (...events) => events.reduce(nextDay, NEW_DAY);
const grown = (day) => growthOf(day).filter((g) => g.grown).map((g) => g.piece);

test("a visitor who tried nothing has an empty island and no advice", () => {
  assert.deepEqual(grown(NEW_DAY), []);
  assert.equal(dayAdvice(NEW_DAY), null);
});
test("each toy grows its own piece", () => {
  assert.deepEqual(grown(run({ type: "found-eight" })), ["flowers"]);
  assert.deepEqual(grown(run({ type: "jar-full" })), ["jar"]);
  assert.deepEqual(grown(run({ type: "sum", right: true })), ["hill"]);
  assert.deepEqual(grown(run({ type: "heard", word: "five" })), ["stones"]);
});
test("a miss never takes anything away, and the numbers are the real ones", () => {
  const day = run({ type: "sum", right: true }, { type: "sum", right: false }, { type: "heard", word: "five" }, { type: "heard", word: "five" });
  assert.deepEqual(grown(day), ["hill", "stones"]);
  const lines = growthOf(day).map((g) => g.line);
  assert.ok(lines.includes("You worked out 1 sum."));
  assert.ok(lines.includes("You listened to 1 word."));
});
test("the advice is the report's own rule", () => {
  assert.match(dayAdvice(run({ type: "sum", right: false })), /^Try this together/);
  assert.match(dayAdvice(run({ type: "sum", right: true })), /^Keep practising/);
});
test("every piece has a picture, and every invitation leads to a toy on the page", () => {
  const spots = JSON.parse(readFileSync("components/landing/island-spots.json", "utf8"));
  for (const { piece, toy } of growthOf(NEW_DAY)) {
    assert.ok(existsSync(`public/island/${piece}.webp`) && spots[piece], piece);
    assert.match(readFileSync(`components/landing/${toy}-toy.tsx`, "utf8"), new RegExp(`id="toy-${toy}"`), toy);
  }
});
