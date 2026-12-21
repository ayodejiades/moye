// Photographs Moyo doing something different on each page, everything she can wear, and the app icon (scripts/moyo-acts.ts).
//   node scripts/moyo-acts.mjs             everything
//   node scripts/moyo-acts.mjs acts read   one part (acts, poses, worn, icon), and one name if you like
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
const entry = `import * as moyo from "./scripts/moyo-acts"; Object.assign(window, { moyo });`;
const { outputFiles } = await esbuild.build({ stdin: { contents: entry, resolveDir: root, loader: "ts" }, bundle: true, write: false, format: "iife" });
const tmp = mkdtempSync(join(tmpdir(), "acts-"));
const bytes = (url) => Buffer.from(url.split(",")[1], "base64");
const save = (url, file) => {
  const out = join(root, "public/moyo", `${file}.webp`), png = join(tmp, `${file.replaceAll("/", "_")}.png`);
  mkdirSync(resolve(out, ".."), { recursive: true });
  writeFileSync(png, bytes(url));
  execFileSync("cwebp", ["-quiet", "-q", "80", "-alpha_q", "85", "-m", "6", "-resize", "450", "600", png, "-o", out]);
  console.log(file, `${(statSync(out).size / 1024).toFixed(1)} KB`);
};
const browser = await chromium.launch({ ...(process.env.MOYE_CHROME ? { executablePath: process.env.MOYE_CHROME } : {}), args: ["--enable-gpu", ...(process.platform === "darwin" ? ["--use-gl=angle", "--use-angle=metal"] : [])] });
const page = await browser.newPage({ viewport: { width: 800, height: 800 }, deviceScaleFactor: 2 });
page.on("pageerror", (e) => { console.error(e); process.exitCode = 1; });
await page.addScriptTag({ content: outputFiles[0].text });
const call = (fn, ...args) => page.evaluate(([f, a]) => window.moyo[f](...a), [fn, args]);
const [part, only] = process.argv.slice(2);
const wants = (name) => !part || part === name;
const list = async (fn) => (await call(fn)).filter((n) => !only || only === n);
if (wants("acts")) for (const name of await list("acts")) save(await call("act", name), name);
// smile and sleepy come from moyo-stills.mjs, in exactly the same frame.
if (wants("poses")) for (const name of ["cheer", "think", "wave", "read"]) if (!only || only === name) save(await call("pose", name), name);
if (wants("poses") && !only) save(await call("blink"), "blink");
if (wants("worn")) for (const id of await list("wearables")) for (const pose of await call("poses")) save(await call("worn", id, pose), `worn/${id}-${pose}`);
if (wants("icon")) {
  for (const [file, size, shape] of [["moyo-192.png", 192, "tile"], ["moyo-512.png", 512, "tile"], ["moyo-maskable-512.png", 512, "full"]]) writeFileSync(join(root, "public", file), bytes(await call("icon", size, shape)));
  writeFileSync(join(root, "app/apple-icon.png"), bytes(await call("icon", 180, "full")));
  // favicon.ico holds one PNG per size: a 6 byte header, 16 bytes about each, then the pictures.
  const sizes = [16, 32, 48], pngs = [];
  for (const size of sizes) pngs.push(bytes(await call("icon", size, "tile")));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let at = head.length;
  sizes.forEach((size, i) => {
    const o = 6 + i * 16;
    head.writeUInt8(size, o);
    head.writeUInt8(size, o + 1);
    head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(pngs[i].length, o + 8);
    head.writeUInt32LE(at, o + 12);
    at += pngs[i].length;
  });
  writeFileSync(join(root, "app/favicon.ico"), Buffer.concat([head, ...pngs]));
}
await browser.close();
