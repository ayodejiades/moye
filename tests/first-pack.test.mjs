import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { initial, answer, task, taskAt, pictures, revive, skills, countingLine, firstStepsLines, praise, ABOUT, LETTERS, RECORDED_SOUNDS, SAID, Snapshot, STARTS } from "../lib/first-pack.ts";
import { voiceKey } from "../lib/voice-key.ts";
const day = "2026-12-19";
const every = skills.flatMap((skill) => [1, 2, 3].flatMap((tier) => Array.from({ length: 40 }, (_, n) => ({ at: { skill, tier, n }, q: taskAt({ skill, tier, n }) }))));
const id = ({ skill, tier, n }) => `${skill} ${tier} ${n}`;
/** Something a child could tap that is not right. */
const miss = (q) => (q.as === "tiles" ? [...q.correct].reverse().join("") : q.choices.find((c) => c !== q.correct));

test("picture slots, sessions and a supported response", () => {
  const s = initial("Bee"), q = task(s);
  const missed = answer(s, miss(q), day);
  assert.equal(missed.balance, 0);
  assert.equal(missed.needsHelp, true);
  const fixed = answer(missed, q.correct, day);
  assert.equal(fixed.index, 1);
  assert.equal(fixed.independent, 0);
  assert.equal(fixed.supported, 1);
  assert.equal(fixed.estimates.count.pKnown, missed.estimates.count.pKnown);
  assert.equal(fixed.estimates.count.tier, missed.estimates.count.tier);
  assert.equal(initial("Rocket").balance, 0);
  assert.throws(() => answer(s, "invented", day));
  assert.throws(() => answer(s, q.correct, "2026-02-30"));
  assert.throws(() => Snapshot.parse({ ...s, version: "other" }));
});

test("all picture slots survive replay, cap, restart, day changes and a clock rollback", () => {
  for (const slot of pictures) {
    let s = initial(slot);
    for (let i = 0; i < 60; i++) {
      s = answer(s, task(s).correct, day);
      assert.equal(s.index, i + 1);
      assert.deepEqual(task(s), task(revive(JSON.parse(JSON.stringify(s)))));
    }
    assert.equal(s.balance, 50);
    assert.equal(answer(s, task(s).correct, "2026-12-18").balance, 50);
    const next = answer(s, task(s).correct, "2026-12-20");
    assert.equal(next.spark.sparkCount, 2);
    assert.ok(next.balance > 50);
  }
});

test("every question has one right answer a child can tap, and the numbers are right", () => {
  for (const { at, q } of every) {
    assert.equal(new Set(q.choices).size, q.choices.length, id(at));
    if (q.as === "tiles") assert.deepEqual([...q.correct].filter((l) => !q.choices.includes(l)), [], id(at));
    else assert.equal(q.choices.filter((c) => c === q.correct).length, 1, id(at));
    if (q.show.kind === "count") assert.equal(Number(q.correct), q.show.count);
    if (q.show.kind === "add") assert.equal(Number(q.correct), q.show.from + q.show.more);
    if (q.show.kind === "take") assert.equal(Number(q.correct), q.show.from - q.show.gone);
    if (q.as === "number") for (const c of q.choices) assert.ok(Number(c) >= 0 && Number(c) <= 11, id(at));
    if (q.as === "tiles") assert.notEqual(q.choices.join(""), q.correct, `${id(at)}: the tiles already spell it`);
  }
  assert.equal(countingLine(3), "1, 2, 3.");
});

test("the right answer is not always in the same place", () => {
  for (const skill of skills.filter((k) => k !== "build")) for (const tier of [1, 2, 3]) {
    const places = Array.from({ length: 12 }, (_, n) => taskAt({ skill, tier, n })).map((q) => q.choices.indexOf(q.correct));
    assert.ok(new Set(places).size > 1, `${skill} ${tier}`);
  }
});

test("a picture starts with the letter it is asked for, and no wrong choice does", () => {
  for (const letter of LETTERS) for (const word of STARTS[letter]) assert.equal(word[0], letter);
  for (const { at, q } of every.filter(({ q }) => q.skill === "letter")) assert.deepEqual(q.choices.filter((c) => q.show.word.startsWith(c)), [q.correct], id(at));
});

test("words use only the four letters taught, and reading never says the word before it is read", () => {
  for (const { at, q } of every.filter(({ q }) => q.skill === "build" || q.skill === "read")) {
    assert.match(q.correct, /^[amst]+$/, id(at));
    if (q.skill === "read") assert.ok(!q.prompt.includes(q.correct), id(at));
  }
});

