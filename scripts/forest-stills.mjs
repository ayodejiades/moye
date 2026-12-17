// Photographs the hero's 3D trees, toadstools and butterflies into public/forest/, so the page below the hero grows from the same models.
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
import { flower, mushroom, tree } from "./components/landing/stage/worlds";
import { add, ball, blob, C } from "./components/landing/stage/kit";
import { ConeGeometry, CylinderGeometry, Group } from "three";

const at = (g, x, z, s, ry = 0) => { const o = new Group(); o.position.set(x, 0, z); o.scale.setScalar(s); o.rotation.y = ry; g.add(o); return o; };
const pieces = {
  "tree-deep": (g, kit) => tree(g, kit, "#4FA98C", "#77C09B"),
  "tree-pale": (g, kit) => tree(g, kit, "#86C7AC", "#9FD3BA"),
  bush: (g, kit) => {
    for (const [x, y, z, r, c] of [[0, 0.42, 0, 0.62, "#4FA98C"], [-0.66, 0.26, 0.15, 0.42, "#77C09B"], [0.68, 0.28, 0.1, 0.46, "#77C09B"]]) add(g, blob(r, 0.14), kit.mat(c, 1), [x, y, z]);
    flower(at(g, -0.5, 0.75, 0.75, 1), kit, C.rose);
    flower(at(g, 0.55, 0.75, 0.6, 2), kit, "#FFFFFF");
  },
  toadstools: (g, kit) => {
    mushroom(at(g, 0, 0, 1), kit, C.rose);
    mushroom(at(g, -0.6, 0.35, 0.6), kit, C.plum500);
  },
  flowers: (g, kit) => {
    for (const [x, z, s, petal] of [[-0.5, 0, 0.85, C.lilac], [0, 0.2, 1.15, C.rose], [0.48, 0, 0.9, "#FFFFFF"]]) flower(at(g, x, z, s, x), kit, petal);
  },
  tuft: (g, kit) => {
    for (let i = 0; i < 21; i++) {
      const u = i / 20 - 0.5;
      const h = 0.35 + 0.35 * Math.abs(Math.sin(i * 2.7));
      const blade = new ConeGeometry(0.045, h, 6);
      blade.translate(0, h / 2, 0);
      add(g, blade, kit.mat(i % 2 ? "#6DBB8E" : "#8FCF9C", 1), [u * 1.3, 0, Math.sin(i * 5) * 0.15], [1, 1, 0.5], [0, 0, -u * 0.9 + Math.sin(i * 3) * 0.15]);
    }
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
  const tall = name.startsWith("tree");
  const size = tall ? 900 : 600;
  base.size(size, size);
  base.frame(size, size, tall ? 4.6 : 2.6, 0, tall ? 1.75 : 0.6, tall ? 1.4 : 1.8);
  base.draw();
  const flat = document.createElement("canvas");
  flat.width = flat.height = size;
  const c = flat.getContext("2d", { willReadFrequently: true });
  c.drawImage(canvas, 0, 0);
  const px = c.getImageData(0, 0, size, size).data;
  let [x0, y0, x1, y1] = [size, size, 0, 0];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (px[(y * size + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = document.createElement("canvas");
  const k = Math.min(1, (tall ? 440 : 260) / Math.max(x1 - x0, y1 - y0));
  out.width = Math.round((x1 - x0 + 1) * k);
  out.height = Math.round((y1 - y0 + 1) * k);
  out.getContext("2d").drawImage(flat, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, out.width, out.height);
  base.dispose();
  return { url: out.toDataURL("image/png"), width: out.width, height: out.height };
};
window.names = Object.keys(pieces);`;
const { outputFiles } = await esbuild.build({ stdin: { contents: entry, resolveDir: root, loader: "ts" }, bundle: true, write: false, format: "iife" });

const tmp = mkdtempSync(join(tmpdir(), "forest-"));
const browser = await chromium.launch({ args: ["--enable-gpu", ...(process.platform === "darwin" ? ["--use-gl=angle", "--use-angle=metal"] : [])] });
const page = await browser.newPage();
page.on("pageerror", (e) => { console.error(e); process.exitCode = 1; });
await page.addScriptTag({ content: outputFiles[0].text });
for (const name of await page.evaluate(() => window.names)) {
  const { url, width, height } = await page.evaluate((n) => window.shoot(n), name);
  const png = join(tmp, `${name}.png`);
  const out = join(root, "public/forest", `${name}.webp`);
  writeFileSync(png, Buffer.from(url.split(",")[1], "base64"));
  execFileSync("cwebp", ["-quiet", "-q", "82", png, "-o", out]);
  console.log(name, `${width}x${height}`, `${Math.round(statSync(out).size / 1024)} KB`);
}
await browser.close();
