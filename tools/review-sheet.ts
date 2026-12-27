/**
 * Prints the Nigeria course as a sheet a teacher can mark with a pen: docs/TEACHER_REVIEW_NIGERIA.pdf.
 * Run it again after the questions change. The code beside each question finds it in the bank.
 *   pnpm review:sheet
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import { COURSE_BANKS, isReadingLevel, LEVEL_TITLES } from "../lib/lesson-bank.js";
import { renderQuestion } from "../lib/theme-resolver.js";
import { readCurriculum, topicOf } from "./curriculum-map.js";

const c = readCurriculum();
const levels = Object.entries(COURSE_BANKS["ng-ube"]);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const data = (path: string, type: string) => `data:${type};base64,${readFileSync(join(process.cwd(), path)).toString("base64")}`;

const box = `<i class="box"></i>`;
const line = (label: string) => `<p class="line"><span>${label}</span></p>`;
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

const html = `<!doctype html><html lang="en-NG"><meta charset="utf-8"><title>Moye: teacher review, Nigeria course</title><style>
${["extended", "accents", "latin"].map((f) => `@font-face{font-family:${f};font-weight:100 900;src:url(${data(`app/fonts/lexend-${f}.woff2`, "font/woff2")})}`).join("\n")}
*{box-sizing:border-box}body{margin:0;font:400 9pt/1.35 latin,extended,accents;color:#2b1a3d}h1{font-size:22pt;line-height:1.2;margin:0}h2{font-size:15pt;margin:0 0 4pt}h3{font-size:11pt;margin:0 0 4pt}p{margin:0 0 8pt}b,th{font-weight:600}
section{break-before:page}.top{display:flex;align-items:center;gap:14pt;margin-bottom:14pt}.top img{width:64pt}.big{font-size:11pt}.big li{margin-bottom:6pt}ol,ul{padding-left:18pt;margin:0 0 12pt}
table{width:calc(100% - 1pt);border-collapse:collapse;table-layout:fixed}td,thead th{border:.6pt solid #8d8398;padding:4pt;vertical-align:top;text-align:left}thead th{font-size:8.5pt}tr{break-inside:avoid}.level{break-after:avoid}.level th{border:.6pt solid #8d8398;background:#eee9f3;padding:5pt;text-align:left;font-size:11pt}
.n{font-weight:600}.n small{display:block;white-space:nowrap;font-weight:400;font-size:6.5pt;color:#5d516a}.mark{text-align:center}.codes{font-size:11pt;line-height:1.7}td div{margin-top:1pt}
.box{display:inline-block;width:12pt;height:12pt;border:1pt solid #2b1a3d;border-radius:2pt;vertical-align:-2pt}.tick .box,.choice .box{margin-right:6pt}.tick{margin-bottom:5pt;break-inside:avoid}.gaps{display:grid;grid-template-columns:1fr 1fr;gap:12pt 20pt;margin-bottom:14pt}
.line{display:flex;margin:0 0 15pt}.line::after{content:"";flex:1;border-bottom:.8pt solid #2b1a3d;margin-left:6pt}.rule{border-bottom:.8pt solid #2b1a3d;height:22pt}.choice{display:flex;gap:20pt;margin-bottom:14pt}.ask{margin:0 0 5pt;font-weight:600}
</style><body>
<div class="top"><img src="${data("public/moyo/read.webp", "image/webp")}" alt=""><div><h1>Teacher review</h1><p class="big">Moye, Nigeria course, Primary 1 and 2</p></div></div>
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
<p class="ask">Would you let your class use these questions?</p><div class="choice">${["Yes", "After the changes", "No"].map((x) => `<span>${box}${x}</span>`).join("")}</div>
<p class="ask">What is the biggest problem you found?</p><div class="rule"></div><div class="rule"></div><div class="rule" style="margin-bottom:18pt"></div>
<p class="ask">What would a child who finds reading hard struggle with here?</p><div class="rule"></div><div class="rule"></div><div class="rule" style="margin-bottom:22pt"></div>
<h2 style="margin-bottom:12pt">About you</h2>${["Name", "School", "Class you teach", "Years teaching"].map(line).join("")}
<p class="ask">Which parts did you read in full?</p><div class="choice">${["Mathematics", "English Studies"].map((x) => `<span>${box}${x}</span>`).join("")}</div>
<p class="ask">May we say publicly that you reviewed these questions?</p><div class="choice">${["Yes, with my name and school", "Yes, without my name", "No"].map((x) => `<span>${box}${x}</span>`).join("")}</div>
${["Signature", "Date"].map(line).join("")}</section></body></html>`;

/** Changes when any word on the sheet does, so a marked copy can be matched to the questions it was printed from. */
const version = createHash("sha256").update(maths + english).digest("hex").slice(0, 8);
async function print() {
  const browser = await chromium.launch(process.env.MOYE_CHROME ? { executablePath: process.env.MOYE_CHROME } : {});
  const page = await browser.newPage();
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const foot = `<div style="width:100%;padding:0 12mm;font:7pt Helvetica;color:#5d516a;display:flex;justify-content:space-between"><span>Moye teacher review, Nigeria, version ${version}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`;
  const pdf = await page.pdf({ format: "A4", printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: foot, margin: { top: "10mm", bottom: "13mm", left: "12mm", right: "12mm" } });
  await browser.close();
  writeFileSync(join(process.cwd(), "docs/TEACHER_REVIEW_NIGERIA.pdf"), pdf);
  console.log(`review:sheet wrote ${number} questions to docs/TEACHER_REVIEW_NIGERIA.pdf`);
}

void print();
