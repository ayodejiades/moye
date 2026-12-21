// Saves the app's small 3D pictures (scripts/land-places.ts). Run it again after changing that file, land-animals.ts or a hive model:
//   node scripts/place-stills.mjs                 everything
//   node scripts/place-stills.mjs places meadow   one part, and one name if you like
// Needs the dev dependencies, cwebp (brew install webp) and Chrome: Playwright's own, or MOYE_CHROME set to an installed one.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

const root = resolve(import.meta.dirname, "..");
const store = join(root, "node_modules/.pnpm");
const found = readdirSync(store).filter((n) => n.startsWith("esbuild@")).sort().at(-1);
if (!found) throw new Error("esbuild is missing. Run pnpm install first.");
const esbuild = createRequire(import.meta.url)(join(store, found, "node_modules/esbuild"));
const entry = `import * as places from "./scripts/land-places"; Object.assign(window, { places });`;
const { outputFiles } = await esbuild.build({ stdin: { contents: entry, resolveDir: root, loader: "ts" }, bundle: true, write: false, format: "iife" });
const tmp = mkdtempSync(join(tmpdir(), "places-"));
/** Lowers the quality until the picture fits its budget. */
const save = (url, file, budget) => {
  const out = join(root, "public", file);
  mkdirSync(resolve(out, ".."), { recursive: true });
  const png = join(tmp, file.replaceAll("/", "_") + ".png");
  writeFileSync(png, Buffer.from(url.split(",")[1], "base64"));
  for (let q = 86; q > 40; q -= 6) {
    execFileSync("cwebp", ["-quiet", "-q", String(q), "-alpha_q", "90", "-m", "6", png, "-o", out]);
    if (statSync(out).size <= budget * 1024) break;
  }
  console.log(file, `${Math.round(statSync(out).size / 1024)} KB`);
};
const browser = await chromium.launch({ ...(process.env.MOYE_CHROME ? { executablePath: process.env.MOYE_CHROME } : {}), args: ["--enable-gpu", ...(process.platform === "darwin" ? ["--use-gl=angle", "--use-angle=metal"] : [])] });
const page = await browser.newPage();
page.on("pageerror", (e) => { console.error(e); process.exitCode = 1; });
await page.addScriptTag({ content: outputFiles[0].text });
const [part, only] = process.argv.slice(2);
const wants = (name) => !part || part === name;
if (wants("places")) for (const name of await page.evaluate(() => window.places.placeNames)) {
  if (only && only !== name) continue;
  save(await page.evaluate((n) => window.places.place(n, false), name), `scenes/${name}.webp`, 14.3);
  if (await page.evaluate((n) => window.places.TURNS.includes(n), name)) save(await page.evaluate((n) => window.places.place(n, true), name), `scenes/${name}-turn.webp`, 14.3);
}
// The learning path shows these two with nobody in them, so no shadow is waiting there.
if (wants("empty")) for (const name of ["lagoon", "library"]) save(await page.evaluate((n) => window.places.place(n, false, true), name), `scenes/${name}-empty.webp`, 14.3);
if (wants("island")) {
  const { bases, pieces, moyo } = await page.evaluate(() => window.places.island());
  for (const [name, url] of Object.entries(bases)) save(url, `island/${name}.webp`, 110);
  for (const [name, p] of Object.entries(pieces)) save(p.url, `island/${name}.webp`, 26);
  const spots = Object.fromEntries(Object.entries(pieces).map(([n, { left, top, width, w, h }]) => [n, { left, top, width, w, h }]));
  writeFileSync(join(root, "components/landing/island-spots.json"), JSON.stringify({ moyo, ...spots }, null, 2) + "\n");
}
if (wants("counters")) for (const [name, url] of Object.entries(await page.evaluate(() => window.places.counters()))) save(url, `counters/${name.replaceAll(" ", "-")}.webp`, 12);
if (wants("shelf")) for (const [name, url] of Object.entries(await page.evaluate(() => window.places.shelf()))) save(url, `shelf/${name}.webp`, 12);
if (wants("trail")) {
  for (const [name, url] of Object.entries(await page.evaluate(() => window.places.trailBases()))) save(url, `trail/${name}.webp`, 14);
  for (const [name, url] of Object.entries(await page.evaluate(() => window.places.trailThings()))) save(url, `trail/${name}.webp`, 9);
}
await browser.close();
