import assert from "node:assert/strict";
import { test } from "node:test";
import { COURSE_BANKS, LEVEL_BANKS } from "../lib/lesson-bank.ts";
import { READING_BANKS } from "../lib/reading-bank.ts";
import { buildSteps } from "../lib/scaffolding.ts";
import { THEMES, LOCALES, renderQuestion } from "../lib/theme-resolver.ts";
import { CONTENT_LEVELS } from "../lib/content.generated.ts";

const BANKS = { ...LEVEL_BANKS, ...READING_BANKS };

/** Every string a lesson can put on screen or say, in every level, theme and curriculum locale. */
const rendered = [
  ...Object.entries(BANKS).map(([level, questions]) => [level, questions, Object.keys(LOCALES)]),
  ...Object.entries(COURSE_BANKS["ng-ube"]).map(([level, questions]) => [level, questions, ["en-NG"]]),
].flatMap(([level, questions, locales]) =>
  questions.flatMap((q) =>
    Object.keys(THEMES).flatMap((theme) =>
      locales.map((locale) => {
        const r = renderQuestion(q, theme, locale);
        const texts = [r.prompt, r.readAloud, r.hint, ...buildSteps(r.hint).map((s) => s.label), ...r.options.map((o) => o.text)];
        return { level, q, where: `${q.id} ${theme} ${locale}`, r, texts, answer: r.options.find((o) => o.isCorrect).text };
      }),
    ),
  ),
);

test("one of something is never written with a plural noun", () => {
  // "1 plus 8" and "1 more is" are not counted nouns.
  const notNouns = new Set(["plus", "minus", "is"]);
  for (const { where, texts } of rendered) {
    for (const text of texts) {
      // The noun may sit behind one or two describing words, as in "1 gold acorn".
      for (const [, words] of text.matchAll(/\b1 ((?:[a-z]+ ?){1,3})/gi)) {
        const plural = words.trim().split(" ").find((w) => /[^s]s$/i.test(w) && !notNouns.has(w));
        assert.equal(plural, undefined, `${where}: "${text}"`);
      }
    }
  }
});

/** Questions with an answer but no sum in the words, with that answer worked out by hand. */
const BY_HAND = {
  "q-ng-2-1": 50,
  "q-ng-2-5": 5,
};

/** The sum a maths question asks, worked out from its own words. */
function sum(level, prompt) {
  const n = (prompt.match(/\d+/g) ?? []).map(Number);
  if (/ left/.test(prompt) && level === "s1") return n[0] - n[1];
  if (/wants \d+\. How many more/.test(prompt)) return n[1] - n[0];
  if (/^\d+ and what other number make/.test(prompt)) return n[1] - n[0];
  if (/^How many .*\d+ notes make/.test(prompt)) return n[1] / n[0];
  if (/just before/.test(prompt)) return n[0] - 1;
  if (/just after/.test(prompt)) return n[0] + 1;
  if (/hundred, \d tens and \d units/.test(prompt)) return 100 * n[0] + 10 * n[1] + n[2];
  if (/sticks and finds/.test(prompt)) return n[0] + n[1];
  if (level === "s1") return n.length === 2 ? n[0] + n[1] : NaN;
  if (level === "s2" && /^Two .* each\./.test(prompt)) return 2 * n[0];
  if (level === "s2") return n.length !== 2 ? NaN : /change|left/.test(prompt) ? n[0] - n[1] : n[0] + n[1];
  let m;
  if ((m = prompt.match(/(\d+) bundles? of 10 .*?\b(\d+|no) (?:more|loose|single)/))) return 10 * m[1] + (m[2] === "no" ? 0 : Number(m[2]));
  if ((m = prompt.match(/(\d+) bundles of 10 [a-z ]+make/))) return 10 * m[1];
  if ((m = prompt.match(/bundles of 10 are in the number (\d)\d/))) return Number(m[1]);
  if ((m = prompt.match(/number \d(\d), which digit shows the (?:ones|units)/))) return Number(m[1]);
  if ((m = prompt.match(/greater, (\d+) or (\d+)/))) return Math.max(m[1], m[2]);
  if ((m = prompt.match(/number \d(\d) is made of \d tens/))) return Number(m[1]);
  return NaN;
}

test("every answer matches its sum, and the hint ends on it", () => {
  for (const { level, q, where, r, answer } of rendered) {
    if (!["s1", "s2", "s3"].includes(level)) continue;
    const expected = BY_HAND[q.id] ?? sum(level, r.prompt);
    assert.ok(Number.isFinite(expected), `${where}: no sum found in "${r.prompt}"`);
    assert.equal(Number(answer.match(/\d+/)[0]), expected, `${where}: "${r.prompt}" answered ${answer}`);
    // "Look at the digit" hints name the digit last too, so this holds for them all.
    const last = r.hint.match(/\d+|five|six/g)?.at(-1);
    assert.equal({ five: 5, six: 6 }[last] ?? Number(last), expected, `${where}: hint "${r.hint}"`);
  }
});

test("what is read aloud is what is on screen", () => {
  for (const { where, r } of rendered) assert.equal(r.readAloud, r.prompt, where);
});

test("no step is a bare number, and no lesson text has a hyphen or a dash", () => {
  for (const { where, r, texts } of rendered) {
    for (const { label } of buildSteps(r.hint)) assert.match(label, /[a-z].* /i, `${where}: step "${label}"`);
    for (const text of texts) assert.doesNotMatch(text, /[-–—]/, `${where}: "${text}"`);
  }
});

test("the generated content says the same words as the typed banks", () => {
  for (const [id, level] of Object.entries(CONTENT_LEVELS)) assert.deepEqual(level.questions, BANKS[id], id);
});
