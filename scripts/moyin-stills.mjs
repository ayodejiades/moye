// Photographs the 3D Moyin into public/moyin/, plus the logo face, the app icons and the share image, so every picture of her matches the one that moves.
// Run it again after changing components/landing/stage/moyin.ts or kit.ts:
//   node scripts/moyin-stills.mjs
// Needs the dev dependencies, Playwright's Chromium and cwebp (brew install webp).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

const root = resolve(import.meta.dirname, "..");
// esbuild arrives with other tools, so find it in the pnpm store.
const store = join(root, "node_modules/.pnpm");
const found = readdirSync(store).filter((n) => n.startsWith("esbuild@")).sort().at(-1);
if (!found) throw new Error("esbuild is missing. Run pnpm install first.");
const esbuild = createRequire(import.meta.url)(join(store, found, "node_modules/esbuild"));

const entry = `
import { createBase } from "./components/landing/stage/base";
import { createRig } from "./components/landing/stage/rig";
import { buildThing, buildWorld, flower, LOOKS } from "./components/landing/stage/worlds";
import { add, HILL_R } from "./components/landing/stage/kit";
import { Box3, Fog, Group, MeshStandardMaterial, SphereGeometry, Vector3 } from "three";
window.shoot = (pose, hat) => {
  const canvas = document.createElement("canvas");
  const base = createBase(canvas, () => { throw new Error("3D failed"); }, 5);
  const rig = createRig(base, 16);
  base.pose = () => rig.pose();
  if (hat !== "none") rig.setHat(hat, false);
  if (pose === "sleepy") rig.setMood("asleep");
  if (pose === "cheer") rig.smile(9);
  base.springs.forEach((s) => s.snap());
  base.clock = 1;
  base.size(300, 400);
  base.frame(300, 400, 5.2, 0, 2.46, 1.1);
  base.draw();
  const url = canvas.toDataURL("image/png");
  base.dispose();
  return url;
};
const photo = (w, h, shadow, build) => {
  const canvas = document.createElement("canvas");
  const base = createBase(canvas, () => { throw new Error("3D failed"); }, shadow);
  build(base);
  base.size(w, h);
  base.draw();
  const url = canvas.toDataURL("image/png");
  base.dispose();
  return url;
};
/** The empty meadow, with a see through sky. */
window.meadow = () => photo(700, 320, 12, (base) => {
  const look = LOOKS.meadow;
  add(base.scene, new SphereGeometry(HILL_R, 128, 96), new MeshStandardMaterial({ roughness: 1, color: look.ground }), [0, -HILL_R, 0]).castShadow = false;
  const world = buildWorld("meadow", base.kit, base.shared, 8000);
  // No clouds, which the frame would cut, and no small flowers, which a child would count.
  for (const o of world.children) {
    const size = new Box3().setFromObject(o).getSize(new Vector3());
    if (o.userData.drift !== undefined || (!o.isInstancedMesh && size.y < 1.3)) o.visible = false;
  }
  base.scene.add(world);
  base.scene.fog = new Fog(look.sky, 21, 52);
  base.fill.color.set(look.fill);
  base.fill.groundColor.set(look.bounce);
  base.frame(700, 320, 6.2, 0, 1.75, 1.5);
});
/** The picture people see when a link to Moye is shared. Moyin sits right, the words go left. */
window.share = () => photo(1200, 630, 12, (base) => {
  const look = LOOKS.meadow;
  add(base.scene, new SphereGeometry(HILL_R, 128, 96), new MeshStandardMaterial({ roughness: 1, color: look.ground }), [0, -HILL_R, 0]).castShadow = false;
  const world = buildWorld("meadow", base.kit, base.shared, 8000);
  for (const o of world.children) {
    const tall = new Box3().setFromObject(o).getSize(new Vector3()).y > 1.3;
    const behindWords = !o.isInstancedMesh && tall && o.position.x < -1 && o.position.z > -9 && o.position.x !== 0;
    if (o.userData.drift !== undefined || behindWords) o.visible = false;
  }
  base.scene.add(world);
  base.scene.fog = new Fog(look.sky, 21, 52);
  base.fill.color.set(look.fill);
  base.fill.groundColor.set(look.bounce);
  const rig = createRig(base, 16);
  rig.setHat("flowers", false);
  rig.look(-0.35, 0);
  base.springs.forEach((s) => s.snap());
  base.clock = 1;
  base.pose = () => rig.pose();
  for (const [i, x, y, s] of [[0, -2.35, 3.7, 1], [1, 2.2, 3.5, 0.95], [2, -2.5, 1.3, 0.9]]) {
    const { holder } = buildThing("meadow", base.kit, i);
    holder.position.set(x, y, 0.4);
    holder.scale.setScalar(s);
    base.scene.add(holder);
  }
  base.frame(1200, 630, 5.5, -2.1, 1.95, 1.3);
});
window.flower = (petal) => photo(90, 120, 3, (base) => {
  const g = new Group();
  flower(g, base.kit, petal);
  base.scene.add(g);
  base.frame(90, 120, 0.98, 0, 0.45, 3);
});
/** Just her head, \`view\` units across. A background fills the square for app icons. */
window.face = (size, view, background) => {
  const canvas = document.createElement("canvas");
  const base = createBase(canvas, () => { throw new Error("3D failed"); }, 5);
  const rig = createRig(base, 16);
  rig.root.children[0].visible = false;
  base.pose = () => rig.pose();
  base.renderer.setPixelRatio(1);
  base.size(size, size);
  base.frame(size, size, view, 0, 2.08, 0.5);
  base.draw();
  const flat = document.createElement("canvas");
  flat.width = flat.height = size;
  const g = flat.getContext("2d");
  if (background) { g.fillStyle = background; g.fillRect(0, 0, size, size); }
  g.drawImage(canvas, 0, 0);
  base.dispose();
  return flat.toDataURL("image/png");
};`;
const { outputFiles } = await esbuild.build({ stdin: { contents: entry, resolveDir: root, loader: "ts" }, bundle: true, write: false, format: "iife" });

