/**
 * Prints the Nigeria course as a sheet a teacher can mark with a pen: docs/TEACHER_REVIEW_NIGERIA.pdf.
 * Run it again after the questions change. The code beside each question finds it in the bank.
 *   pnpm review:sheet
 */
import { createHash } from "node:crypto";
import { COURSE_BANKS, isReadingLevel, LEVEL_TITLES } from "../lib/lesson-bank.js";
import { renderQuestion } from "../lib/theme-resolver.js";
import { readCurriculum, topicOf } from "./curriculum-map.js";
import { box, choice, esc, line, printSheet, top } from "./print-sheet.js";

const c = readCurriculum();
const levels = Object.entries(COURSE_BANKS["ng-ube"]);
let number = 0;

function row(q: (typeof levels)[number][1][number]): string {
  const r = renderQuestion(q, "meadow", "en-NG");
  const t = topicOf(c, q.id);
  if (!t) throw new Error(`${q.id} has no topic`);
  const right = r.options.find((o) => o.isCorrect)?.text ?? "";
  const others = r.options.filter((o) => !o.isCorrect).map((o) => o.text).join(" / ");
  number += 1;
  return `<tr><td class="n">${number}<small>${q.id.replace(/^q-/, "")}</small></td>
<td><b>${esc(r.prompt)}</b><div>Answer: <b>${esc(right)}</b></div><div>Other choices: ${esc(others)}</div><div>Help: ${esc(r.hint)}</div></td>
<td>${t.class}<div>${esc(t.topic)}, page ${t.page}</div></td>
<td class="mark">${box}</td><td class="mark codes">A&ensp;C<br>T&ensp;W</td><td class="note"></td></tr>`;
}

function part(title: string, reading: boolean): string {
  const mine = levels.filter(([level]) => isReadingLevel(level) === reading);
  const total = mine.flatMap(([, qs]) => qs).length;
  const from = number + 1;
  const tables = mine.map(([level, qs]) => `<tbody><tr class="level"><th colspan="6">${esc(LEVEL_TITLES[level])}</th></tr>${qs.map(row).join("")}</tbody>`).join("");
  return `<section><h2>${title}</h2><p>Questions ${from} to ${from + total - 1}. A is the answer, C the class, T the topic and W the words.</p>
<table class="questions"><colgroup><col style="width:8%"><col style="width:40%"><col style="width:17%"><col style="width:6%"><col style="width:7%"><col style="width:22%"></colgroup>
<thead><tr><th>No.</th><th>Question</th><th>Matched to</th><th>Good</th><th>Fix</th><th>What to change</th></tr></thead>${tables}</table></section>`;
}

const maths = part("Part 1: Mathematics", false);
const english = part("Part 2: English Studies", true);
const used = new Set(Object.values(c.questions));
const gaps = Object.entries(c.documents)
  .map(([key, d]) => `<div><h3>${d.subject}, ${d.class}</h3>${d.topics.filter((_, i) => !used.has(`${key}-${i + 1}`)).map((t) => `<p class="tick">${box}${esc(t)}</p>`).join("")}</div>`)
  .join("");
const mathsCount = levels.filter(([l]) => !isReadingLevel(l)).flatMap(([, qs]) => qs).length;

const body = `${top("Teacher review", "Moye, Nigeria course, Primary 1 and 2")}
<div class="big"><p>Moye is a free learning app for children, including those with ADHD or dyslexia. We wrote and matched these ${number} questions ourselves, using the NERDC curriculum of September 2025. No teacher has checked them. We need you to find what is wrong.</p>
<h2>How to mark</h2><ol><li>Read the question, the answer, the other choices and the help. A child sees the help after a wrong choice.</li>
<li>If all of it is right for the class, tick <b>Good</b>.</li>
<li>If something is wrong, leave Good empty and circle every letter that applies:
<ul><li><b>A</b>: the answer is wrong, or more than one choice could be right.</li><li><b>C</b>: too hard or too easy for the class shown.</li><li><b>T</b>: it does not belong to the topic shown.</li><li><b>W</b>: the words would confuse a child, or are not how you would say it in class.</li></ul></li>
<li>Write what you would change. A few words are enough.</li></ol>
<p>Part 1 is Mathematics (${mathsCount} questions) and Part 2 is English Studies (${number - mathsCount}). You can mark one part or both. Please finish with the last two pages.</p>
<p>The app changes some names and things to fit the story a child picks, so acorns may become fossil stones. The numbers stay the same. Some counting questions also show a picture, which is not on this sheet.</p>
<h2>The curriculum documents</h2>${Object.values(c.documents).map((d) => `<p style="margin-bottom:3pt">${d.subject}, ${d.class}: ${d.url}</p>`).join("")}</div>
${maths}${english}
<section><h2>What is missing</h2><p>No question is matched to these topics yet. Tick up to five you would want us to write first.</p><div class="gaps">${gaps}</div></section>
<section><h2>Your view</h2>
<p class="ask">Would you let your class use these questions?</p>${choice(["Yes", "After the changes", "No"])}
<p class="ask">What is the biggest problem you found?</p><div class="rule"></div><div class="rule"></div><div class="rule" style="margin-bottom:18pt"></div>
<p class="ask">What would a child who finds reading hard struggle with here?</p><div class="rule"></div><div class="rule"></div><div class="rule" style="margin-bottom:22pt"></div>
<h2 style="margin-bottom:12pt">About you</h2>${["Name", "School", "Class you teach", "Years teaching"].map(line).join("")}
<p class="ask">Which parts did you read in full?</p>${choice(["Mathematics", "English Studies"])}
<p class="ask">May we say publicly that you reviewed these questions?</p>${choice(["Yes, with my name and school", "Yes, without my name", "No"])}
${["Signature", "Date"].map(line).join("")}</section>`;

/** Changes when any word on the sheet does, so a marked copy can be matched to the questions it was printed from. */
const version = createHash("sha256").update(maths + english).digest("hex").slice(0, 8);
const extra = ".level{break-after:avoid}.level th{border:.6pt solid #8d8398;background:#eee9f3;padding:5pt;text-align:left;font-size:11pt}.n{font-weight:600}.n small{display:block;white-space:nowrap;font-weight:400;font-size:6.5pt;color:#5d516a}.mark{text-align:center}.codes{font-size:11pt;line-height:1.7}td div{margin-top:1pt}.gaps{display:grid;grid-template-columns:1fr 1fr;gap:12pt 20pt;margin-bottom:14pt}";

void printSheet({ title: "Moye: teacher review, Nigeria course", body, extra, foot: `Moye teacher review, Nigeria, version ${version}`, file: "docs/TEACHER_REVIEW_NIGERIA.pdf" })
  .then(() => console.log(`review:sheet wrote ${number} questions to docs/TEACHER_REVIEW_NIGERIA.pdf`));
