import assert from "node:assert/strict";
import { test } from "node:test";
import {
  sessionQuestions,
  todaysEnergy,
  energyGreeting,
  focusMinutesHeld,
  ENERGY_LEVELS,
} from "../lib/energy.ts";

test("[B10] the check in offers exactly three plain choices", () => {
  assert.deepEqual(
    ENERGY_LEVELS.map((e) => e.id),
    ["full", "okay", "tired"],
  );
  for (const level of ENERGY_LEVELS) {
    assert.ok(level.label.length > 0 && level.blurb.length > 0);
  }
});

const bank = [3, 1, 2, 1, 3, 2, 1, 1].map((tier, id) => ({ id, tier }));

test("[B10] a tired child starts gentler and finishes sooner", () => {
  const tired = sessionQuestions("tired", bank);
  assert.equal(tired.length, 3);
  assert.deepEqual(tired.map((q) => q.tier), [1, 1, 1], "the gentlest come first");
  for (const energy of ["full", "okay", null]) assert.deepEqual(sessionQuestions(energy, bank), bank);
});

test("[B10] only today's check in by this learner counts", () => {
  const now = new Date("2026-12-16T15:00:00");
  const saved = JSON.stringify({ energy: "tired", who: "Amina", at: +new Date("2026-12-16T08:00:00") });
  assert.equal(todaysEnergy(saved, "Amina", now), "tired");
  assert.equal(todaysEnergy(saved, "Tunde", now), null);
  assert.equal(todaysEnergy(saved, "Amina", new Date("2026-12-17T08:00:00")), null);
  for (const bad of [null, "", "nonsense", "{}"]) assert.equal(todaysEnergy(bad, "Amina", now), null);
});

test("[B10] the greeting is warm and never scores the child", () => {
  for (const level of ["full", "okay", "tired"]) {
    const line = energyGreeting("Amina", level);
    assert.match(line, /Amina/);
    assert.doesNotMatch(line, /score|rating|level|grade|percent|%/i);
  }
  assert.match(energyGreeting("", "tired"), /friend/, "a blank name still reads naturally");
});

test("[B10] focus held comes only from measured timestamps", () => {
  const base = Date.parse("2026-10-10T09:00:00Z");
  assert.equal(focusMinutesHeld([]), null, "nothing measured, nothing claimed");
  assert.equal(focusMinutesHeld([base]), null, "one timestamp is not a span");
  assert.equal(
    focusMinutesHeld([base, base + 20_000]),
    null,
    "under a minute is noise, so it is not reported as focus",
  );
  assert.equal(focusMinutesHeld([base, base + 180_000]), 3);
  // Unsorted input still gives the same answer.
  assert.equal(focusMinutesHeld([base + 180_000, base, base + 60_000]), 3);
  assert.equal(focusMinutesHeld([base, Number.NaN, base + 120_000]), 2, "a corrupt stamp is ignored");
});