test("a missed question stays the same question until it is solved, even when it gets easier afterwards", () => {
  let s = initial("Rocket");
  for (let i = 0; i < 80; i++) {
    const q = task(s);
    if (i % 3 === 0) {
      s = answer(s, miss(q), day);
      assert.deepEqual(task(s), q);
      s = answer(s, miss(q), day);
      assert.deepEqual(task(s), q);
    }
    s = answer(s, q.correct, day);
  }
});

test("a skill opens only after four solved alone in the one before, and one that keeps being missed never opens the next", () => {
  let s = initial("Bee");
  const met = [];
  for (let i = 0; i < 80; i++) {
    const { skill } = s.at;
    if (!met.includes(skill)) {
      const path = skills.filter((k) => ["count", "add", "take"].includes(k) === ["count", "add", "take"].includes(skill) && k !== "sound");
      const before = path[path.indexOf(skill) - 1];
      if (before) assert.ok(s.estimates[before].alone >= 4, `${skill} opened after ${s.estimates[before].alone}`);
      met.push(skill);
    }
    s = answer(s, task(s).correct, day);
  }
  assert.deepEqual([...met].sort(), skills.filter((k) => k !== "sound").sort());
  let stuck = initial("Bee");
  for (let i = 0; i < 60; i++) stuck = answer(answer(stuck, miss(task(stuck)), day), task(stuck).correct, day);
  assert.deepEqual(Object.keys(stuck.estimates).sort(), ["count", "listen"]);
});

test("a place saved by the first version keeps its honey, its streak and its count", () => {
  const rest = { ...initial("Dinosaur") };
  delete rest.at;
  const old = { ...rest, version: "g1-en-v1", sequence: 9, index: 7, balance: 21, needsHelp: true, independent: 5, supported: 2, today: { day, amount: 21 }, estimates: { count: { pKnown: 0.9, tier: 3 }, listen: { pKnown: 0.4, tier: 1 } } };
  const now = revive(old);
  for (const key of ["slot", "sequence", "index", "balance", "independent", "supported", "today", "spark"]) assert.deepEqual(now[key], old[key], key);
  assert.equal(now.needsHelp, false);
  assert.equal(now.estimates.count.pKnown, 0.9);
  assert.equal(answer(now, task(now).correct, day).index, 8);
  assert.throws(() => revive({ ...old, version: "g1-en-v0" }));
  assert.throws(() => revive({ ...old, balance: -1 }));
});

test("letter sounds wait for a person's recording, and are never said by a computer", () => {
  for (const letter of RECORDED_SOUNDS) assert.ok(existsSync(`public/voice/sounds/${letter}.mp3`), letter);
  if (RECORDED_SOUNDS.length < LETTERS.length) {
    let s = initial("Bee");
    for (let i = 0; i < 120; i++) { assert.notEqual(s.at.skill, "sound"); s = answer(s, task(s).correct, day); }
    assert.ok(!firstStepsLines().some((l) => l.includes("sound")));
  }
  assert.match(readFileSync("lib/speak.ts", "utf8"), /heard = !sound &&/);
});

test("every line a child can hear is on the recorder's list, and every picture is on disk", () => {
  const lines = new Set(firstStepsLines());
  for (const { q } of every.filter(({ q }) => q.skill !== "sound")) for (const line of [q.prompt, q.help, ...(q.found ? [q.found] : [])]) assert.ok(lines.has(line), line);
  for (let i = 0; i < 6; i++) assert.ok(lines.has(praise(i)));
  for (const line of [SAID.pick, SAID.almost, SAID.pause, SAID.done]) assert.ok(lines.has(line), line);
  for (const word of [...Object.values(STARTS).flat().filter((w) => !["star", "snail"].includes(w)), "tent", "stool"]) assert.ok(existsSync(`public/words/${word}.webp`), word);
  const { lines: recorded } = JSON.parse(readFileSync("public/voice/manifest.json", "utf8"));
  for (const line of lines) assert.ok(existsSync(`public/voice/${recorded[voiceKey(line)]?.[0]}`), `no recording: ${line}`);
});

test("the words follow the house rules", () => {
  for (const line of [...firstStepsLines(), ...Object.values(ABOUT).flatMap((a) => [a.name, a.together])]) assert.doesNotMatch(line, /[-–—]|wrong|incorrect/i, line);
});
