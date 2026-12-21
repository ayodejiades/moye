// Saves the landing page's 3D scenery (scripts/land-scenes.ts) as pictures in public/lands/, one wide and one for phones.
// Run it again after changing that file, components/landing/stage/worlds.ts or kit.ts:
//   node scripts/land-stills.mjs            every scene
//   node scripts/land-stills.mjs space      only names that start with this
// Needs the dev dependencies, cwebp (brew install webp) and Chrome: Playwright's own, or MOYE_CHROME set to an installed one.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

const SIZES = { wide: { width: 2400, height: 800 }, tall: { width: 900, height: 780 } };
const root = resolve(import.meta.dirname, "..");
const store = join(root, "node_modules/.pnpm");
const found = readdirSync(store).filter((n) => n.startsWith("esbuild@")).sort().at(-1);
if (!found) throw new Error("esbuild is missing. Run pnpm install first.");
const esbuild = createRequire(import.meta.url)(join(store, found, "node_modules/esbuild"));
const entry = `import { shoot, LANDS } from "./scripts/land-scenes"; Object.assign(window, { shoot, names: Object.keys(LANDS) });`;
const { outputFiles } = await esbuild.build({ stdin: { contents: entry, resolveDir: root, loader: "ts" }, bundle: true, write: false, format: "iife" });

const tmp = mkdtempSync(join(tmpdir(), "lands-"));
const dir = join(root, "public/lands");
mkdirSync(dir, { recursive: true });
const save = (url, name, quality) => {
  const png = join(tmp, `${name}.png`);
  const out = join(dir, `${name}.webp`);
  writeFileSync(png, Buffer.from(url.split(",")[1], "base64"));
  execFileSync("cwebp", ["-quiet", "-q", String(quality), "-alpha_q", "90", "-m", "6", png, "-o", out]);
  return Math.round(statSync(out).size / 1024);
};

const browser = await chromium.launch({ ...(process.env.MOYE_CHROME ? { executablePath: process.env.MOYE_CHROME } : {}), args: ["--enable-gpu", ...(process.platform === "darwin" ? ["--use-gl=angle", "--use-angle=metal"] : [])] });
const page = await browser.newPage();
page.on("pageerror", (e) => { console.error(e); process.exitCode = 1; });
page.on("console", (m) => m.type() === "error" && console.error(m.text()));
await page.addScriptTag({ content: outputFiles[0].text });
const only = process.argv.slice(2);
// Where each loose stone lies, in % of its picture. components/landing/lands.tsx reads it.
const spotsFile = join(root, "components/landing/stone-spots.json");
const spots = existsSync(spotsFile) ? JSON.parse(readFileSync(spotsFile, "utf8")) : {};
for (const name of (await page.evaluate(() => window.names)).filter((n) => !only.length || only.some((o) => n.startsWith(o)))) {
  for (const [shape, size] of Object.entries(SIZES)) {
    const shot = await page.evaluate(([n, s, z]) => window.shoot(n, s, z), [name, shape, size]);
    console.log(`${name}-${shape}`, `${save(shot.picture, `${name}-${shape}`, shape === "wide" ? 66 : 76)} KB`);
    if (shot.loose.length && name === "meadow-sunset") spots[shape] = shot.loose.map(({ left, top, width, w, h }) => ({ left: +left.toFixed(2), top: +top.toFixed(2), width: +width.toFixed(2), w, h }));
    if (shape === "wide" && name === "meadow-sunset") shot.loose.forEach((s, i) => save(s.url, `stone-${i + 1}`, 88));
  }
}
writeFileSync(spotsFile, JSON.stringify(spots, null, 2) + "\n");
await browser.close();
