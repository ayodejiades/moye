import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { countingSteps, pictureFor, tokenFor } from "../lib/counters.ts";
import { getQuestionsForLevel } from "../lib/lesson-bank.ts";
import { renderQuestion } from "../lib/theme-resolver.ts";
import { LOCALE_BY_LENS } from "../lib/content.generated.ts";

const numbers = (text) => (text.match(/\d+/g) ?? []).map(Number);

test("every picture counts to its question's right answer, in every course and story", () => {
  let checked = 0;
  for (const level of ["s1", "s2", "s3", "s4"]) for (const q of getQuestionsForLevel(level)) {
    const picture = pictureFor(q.id);
    if (!picture) continue;
    for (const locale of Object.values(LOCALE_BY_LENS)) for (const theme of ["dinosaurs", "football", "space"]) {
      const r = renderQuestion(q, theme, locale);
      const right = r.options.find((o) => o.isCorrect).text;
      assert.equal(countingSteps(picture).at(-1), numbers(right)[0], `${q.id} ${locale}: ${r.prompt}`);
      checked += 1;
    }
  }
  assert.ok(checked >= 40 * 9, String(checked));
});
test("the amounts shown are the amounts in the words", () => {
  for (const level of ["s1", "s2"]) for (const q of getQuestionsForLevel(level)) {
    const p = pictureFor(q.id);
    const said = numbers(renderQuestion(q, "space", "en-NG").prompt);
    const shown = p.kind === "join" ? [...p.groups] : [p.start, p.gone];
    // "Two snacks cost 5 each" says the 5 once.
    assert.deepEqual(said.length === 1 ? [said[0], said[0]] : said, shown, q.id);
  }
});
test("a picture never answers a question about naming a shape or reading a digit", () => {
  for (const id of ["q-math-3-7", "q-math-3-8", "q-math-3-11", "q-math-3-13", "q-math-4-3", "q-math-4-6", "q-math-4-7", "q-math-4-8", "q-math-4-10", "q-math-4-11", "q-math-4-15"]) assert.equal(pictureFor(id), null, id);
});
test("every counter has a picture file", () => {
  for (const theme of ["dinosaurs", "football", "space"]) assert.ok(existsSync(`public/counters/${tokenFor("theme", theme)}.webp`), theme);
  for (const name of ["coin", "block", "rod"]) assert.ok(existsSync(`public/counters/${name}.webp`), name);
});
