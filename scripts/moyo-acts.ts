/**
 * What Moyo is doing on each page, photographed from the same 3D model that moves on the landing page.
 * scripts/moyo-acts.mjs opens this in a browser and saves:
 *   acts   Moyo with something to do: a book, a suitcase, a magnifying glass
 *   poses  how she sits or waves when she may be wearing something from the hive
 *   worn   each hat, scarf and pair of glasses alone, once per pose, to lie on top of that pose
 *   icon   the letter m, for browser tabs and home screens
 */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, DirectionalLight, Euler, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, OrthographicCamera, PMREMGenerator, Quaternion, Scene, TorusGeometry, TubeGeometry, Vector3, WebGLRenderer } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createBase } from "../components/landing/stage/base";
import { add, ball, C, star, type Kit } from "../components/landing/stage/kit";
import { dress } from "../components/hive/fitting-stage";
import { HIVE_COSMETICS } from "../lib/honey";
import { egg } from "./land-scenes";
import { acorn } from "./land-places";

type Moyo = ReturnType<typeof dress>["parts"];
interface Pose { head?: [x: number, y: number, z: number]; left?: [number, number, number]; right?: [number, number, number]; lift?: [number, number]; eyes?: "open" | "happy" | "sleep"; /** Moves a shoulder in, so a short arm reaches her chin. */ leftAt?: [number, number, number]; rightAt?: [number, number, number]; /** Only her eyes close. */ still?: boolean }

/** The same swing the landing page uses: forward around each shoulder, then up beside the cheek. */
const swing = [-1, 1].map((side) => new Vector3(-0.75, side * 0.66, 0).normalize());

function strike(m: Moyo, p: Pose) {
  m.head.rotation.set(...(p.head ?? [0, 0, 0]));
  if (p.eyes === "sleep" && !p.still) m.head.position.y -= 0.06;
  m.arms.forEach((arm, i) => {
    const turn = i ? p.right : p.left;
    const at = i ? p.rightAt : p.leftAt;
    if (at) arm.position.set(...at);
    if (turn) arm.quaternion.copy(new Quaternion().setFromEuler(new Euler(...turn)));
    else arm.quaternion.setFromAxisAngle(swing[i], p.lift?.[i] ?? 0);
  });
  m.openEyes.visible = (p.eyes ?? "open") === "open";
  m.happyEyes.visible = p.eyes === "happy";
  m.sleepEyes.visible = p.eyes === "sleep";
  m.mouth.scale.setScalar(p.eyes === "happy" ? 1.5 : 1);
  const flop = p.eyes === "sleep" && !p.still ? 0.18 : 0;
  m.ears[0].rotation.z = 0.5 + flop;
  m.ears[1].rotation.z = -0.5 - flop;
}

const POSES: Record<string, Pose> = {
  smile: {},
  cheer: { eyes: "happy", lift: [1.75, 1.75] },
  sleepy: { eyes: "sleep", head: [0.2, 0, 0.16] },
  think: { head: [-0.1, 0.24, -0.13], rightAt: [0.72, 0.98, 1.0], right: [-1.9, 0, 0.5] },
  wave: { eyes: "happy", head: [0, 0, 0.1], lift: [0, 1.7] },
  read: { head: [0.2, 0, 0], lift: [0.22, 0.22] },
};
const bare = { equippedHat: null, equippedGlasses: null, equippedScarf: null, equippedPet: null, equippedDecor: null };
const slot = { hat: "equippedHat", glasses: "equippedGlasses", scarf: "equippedScarf" } as const;

function shot(pose: Pose, look: typeof bare | Record<string, string | null>, more?: (m: Moyo, kit: Kit, stage: Group) => void, alone?: string) {
  const canvas = document.createElement("canvas");
  const base = createBase(canvas, () => { throw new Error("3D failed"); }, 5);
  const moyo = dress(look as Parameters<typeof dress>[0], 16);
  // The hive hides the plain shapes under the fur. Here they cast her shadow.
  moyo.model.traverse((o) => { if (o instanceof Mesh && !Array.isArray(o.material) && !o.material.colorWrite) o.visible = true; });
  strike(moyo.parts, pose);
  more?.(moyo.parts, base.kit, moyo.stage);
  base.scene.add(moyo.stage);
  if (alone) {
    // Moyo goes first and unseen, so she still hides whatever is behind her.
    const keep = new Set<unknown>();
    moyo.stage.getObjectByName(alone)!.traverse((o) => keep.add(o));
    moyo.stage.traverse((o) => { if (o instanceof Mesh && !keep.has(o)) { o.material.colorWrite = false; o.renderOrder = -1; } });
  }
  base.size(300, 400);
  base.frame(300, 400, 5.2, 0, 2.46, 1.1);
  base.draw();
  const url = canvas.toDataURL("image/png");
  base.dispose();
  return url;
}