const tmp = mkdtempSync(join(tmpdir(), "moyin-"));
const browser = await chromium.launch({ args: ["--enable-gpu", ...(process.platform === "darwin" ? ["--use-gl=angle", "--use-angle=metal"] : [])] });
const page = await browser.newPage({ viewport: { width: 800, height: 800 }, deviceScaleFactor: 2 });
page.on("pageerror", (e) => { console.error(e); process.exitCode = 1; });
await page.addScriptTag({ content: outputFiles[0].text });
for (const hat of ["none", "flowers", "wizard", "beanie", "crown"]) {
  for (const pose of ["smile", "cheer", "sleepy"]) {
    const name = hat === "none" ? pose : `${pose}-${hat}`;
    const png = join(tmp, `${name}.png`);
    const out = join(root, "public/moyin", `${name}.webp`);
    const url = await page.evaluate(([p, h]) => window.shoot(p, h), [pose, hat]);
    writeFileSync(png, Buffer.from(url.split(",")[1], "base64"));
    execFileSync("cwebp", ["-quiet", "-q", "82", png, "-o", out]);
    console.log(name, `${Math.round(statSync(out).size / 1024)} KB`);
  }
}
for (const [name, fn, arg] of [["meadow", "meadow"], ["flower-rose", "flower", "#E98AA8"], ["flower-lilac", "flower", "#B79BE8"], ["flower-cream", "flower", "#FFF8EA"]]) {
  const url = await page.evaluate(([f, a]) => window[f](a), [fn, arg]);
  writeFileSync(join(tmp, `${name}.png`), Buffer.from(url.split(",")[1], "base64"));
  execFileSync("cwebp", ["-quiet", "-q", "82", join(tmp, `${name}.png`), "-o", join(root, "public/moyin", `${name}.webp`)]);
}
const face = async (...args) => Buffer.from((await page.evaluate((a) => window.face(...a), args)).split(",")[1], "base64");
writeFileSync(join(tmp, "face.png"), await face(192, 3.4, null));
execFileSync("cwebp", ["-quiet", "-q", "88", join(tmp, "face.png"), "-o", join(root, "public/moyin/face.webp")]);
// Phones cut the maskable icon to their own shape, so her head stays inside the middle of it.
for (const [file, size, view] of [["moyin-192.png", 192, 3.9], ["moyin-512.png", 512, 3.9], ["moyin-maskable-512.png", 512, 5]])
  writeFileSync(join(root, "public", file), await face(size, view, "#EFE9F9"));
// favicon.ico is one 64px PNG behind a 22 byte header.
const tab = await face(64, 3.4, null);
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(1, 4);
head.writeUInt8(64, 6);
head.writeUInt8(64, 7);
head.writeUInt16LE(1, 10);
head.writeUInt16LE(32, 12);
head.writeUInt32LE(tab.length, 14);
head.writeUInt32LE(22, 18);
writeFileSync(join(root, "app/favicon.ico"), Buffer.concat([head, tab]));
await page.setViewportSize({ width: 1200, height: 630 });
const scene = await page.evaluate(() => window.share());
await page.setContent(`<link href="https://fonts.googleapis.com/css2?family=Lexend:wght@500;700&display=block" rel="stylesheet">
  <body style="margin:0;width:1200px;height:630px;background:#DDF1F3;position:relative;overflow:hidden;font-family:Lexend;color:#2A1B4D">
    <img src="${scene}" style="position:absolute;inset:0;width:1200px;height:630px">
    <div style="position:absolute;left:72px;top:72px">
      <div style="font-size:124px;font-weight:700;line-height:1;letter-spacing:-0.03em">moye</div>
      <div style="font-size:50px;font-weight:700;line-height:1.2;margin-top:28px">Learn at<br>your pace.</div>
    </div>
  </body>`, { waitUntil: "networkidle" });
if (!(await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check("700 50px Lexend") && document.fonts.size > 0)))) throw new Error("Lexend did not load, so the share image was not saved.");
await page.screenshot({ path: join(root, "app/opengraph-image.jpg"), type: "jpeg", quality: 86, scale: "css" });
await browser.close();
