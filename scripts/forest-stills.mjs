// Photographs the hero's 3D butterfly and bee into public/lands/, where they drift over the landing page's scenery.
// Run it again after changing components/landing/stage/worlds.ts or kit.ts:
//   node scripts/forest-stills.mjs
// Needs the dev dependencies, Playwright's Chromium and cwebp (brew install webp).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

const root = resolve(import.meta.dirname, "..");
const store = join(root, "node_modules/.pnpm");
const found = readdirSync(store).filter((n) => n.startsWith("esbuild@")).sort().at(-1);
if (!found) throw new Error("esbuild is missing. Run pnpm install first.");
const esbuild = createRequire(import.meta.url)(join(store, found, "node_modules/esbuild"));

const entry = `
import { createBase } from "./components/landing/stage/base";
import { buildThing } from "./components/landing/stage/worlds";
import { add, ball, C } from "./components/landing/stage/kit";
import { CylinderGeometry, Group } from "three";

const at = (g, x, z, s, ry = 0) => { const o = new Group(); o.position.set(x, 0, z); o.scale.setScalar(s); o.rotation.y = ry; g.add(o); return o; };
const pieces = {
  bee: (g, kit) => {
    const { holder, before } = buildThing("meadow", kit, 0);
    before.visible = true;
    holder.position.set(0, 0.6, 0);
    holder.rotation.y = -0.5;
    g.add(holder);
  },
  butterfly: (g, kit) => {
    const b = at(g, 0, 0, 1);
    b.position.y = 0.6;
    for (const side of [-1, 1]) {
      add(b, ball(1, 32), kit.mat(C.rose, 0.7), [side * 0.4, 0.2, 0], [0.4, 0.34, 0.06], [0, side * 0.35, side * 0.5]);
      add(b, ball(1, 32), kit.mat(C.lilac, 0.7), [side * 0.3, -0.25, 0], [0.28, 0.24, 0.06], [0, side * 0.35, side * -0.45]);
      add(b, ball(1, 16), kit.mat(C.cream, 0.8), [side * 0.48, 0.26, 0.08], [0.1, 0.09, 0.03]);
      add(b, ball(0.045, 10), kit.mat(C.ink), [side * 0.17, 0.57, 0.05]);
      add(b, new CylinderGeometry(0.014, 0.014, 0.34, 6), kit.mat(C.ink), [side * 0.09, 0.42, 0.05], [1, 1, 1], [0, 0, side * -0.5]);
    }
    add(b, ball(1, 20), kit.mat(C.ink, 0.8), [0, -0.05, 0.1], [0.085, 0.36, 0.085]);
    add(b, ball(0.14, 20), kit.mat(C.ink, 0.8), [0, 0.3, 0.1]);
  },
};

/** Draws one piece large, then trims the empty sky so it stands exactly on its own feet. */
window.shoot = (name) => {
  const canvas = document.createElement("canvas");
  const base = createBase(canvas, () => { throw new Error("3D failed"); }, 5);
  const g = new Group();
  pieces[name](g, base.kit);
  base.scene.add(g);
  base.renderer.setPixelRatio(1);
  const size = 600;
  base.size(size, size);
  base.frame(size, size, 3.4, 0, 0.9, 1.8);
  base.draw();
  const flat = document.createElement("canvas");
  flat.width = flat.height = size;
  const c = flat.getContext("2d", { willReadFrequently: true });
  c.drawImage(canvas, 0, 0);
  const px = c.getImageData(0, 0, size, size).data;
  let [x0, y0, x1, y1] = [size, size, 0, 0];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (px[(y * size + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = document.createElement("canvas");
  const k = Math.min(1, 260 / Math.max(x1 - x0, y1 - y0));
  out.width = Math.round((x1 - x0 + 1) * k);
  out.height = Math.round((y1 - y0 + 1) * k);
  out.getContext("2d").drawImage(flat, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, out.width, out.height);
  base.dispose();
  return { url: out.toDataURL("image/png"), width: out.width, height: out.height };
};
window.names = Object.keys(pieces);`;
const { outputFiles } = await esbuild.build({ stdin: { contents: entry, resolveDir: root, loader: "ts" }, bundle: true, write: false, format: "iife" });

const tmp = mkdtempSync(join(tmpdir(), "forest-"));
const browser = await chromium.launch({ ...(process.env.MOYE_CHROME ? { executablePath: process.env.MOYE_CHROME } : {}), args: ["--enable-gpu", ...(process.platform === "darwin" ? ["--use-gl=angle", "--use-angle=metal"] : [])] });
const page = await browser.newPage();
page.on("pageerror", (e) => { console.error(e); process.exitCode = 1; });
await page.addScriptTag({ content: outputFiles[0].text });
// Name pieces on the command line to redraw only those.
const only = process.argv.slice(2);
for (const name of (await page.evaluate(() => window.names)).filter((n) => !only.length || only.includes(n))) {
  const { url, width, height } = await page.evaluate((n) => window.shoot(n), name);
  const png = join(tmp, `${name}.png`);
  const out = join(root, "public/lands", `${name}.webp`);
  writeFileSync(png, Buffer.from(url.split(",")[1], "base64"));
  execFileSync("cwebp", ["-quiet", "-q", "82", png, "-o", out]);
  console.log(name, `${width}x${height}`, `${Math.round(statSync(out).size / 1024)} KB`);
}
await browser.close();