export const poses = () => Object.keys(POSES);
export const pose = (name: string) => shot(POSES[name], bare, name === "read" ? book : undefined);
/** The smile with her eyes shut. The lesson shows it over the smile for a moment, and she blinks. */
export const blink = () => shot({ eyes: "sleep", still: true }, bare);
export const wearables = () => HIVE_COSMETICS.filter((c) => c.category in slot).map((c) => c.id);
export function worn(id: string, name: string) {
  const { category } = HIVE_COSMETICS.find((c) => c.id === id)!;
  return shot(POSES[name], { ...bare, [slot[category as keyof typeof slot]]: id }, name === "read" ? book : undefined, id);
}

/* ------------------------------------------------------------------ things she holds */

const hold = (stage: Group, x: number, y: number, z: number, s = 1, rot: [number, number, number] = [0, 0, 0]) => {
  const g = new Group();
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  g.rotation.set(...rot);
  stage.add(g);
  return g;
};
const shiny = (color: string, roughness = 0.35) => new MeshPhysicalMaterial({ color, roughness, clearcoat: 0.6 });
const tube = (points: number[][], r: number, closed = false) => new TubeGeometry(new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)), closed), 60, r, 14, closed);

/** Her book. It is part of a pose, so it also hides the front of a scarf. */
const book = (_m: Moyo, kit: Kit, stage: Group) => {
  const g = hold(stage, 0, 0.84, 1.42, 0.92, [-0.5, 0, 0]);
  for (const s of [-1, 1]) {
    const half = hold(g, 0, 0, 0, 1, [0, -s * 0.32, 0]);
    add(half, new RoundedBoxGeometry(0.94, 1.12, 0.07, 4, 0.03), kit.mat(C.tealDeep, 0.6), [s * 0.47, 0, -0.06]);
    add(half, new RoundedBoxGeometry(0.86, 1.02, 0.09, 4, 0.03), kit.mat("#FFF8EA", 0.9), [s * 0.45, 0, 0]);
  }
  // The cover faces the reader of the page, since she is the one reading.
  g.rotation.y = Math.PI;
  g.rotation.x = 0.5;
  add(g, star(0.24, 0.05), kit.mat("#FFE3A6", 0.5), [-0.45, 0.0, -0.27], [1, 1, 1], [0, Math.PI + 0.32, 0]);
};

