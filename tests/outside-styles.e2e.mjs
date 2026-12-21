/**
 * Browser extensions add their own CSS to pages. A plain `button { font: inherit; color: inherit }` once turned the
 * white labels on Moye's dark buttons dark (seen in Edge). This adds that rule to each page and checks that no
 * button changes its text colour, size or weight.
 *   BASE_URL=http://localhost:3000 node tests/outside-styles.e2e.mjs
 */
import { launch } from "./e2e-browser.mjs";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const RESET = "button, input, select, textarea { font: inherit; color: inherit; letter-spacing: inherit; }";
const seed = () => {
  localStorage.moye_global_state_v2 ??= JSON.stringify({ profiles: [{ id: "e2e", name: "Ada", role: "learner", curriculum: "ng-ube", theme: "space", honeyBalance: 24, streakDays: 0 }], currentProfileId: "e2e", activeProfileName: "Ada", honeyBalance: 24, streakDays: 0 });
};
const read = () =>
  [...document.querySelectorAll("button")].filter((b) => /\b(text|font|btn)-/.test(b.className)).map((b) => {
    const s = getComputedStyle(b);
    const sized = /\btext-(sm|base|lg|\dxl|xl)\b|btn-3d-header/.test(b.className);
    const weighted = /\bfont-(semibold|bold)\b|btn-3d/.test(b.className);
    const coloured = /\btext-(white|\[)|btn-3d-(plum|teal|honey)/.test(b.className);
    return [b.textContent.trim().slice(0, 40), coloured && s.color, sized && s.fontSize, weighted && s.fontWeight].join(" | ");
  });

const browser = await launch();
let bad = 0;
let seen = 0;
await Promise.all(["/", "/start", "/learn", "/lesson/s1", "/hive", "/grownups", "/offline"].map(async (route) => {
  const context = await browser.newContext({ viewport: { width: 900, height: 900 }, reducedMotion: "reduce" });
  await context.addInitScript(seed);
  const page = await context.newPage();
  await page.goto(base + route);
  await page.waitForTimeout(1500);
  const before = await page.evaluate(read);
  await page.addStyleTag({ content: RESET });
  await page.waitForTimeout(400);
  const after = await page.evaluate(read);
  seen += before.length;
  before.forEach((b, i) => {
    if (b === after[i]) return;
    bad++;
    console.error(`${route}: ${b}  became  ${after[i]}`);
  });
  await context.close();
}));
await browser.close();
if (seen < 30) { console.error(`Only ${seen} buttons were found, so this proves nothing`); process.exit(1); }
if (bad) process.exit(1);
console.log(`Outside styles: ${seen} buttons kept their own text`);