const ACTS: Record<string, { pose: Pose; look?: Record<string, string | null>; build(m: Moyo, kit: Kit, stage: Group): void }> = {
  search: {
    pose: { head: [0, -0.1, 0.08], right: [-1.25, -0.25, 0.15] },
    build(_m, kit, stage) {
      const g = hold(stage, 0.56, 1.95, 1.92, 1, [0, 0.05, 0]);
      add(g, new TorusGeometry(0.42, 0.075, 18, 64), shiny(C.plum500));
      const glass = add(g, new CylinderGeometry(0.4, 0.4, 0.04, 48), new MeshPhysicalMaterial({ color: "#DDF3FF", transparent: true, opacity: 0.28, roughness: 0.02, clearcoat: 1, depthWrite: false }), [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
      glass.castShadow = false;
      add(g, new CylinderGeometry(0.075, 0.095, 0.66, 24), kit.mat(C.bark, 0.6), [0.36, -0.68, 0], [1, 1, 1], [0, 0, 0.46]);
    },
  },
  guard: {
    pose: { lift: [0.2, 0.2], eyes: "happy" },
    build(_m, kit, stage) {
      const g = hold(stage, 0, 0.66, 1.34, 0.8, [-0.12, 0, 0]);
      add(g, new RoundedBoxGeometry(1.06, 0.86, 0.44, 8, 0.16), shiny(C.teal));
      add(g, tube([[-0.3, 0.36, 0], [-0.3, 0.68, 0], [-0.2, 0.88, 0], [0, 0.95, 0], [0.2, 0.88, 0], [0.3, 0.68, 0], [0.3, 0.36, 0]], 0.085), shiny("#D9CBF7", 0.25));
      add(g, ball(0.12, 24), kit.mat(C.ink, 0.5), [0, 0.06, 0.2], [1, 1, 0.4]);
      add(g, new RoundedBoxGeometry(0.1, 0.26, 0.08, 4, 0.03), kit.mat(C.ink, 0.5), [0, -0.1, 0.21]);
    },
  },
  packed: {
    pose: { lift: [0.1, 1.7], eyes: "happy" },
    build(m, kit, stage) {
      for (const s of [-1, 1]) add(m.body, tube([[s * 0.6, 1.5, 0.7], [s * 0.6, 1.2, 0.98], [s * 0.66, 0.85, 0.9], [s * 0.86, 0.6, 0.45]], 0.09), kit.mat(C.teal, 0.8));
      const bag = hold(m.body as Group, 0, 1.15, -1.15);
      add(bag, new RoundedBoxGeometry(2.2, 1.7, 0.8, 8, 0.36), kit.mat(C.teal, 0.8));
      const roll = hold(m.body as Group, -1.42, 0.42, 0.75);
      add(roll, new RoundedBoxGeometry(0.72, 0.86, 0.42, 8, 0.12), kit.mat("#E9A08A", 0.7));
      add(roll, tube([[-0.16, 0.42, 0], [-0.13, 0.58, 0], [0.13, 0.58, 0], [0.16, 0.42, 0]], 0.045), kit.mat(C.bark, 0.6));
      for (const x of [-0.2, 0.2]) add(roll, new BoxGeometry(0.09, 0.88, 0.44), kit.mat(C.bark, 0.7), [x, 0, 0]);
      add(roll, star(0.13, 0.04), kit.mat("#FFF3E0", 0.5), [0, 0, 0.21]);
      void stage;
    },
  },
  report: {
    pose: { lift: [0.24, 0.24] },
    build(_m, kit, stage) {
      const g = hold(stage, 0, 0.72, 1.4, 0.88, [-0.3, 0, 0]);
      add(g, new RoundedBoxGeometry(1.34, 1.2, 0.09, 4, 0.04), kit.mat(C.bark, 0.7));
      add(g, new RoundedBoxGeometry(1.16, 1.0, 0.05, 4, 0.02), kit.mat("#FFFDF6", 0.9), [0, -0.03, 0.06]);
      add(g, new RoundedBoxGeometry(0.42, 0.16, 0.12, 4, 0.05), shiny("#D9CBF7"), [0, 0.56, 0.08]);
      [0.28, 0.46, 0.64].forEach((h, i) => add(g, new RoundedBoxGeometry(0.2, h, 0.1, 4, 0.04), shiny([C.rose, C.plum500, C.teal][i]), [-0.32 + i * 0.32, -0.42 + h / 2, 0.12]));
    },
  },
  acorn: {
    pose: { eyes: "happy", lift: [0.2, 0.2] },
    look: { ...bare, equippedHat: "hat-flower-wreath" },
    build: (_m, kit, stage) => { acorn(hold(stage, 0, 0.62, 1.5, 0.54, [0.12, 0.4, 0.12]), kit); },
  },
  explore: {
    pose: { lift: [0.2, 0.2], eyes: "happy" },
    look: { ...bare, equippedHat: "hat-safari" },
    build: (_m, kit, stage) => { egg(hold(stage, 0, 0.36, 1.4, 1.05), kit, "#8A6FD8"); },
  },
  orbit: {
    pose: { lift: [0, 1.7], eyes: "happy" },
    build(m, kit, stage) {
      const dome = add(m.head, ball(1.86, 64), new MeshPhysicalMaterial({ color: "#E3F4FF", transparent: true, opacity: 0.17, roughness: 0.02, clearcoat: 1, depthWrite: false }), [0, 0.06, 0], [1, 0.95, 1]);
      dome.castShadow = false; dome.renderOrder = 5;
      const glint = add(m.head, tube([[-1.42, 0.62, 0.95], [-1.2, 1.02, 0.95], [-0.9, 1.3, 0.9]], 0.05), new MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.85 })); glint.renderOrder = 6; glint.castShadow = false;
      add(m.body, new TorusGeometry(1.18, 0.17, 18, 64), shiny("#F4F1FF"), [0, 1.02, 0.08], [1.06, 1, 1], [Math.PI / 2, 0, 0]);
      add(m.body, star(0.2, 0.06), kit.mat(C.teal, 0.5), [0, 1.02, 1.5]);
      void stage;
    },
  },
  lost: {
    pose: { head: [0, 0.18, -0.16], lift: [0.22, 0.22] },
    build(_m, kit, stage) {
      const g = hold(stage, 0, 0.7, 1.4, 0.9, [-0.34, 0, 0]);
      for (let i = 0; i < 4; i++) add(g, new RoundedBoxGeometry(0.4, 1.0, 0.04, 3, 0.015), kit.mat(i % 2 ? "#FFF3D6" : "#F6E3B8", 0.95), [-0.57 + i * 0.38, 0, 0], [1, 1, 1], [0, i % 2 ? 0.3 : -0.3, 0]);
      for (const [x, y] of [[-0.6, -0.28], [-0.42, -0.12], [-0.2, -0.18], [0.02, 0], [0.2, 0.14]]) add(g, ball(0.045, 14), kit.mat(C.plum500, 0.6), [x, y, 0.1]);
      for (const r of [-0.7, 0.7]) add(g, new RoundedBoxGeometry(0.34, 0.09, 0.07, 3, 0.03), kit.mat("#E8606F", 0.6), [0.46, 0.26, 0.1], [1, 1, 1], [0, 0, r]);
    },
  },
  oops: {
    pose: { head: [0.05, 0, 0.12], leftAt: [-0.98, 0.98, 0.98], left: [-1.95, 0, -0.1], rightAt: [0.98, 0.98, 0.98], right: [-1.95, 0, 0.1] },
    build() {},
  },
};
export const acts = () => Object.keys(ACTS);
export const act = (name: string) => shot(ACTS[name].pose, ACTS[name].look ?? bare, ACTS[name].build);

/* ------------------------------------------------------------------ the letter m */

/** `shape`: a rounded tile with clear corners for tabs, or edge to edge for phones that cut their own shape. */
export function icon(size: number, shape: "tile" | "full") {
  const canvas = document.createElement("canvas");
  const big = Math.max(size * 4, 512);
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(big, big, false);
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new Scene();
  scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  const sun = new DirectionalLight("#FFF3E0", 2.2);
  sun.position.set(-3, 5, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(2048);
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  scene.add(sun, new HemisphereLight("#FFFFFF", "#D9CCF2", 0.9));
  if (shape === "full") add(scene, new BoxGeometry(8, 8, 0.4), new MeshStandardMaterial({ color: "#4A2C8F", roughness: 0.6 }), [0, 0, -0.5]);
  const m = new Group();
  m.scale.setScalar(shape === "full" ? 0.78 : 1);
  scene.add(m);
  // Two arches, like her two ears, and her honey stripe down the middle.
  const cream = new MeshPhysicalMaterial({ color: "#FFF6E6", roughness: 0.35, clearcoat: 0.6 });
  const honey = new MeshPhysicalMaterial({ color: "#FFB02E", roughness: 0.25, clearcoat: 1, emissive: "#D97A00", emissiveIntensity: 0.15 });
  const T = 0.3;
  for (const s of [-1, 1]) {
    const line = [[s * 1.08, -0.92, 0], [s * 1.08, -0.4, 0], [s * 1.08, 0.24, 0], ...Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [s * (0.54 + Math.cos(a) * 0.54), 0.36 + Math.sin(a) * 0.54, 0]; })];
    add(m, new TubeGeometry(new CatmullRomCurve3(line.map(([x, y, z]) => new Vector3(x, y, z)), false, "centripetal"), 120, T, 28), cream);
    add(m, ball(T, 32), cream, [s * 1.08, -0.92, 0]);
  }
  add(m, new CylinderGeometry(T * 1.06, T * 1.06, 1.36, 40), honey, [0, -0.24, 0.05]);
  for (const y of [-0.92, 0.44]) add(m, ball(T * 1.06, 32), honey, [0, y, 0.05]);
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 40);
  camera.position.set(0, 0, 12);
  renderer.render(scene, camera);
  const flat = document.createElement("canvas");
  flat.width = flat.height = size;
  const g = flat.getContext("2d")!;
  if (shape === "tile") { g.fillStyle = "#4A2C8F"; g.beginPath(); g.roundRect(0, 0, size, size, size * 0.24); g.fill(); }
  // Halved step by step, so the small sizes stay crisp.
  let from: HTMLCanvasElement = canvas;
  while (from.width / 2 >= size) { const half = document.createElement("canvas"); half.width = half.height = from.width / 2; const h = half.getContext("2d")!; h.imageSmoothingQuality = "high"; h.drawImage(from, 0, 0, half.width, half.width); from = half; }
  g.imageSmoothingQuality = "high";
  g.drawImage(from, 0, 0, size, size);
  renderer.dispose();
  return flat.toDataURL("image/png");
}
