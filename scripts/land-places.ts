/**
 * The small pictures inside the app, drawn with the same models, light and ground as the landing page, so every page is
 * the same world. scripts/place-stills.mjs opens this in a browser and saves them.
 *   places   the window behind Moyo on Start, Learn, Done and First Steps
 *   island   the landing page's island and the four things a visitor grows on it
 *   counters what a child counts in a number lesson
 *   trail    the islands on the learning path, and what each level puts on its own
 *   words    what First Steps names, spells and reads
 *   shelf    every item in the hive, from the same 3D models Moyo wears
 */
import {
  Box3, Color, CylinderGeometry, DirectionalLight, Fog, Group, HemisphereLight, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping,
  Object3D, OrthographicCamera, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, SphereGeometry, TorusGeometry, TubeGeometry,
  BufferAttribute, CapsuleGeometry, PointLight, CatmullRomCurve3, MeshBasicMaterial, RingGeometry, Vector3, WebGLRenderer, BoxGeometry, ExtrudeGeometry, Shape, type Camera,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { add, ball, blob, C, Kit, random, star, turned } from "../components/landing/stage/kit";
import { honeyMaterial } from "../components/landing/stage/honey";
import { flower, mushroom } from "../components/landing/stage/worlds";
import { dress } from "../components/hive/fitting-stage";
import { HIVE_COSMETICS } from "../lib/honey";
import { at, boat, bush, cattail, cloud, egg, ground, lantern, noise, planet, rocket, skep, sheet, smooth, sow, sunflower, tuft, WORLDS } from "./land-scenes";
import { alien, buggy, duck, hedgehog, pterosaur, rabbit, stegosaurus, triceratops } from "./land-animals";

interface Air { sky: string | null; haze?: [number, number]; sun: [color: string, power: number, x: number, y: number, z: number]; fill: [sky: string, bounce: string, power: number]; room: number; reach?: number }

const DAY: Air = { sky: "#CFEAF3", haze: [19, 48], sun: ["#FFE9C2", 2.6, -8, 11, 9], fill: ["#F4FAFF", "#DCE3CF", 0.95], room: 0.4 };

/** Draws at twice the size and shrinks, so small things keep clean edges. */
function photo(build: (scene: Group, kit: Kit) => void, camera: Camera, w: number, h: number, air: Air, only?: (scene: Group) => void) {
  const canvas = document.createElement("canvas");
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(w * 2, h * 2, false);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene();
  if (air.sky && air.haze) scene.fog = new Fog(air.sky, ...air.haze);
  scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = air.room;
  const [color, power, x, y, z] = air.sun;
  const sun = new DirectionalLight(color, power);
  sun.position.set(x, y, z).multiplyScalar(2);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(4096);
  sun.shadow.normalBias = 0.04;
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 4;
  const reach = air.reach ?? 16;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 90 });
  scene.add(sun, new HemisphereLight(...air.fill));
  const world = new Group();
  scene.add(world);
  build(world, new Kit());
  only?.(world);
  renderer.render(scene, camera);
  const s = sheet({ width: w, height: h });
  s.g.imageSmoothingQuality = "high";
  if (air.sky) {
    s.g.fillStyle = air.sky;
    s.g.fillRect(0, 0, w, h);
  }
  s.g.drawImage(canvas, 0, 0, w, h);
  renderer.dispose();
  renderer.forceContextLoss();
  return s;
}

/** Cuts away the clear edge. Returns where the cut piece sits, in % of the whole. */
function trim(s: ReturnType<typeof sheet>) {
  const { width: W, height: H } = s.c;
  const px = s.g.getImageData(0, 0, W, H).data;
  let [x0, y0, x1, y1] = [W, H, 0, 0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 6) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const cut = sheet({ width: x1 - x0 + 1, height: y1 - y0 + 1 });
  cut.g.drawImage(s.c, -x0, -y0);
  return { url: cut.c.toDataURL("image/png"), left: +((x0 / W) * 100).toFixed(2), top: +((y0 / H) * 100).toFixed(2), width: +((cut.c.width / W) * 100).toFixed(2), w: cut.c.width, h: cut.c.height };
}

/* ------------------------------------------------------------------ places */

type Plan = { air?: Partial<Air>; trees?: number; gap?: number; ground: [string, string]; blades: string[] | null; far?: (o: Object3D, kit: Kit, r: () => number) => void; near: (put: (x: number, z: number, s?: number, turn?: number) => Group, kit: Kit, scene: Group, r: () => number) => void; clear?: string; hills?: number; water?: string };

const hillNoise = noise(41);
const height = (hills: number) => (x: number, z: number) => hillNoise(x * 0.12, z * 0.12) * 0.25 * smooth(Math.hypot(x, z), 2.5, 7) + smooth(-z, 5, 22) * hills * (0.72 + 0.28 * Math.sin(x * 0.22 + 0.8)) + smooth(Math.abs(x), 5, 13) * 0.7;

const M = WORLDS.meadow, D = WORLDS.dinosaurs, X = WORLDS.space;

const meadowTrees = (o: Object3D, kit: Kit, r: () => number) => M.tall(o, kit, r, "morning");

const PLACES: Record<string, Plan> = {
  // Clover the rabbit, her friends and what fell from the oak: this is where a child counts acorns.
  meadow: {
    ground: M.ground.morning, blades: M.blades.morning, far: meadowTrees, trees: 30, gap: 5.2, hills: 3,
    near(put, kit, scene, r) {
      for (const [x, z, k] of [[-5.3, -2.4, 1.6], [5.6, -2.8, 1.5]]) M.tall(put(x, z, k), kit, r, "noon");
      skep(put(3.5, -0.9, 1.15), kit); bush(put(-3.9, -0.7, 0.9), kit, "#4FA98C", "#7CC49E"); bush(put(5.3, 0.3, 0.85), kit, "#4FA98C", "#7CC49E");
      rabbit(put(-3.1, 0.9, 0.95, -0.35), kit); rabbit(put(-4.5, 1.2, 0.6, 0.2), kit, "#D9B99C"); hedgehog(put(3.4, 1.1, 0.75, Math.PI + 0.5), kit);
      mushroom(put(4.6, 1.2, 0.85), kit, C.rose); mushroom(put(5.1, 1.5, 0.5), kit, C.rose);
      for (const [x, z, t] of [[-2.35, 1.9, 1.15], [-1.75, 1.6, -0.35], [2.3, 1.9, -1.1]]) { const o = put(x, z, 0.33); o.position.y += 0.34; o.rotation.set(0.15, 0, t); acorn(o, kit); }
      for (let i = 0; i < 34; i++) { const x = (r() - 0.5) * 12, z = 2.2 - r() * 6; if (Math.abs(x) > 1.9) flower(put(x, z, 0.5 + r() * 0.3, r()), kit, [C.rose, "#FFFFFF", C.lilac][i % 3]); }
      cloud(at(scene, -3.6, 6.9, -16, 1)); cloud(at(scene, 4.4, 7.3, -18, 1.2));
    },
  },
  garden: {
    air: { sky: "#FBEBC4", sun: ["#FFD89A", 2.7, 9, 9, 8] }, ground: M.ground.golden, blades: M.blades.golden, far: (o, kit, r) => M.tall(o, kit, r, "golden"),
    near(put, kit, _s, r) {
      for (const [x, z, s] of [[-3.1, 0, 1], [-3.9, -0.6, 1.2], [-4.7, 0.3, 1.05], [-2.5, -1.1, 1], [3.4, -0.8, 1.1], [4.3, -0.2, 1.2], [5.2, -0.9, 1]]) sunflower(put(x, z, s, 0.1), kit);
      skep(put(2.7, 0.8, 0.8), kit); rabbit(put(-2.4, 1.6, 0.6, -0.4), kit, "#D9B99C");
      for (let i = 0; i < 16; i++) { const x = (r() - 0.5) * 11, z = 2.4 - r() * 2.4; if (Math.abs(x) > 1.9) flower(put(x, z, 0.5, r()), kit, ["#FFFFFF", C.rose][i % 2]); }
    },
  },
  lagoon: {
    ground: ["#A6DCAB", "#7CC79C"], blades: M.blades.noon, hills: 0, water: "#A9D9E6", clear: M.sand,
    near(put, kit, scene, r) {
      boat(at(scene, 3.4, -0.1, -5.4, 0.95, -0.4), kit); duck(at(scene, -2.4, -0.02, -3.2, 0.62, 0.3), kit); duck(at(scene, -3.5, -0.02, -3.7, 0.38, 0.3), kit, "#FFE9A6");
      for (const [x, z] of [[-4.4, -1], [-4.9, -0.7], [-3.9, -0.8], [4.7, -0.9], [5.2, -1.2]]) cattail(put(x, z, 0.8, r()), kit, r);
      bush(put(-4.8, 0.7, 0.8), kit, "#4FA98C", "#7CC49E"); bush(put(5, 0.5, 0.9), kit, "#4FA98C", "#7CC49E");
      for (let i = 0; i < 12; i++) { const x = (r() - 0.5) * 11, z = 2.2 - r() * 1.6; if (Math.abs(x) > 1.9) flower(put(x, z, 0.5, r()), kit, ["#FFFFFF", C.rose, C.lilac][i % 3]); }
      cloud(at(scene, -4.6, 6.4, -18, 0.95)); cloud(at(scene, 6, 7, -20, 0.8));
    },
  },
  library: {
    ground: M.ground.morning, blades: M.blades.morning, far: meadowTrees,
    near(put, kit, scene, r) {
      M.tall(put(-4.4, -2, 1.35), kit, r, "noon"); M.tall(put(5.6, -3, 1.2), kit, r, "noon");
      const cover = [C.plum500, C.rose, C.teal, "#F7A98F", C.lilac];
      const book = (o: Object3D, i: number, w: number, h: number, d: number) => {
        add(o, new RoundedBoxGeometry(w, h, d, 3, 0.05), kit.mat(cover[i % 5], 0.7));
        add(o, new RoundedBoxGeometry(w * 0.95, h * 0.68, d * 0.96, 2, 0.02), kit.mat("#FFF6E3", 0.9), [w * 0.045, 0, d * 0.035]);
      };
      const pile = (x: number, z: number, list: number[], s: number) => { let y = 0.16; const o = put(x, z, s, 0.2); list.forEach((c, i) => { const b = at(o, (i % 2) * 0.1 - 0.05, y, 0, 1, (i * 0.7) % 0.6 - 0.25); book(b, c, 1.6 - i * 0.12, 0.3, 1.15); y += 0.31; }); return { o, y }; };
      const left = pile(-2.7, 0.7, [0, 1, 2, 3], 0.95); lantern(at(left.o, 0.1, left.y - 0.14, 0, 0.62), kit);
      pile(3, 0.4, [2, 4, 1], 1.05);
      const open = at(scene, 4, 0.14, 1.6, 0.75, -0.5);
      for (const s of [-1, 1]) { const page = new Group(); page.position.set(s * 0.42, 0.16, 0); page.rotation.set(0, 0, s * 0.2); open.add(page); add(page, new RoundedBoxGeometry(0.86, 0.12, 1.1, 3, 0.04), kit.mat("#FFFDF4", 0.9)); add(page, new RoundedBoxGeometry(0.92, 0.05, 1.18, 2, 0.02), kit.mat(C.plum500, 0.7), [0, -0.08, 0]); }
      cloud(at(scene, 0.4, 7, -18, 0.9));
      for (let i = 0; i < 14; i++) { const x = (r() - 0.5) * 11, z = 2.3 - r() * 1.6; if (Math.abs(x) > 2) flower(put(x, z, 0.5, r()), kit, ["#FFFFFF", C.lilac][i % 2]); }
    },
  },
  // Honey badgers dig: Moyo's own front door is in a hill.
  porch: {
    air: { sky: "#FAD9CF", sun: ["#FFC79A", 2.7, 9, 8, 9] }, ground: M.ground.sunset, blades: M.blades.sunset, far: (o, kit, r) => M.tall(o, kit, r, "sunset"),
    near(put, kit, _s, r) {
      const home = put(0, -3.4, 1, 0);
      add(home, new SphereGeometry(4.2, 64, 32), kit.mat("#9CCB8D", 1), [0, -1.35, -1.4], [1.15, 1.1, 0.9]);
      add(home, new CylinderGeometry(1.75, 1.75, 0.5, 60), kit.mat("#B97C5A", 0.9), [0, 1.35, 2], [1, 1, 1], [Math.PI / 2, 0, 0]);
      add(home, new CylinderGeometry(1.45, 1.45, 0.6, 60), kit.mat(C.plum500, 0.75), [0, 1.35, 2.02], [1, 1, 1], [Math.PI / 2, 0, 0]);
      for (const x of [-0.72, 0, 0.72]) add(home, new BoxGeometry(0.035, 2.5, 0.02), kit.mat(C.plum700, 0.8), [x, 1.35, 2.33], [1, x ? 0.86 : 1.1, 1]);
      add(home, ball(0.13, 20), kit.mat("#FFE0A3", 0.3), [0.95, 1.3, 2.42]);
      for (const s of [-1, 1]) lantern(put(s * 2.6, -0.5, 0.95), kit);
      for (const [x, z, i] of [[-3.7, 0.6, 0], [3.8, 0.6, 1], [-4.7, -0.2, 2]] as const) {
        const pot = put(x, z, 1.1); add(pot, turned([[0, 0], [0.3, 0], [0.42, 0.5], [0.46, 0.55], [0.4, 0.6]]), kit.mat("#E08F72", 0.9));
        for (const [a, b] of [[-0.14, 0.05], [0.14, 0], [0, -0.12]]) flower(at(pot, a, 0.42, b, 0.95, a * 3), kit, [C.rose, "#FFFFFF", C.lilac][i]);
      }
      for (let i = 0; i < 14; i++) { const x = (r() - 0.5) * 12, z = 2.3 - r() * 1.4; if (Math.abs(x) > 2) flower(put(x, z, 0.5, r()), kit, ["#FFFFFF", C.rose][i % 2]); }
    },
  },
  // The same blue morning, pink volcanoes and palms as the land's own shore.
  ridge: {
    air: { sky: "#D6F0E8" }, ground: D.ground.noon, blades: D.blades.noon, far: (o, kit, r) => D.tall(o, kit, r, "noon"), hills: 1.2, trees: 26, gap: 4.6,
    near(put, kit, scene, r) {
      const volcano = (x: number, z: number, k: number, rock: string, lava: string) => {
        const v = at(scene, x, -0.4, z, k);
        add(v, turned([[3.6, -0.3], [2.2, 1], [1.45, 2.3], [1.05, 3.3], [0.82, 3.42], [0.6, 3.15], [0, 3.1]]), new MeshStandardMaterial({ color: rock, roughness: 1 }));
        add(v, new TorusGeometry(0.86, 0.2, 16, 44), kit.mat(lava, 0.6), [0, 3.38, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
        for (const [a, d] of [[0.3, 0.9], [1.1, 0.6], [2, 1.05]]) add(v, new CapsuleGeometry(0.15, d, 8, 16), kit.mat(lava, 0.6), [Math.cos(a) * 1.18, 3.05 - d * 0.38, Math.sin(a) * 1.18], [1, 1, 1], [Math.sin(a) * -0.32, 0, Math.cos(a) * 0.32]);
      };
      volcano(-2.7, -13, 1.62, "#E7A6BD", "#E9707F"); volcano(7.6, -17, 1.6, "#D9A0C4", "#E9707F");
      for (const [x, y, k] of [[-2.9, 5.9, 0.42], [-2.2, 6.5, 0.6]]) cloud(at(scene, x, y, -13, k));
      triceratops(put(3.75, -0.7, 0.95, Math.PI + 0.5), kit); stegosaurus(put(-3.8, -1.2, 0.9, 0.35), kit);
      D.tall(put(-6.2, -3, 1.05), kit, r, "noon"); D.tall(put(6.3, -3.4, 1.05), kit, r, "noon");
      D.bushy(put(-5.3, 0.8, 0.6), kit, r, "noon"); D.bushy(put(5.5, 0.9, 0.6), kit, r, "noon");
      D.small(put(-2.5, 1.5, 0.72, 0.3), kit, 0); D.small(put(-3.25, 1.7, 0.58, 1), kit, 1);
      const o = at(scene, 2.5, 4.75, -5, 0.68); o.rotation.set(0.75, 0.35, 0.25); pterosaur(o, kit);
    },
  },
  // One giant planet and open ground, so Moyo is the busiest thing here.
  sky: {
    air: { sky: "#C3B1F1", haze: [22, 60] }, ground: X.ground.morning, blades: X.blades.morning, far: (o, kit, r) => X.tall(o, kit, r, "morning"), hills: 1.6, trees: 20, gap: 5,
    near(put, kit, scene, r) {
      planet(at(scene, 3.4, 5, -17, 2.2), "#F2A7C0", "#F9C9D6", "#FBE3D6"); planet(at(scene, -5.6, 7.3, -17, 0.75), "#8FD8D0", "#B4E8E1");
      rocket(put(-3.7, -1.1, 1.25, 0.3), kit); alien(put(3.1, 0.8, 0.9, -1.9), kit); alien(put(4.15, 0.2, 0.62, -1.8), kit, "#F3A9C8", "#8FE3D8"); buggy(put(5, -2.6, 0.85, -0.6), kit);
      X.bushy(put(-5.3, 0.8, 0.65), kit, r, "morning"); X.bushy(put(5.7, 0.9, 0.55), kit, r, "morning");
      const dot = new MeshStandardMaterial({ color: "#FFFFFF", emissive: "#FFFFFF", emissiveIntensity: 1, fog: false });
      for (let i = 0; i < 46; i++) add(scene, ball(0.035 + r() * 0.05, 8), dot, [(r() - 0.5) * 24, 3.6 + r() * 6.4, -20]).castShadow = false;
    },
  },
  night: {
    air: { sky: "#4A3B86", haze: [16, 44], sun: ["#C8C4FF", 1.5, 7, 10, 6], fill: ["#8D7FD6", "#3C2F72", 0.8], room: 0.14 }, ground: M.ground.twilight, blades: M.blades.twilight, far: (o, kit, r) => M.tall(o, kit, r, "twilight"),
    near(put, kit, scene, r) {
      M.tall(put(-4.7, -1.8, 1.2), kit, r, "twilight"); M.tall(put(5, -2.2, 1.15), kit, r, "twilight"); lantern(put(-2.6, 0.3, 1), kit); lantern(put(2.9, -0.7, 1), kit); bush(put(4.7, 0.7, 0.8), kit, "#3C6F78", "#4E8785");
      const glow = (c: string) => new MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, fog: false });
      add(scene, ball(1, 40), glow("#FFF1C9"), [3.4, 6.9, -15], [0.95, 0.95, 0.95]).castShadow = false;
      for (let i = 0; i < 44; i++) add(scene, ball(0.03 + r() * 0.035, 8), glow("#EDE6FF"), [(r() - 0.5) * 22, 4 + r() * 6, -16]).castShadow = false;
      for (let i = 0; i < 16; i++) add(scene, ball(0.045, 8), glow("#FFE08A"), [(r() - 0.5) * 9, 0.6 + r() * 2.4, 1.4 - r() * 3]).castShadow = false;
    },
  },
};

function pennant() {
  const s = new Shape();
  s.moveTo(0, 0.36); s.quadraticCurveTo(0.5, 0.42, 0.95, 0.06); s.quadraticCurveTo(0.5, -0.16, 0, -0.34); s.closePath();
  return new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 });
}

export function acorn(o: Object3D, kit: Kit) {
  add(o, turned([[0, -1.02], [0.06, -0.98], [0.12, -0.86], [0.42, -0.66], [0.66, -0.28], [0.72, 0.1], [0.66, 0.36], [0, 0.4]]), new MeshPhysicalMaterial({ color: "#C98258", roughness: 0.34, clearcoat: 0.6 }));
  const cap = kit.mat("#8A5A41", 0.95);
  add(o, turned([[0.72, 0.16], [0.83, 0.2], [0.86, 0.34], [0.76, 0.6], [0.5, 0.82], [0.16, 0.92], [0, 0.93]]), cap);
  for (let row = 0; row < 4; row++) for (let i = 0, n = 17 - row * 4; i < n; i++) {
    const a = ((i + (row % 2) / 2) / n) * Math.PI * 2, [r, y] = [[0.84, 0.3], [0.77, 0.52], [0.58, 0.72], [0.32, 0.86]][row];
    add(o, ball(0.13, 12), cap, [Math.cos(a) * r, y, Math.sin(a) * r], [1, 0.8, 1]);
  }
  add(o, new CapsuleGeometry(0.075, 0.26, 6, 12), kit.mat(C.bark, 0.8), [0.03, 1.08, 0], [1, 1, 1], [0, 0, -0.2]);
}

export function football(o: Object3D, kit: Kit) {
  add(o, ball(0.62, 48), kit.mat("#FFFFFF", 0.45), [0, 0.62, 0]);
  const g = (1 + Math.sqrt(5)) / 2;
  for (const [x, y, z] of [[0, 1, g], [0, -1, g], [0, 1, -g], [0, -1, -g], [1, g, 0], [-1, g, 0], [1, -g, 0], [-1, -g, 0], [g, 0, 1], [-g, 0, 1], [g, 0, -1], [-g, 0, -1]]) {
    const n = new Vector3(x, y, z).applyAxisAngle(new Vector3(1, 0.4, 0).normalize(), 0.5).normalize();
    const patch = add(o, new CylinderGeometry(0.2, 0.215, 0.05, 5), kit.mat(C.ink, 0.5), [n.x * 0.6, 0.62 + n.y * 0.6, n.z * 0.6]);
    patch.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), n);
  }
}

export const TURNS = ["meadow", "ridge", "sky"];
export const placeNames = Object.keys(PLACES);

export function place(name: string, turned: boolean) {
  const plan = PLACES[name];
  const air: Air = { ...DAY, ...plan.air };
  const camera = new PerspectiveCamera(27, 640 / 360, 0.5, 90);
  camera.position.set(turned ? 2.6 : 0, 3.5, 13.2);
  camera.lookAt(0, 2.25, 0);
  camera.updateMatrixWorld();
  const hills = plan.hills ?? 3.4;
  const lift = height(hills);
  const land = plan.water ? (x: number, z: number) => lift(x, z) - smooth(-z, 0.9, 1.8) * 1.2 + smooth(-z, 13, 17) * (1.9 + Math.sin(x * 0.3) * 0.5) : lift;
  const s = photo((scene, kit) => {
    const v = noise(12);
    const open = (x: number, z: number) => 1 - smooth(Math.hypot(x / 1.5, z - 0.7), 0.95, 1.6);
    ground(scene, [-24, 24, -26, 6], 0.16, land, (x, z, _y, _s, c) => {
      c.set(plan.ground[0]).lerp(new Color(plan.ground[1]), 0.5 + 0.5 * v(x * 0.4, z * 0.4));
      if (plan.clear) c.lerp(new Color(plan.clear), plan.water ? smooth(-z, -0.6, 0.6) : 0.4);
    });
    if (plan.water) add(scene, new PlaneGeometry(70, 40), new MeshPhysicalMaterial({ color: plan.water, roughness: 0.14, clearcoat: 0.5 }), [0, -0.12, -17], [1, 1, 1], [-Math.PI / 2, 0, 0]).castShadow = false;
    if (plan.blades) sow(scene, tuft(), 26000, 6, plan.blades, (r) => {
      const x = (r() - 0.5) * 34, z = 4.5 - r() * 22, y = land(x, z);
      if (plan.water && y < 0.02) return null;
      return r() < open(x, z) * 0.9 ? null : { x, y: y - 0.02, z, s: 0.17 + r() * 0.13 };
    });
    const r = random(17);
    const put = (x: number, z: number, k = 1, turn = 0) => at(scene, x, land(x, z) - 0.03, z, k, turn);
    if (plan.far) for (let i = 0; i < (plan.trees ?? 54); i++) { const side = (r() - 0.5) * 38, x = side + Math.sign(side) * (plan.gap ?? 0), z = -7 - r() * 15; plan.far(put(x, z, 0.85 + r() * 0.5, r() * 6), kit, r); }
    plan.near(put, kit, scene, r);
  }, camera, 640, 360, air);
  // Moyo is set down here by the page. Her shadow waits for her.
  const g = s.g;
  g.save();
  g.translate(320, 312);
  g.scale(74, 13);
  const shade = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, "rgba(42,27,77,0.42)");
  shade.addColorStop(0.55, "rgba(42,27,77,0.26)");
  shade.addColorStop(1, "rgba(42,27,77,0)");
  g.fillStyle = shade;
  g.fillRect(-1, -1, 2, 2);
  g.restore();
  return s.c.toDataURL("image/png");
}

/* ------------------------------------------------------------------ the island */

const isleNoise = noise(52);
const RIM = 5.2;
const edgeOf = (a: number) => RIM * (1 + 0.05 * Math.sin(a * 3 + 1) + 0.035 * Math.sin(a * 5));
const isle = (x: number, z: number) => isleNoise(x * 0.3, z * 0.3) * 0.12;

/** Turf laid in rings, so its edge is a clean curve that rolls over the side and hangs down in soft drips. */
function turf(scene: Object3D, kit: Kit, colors: string[]) {
  const g = new RingGeometry(0.001, 1, 320, 90).rotateX(-Math.PI / 2);
  const p = g.getAttribute("position"), v = noise(7), drip = noise(19), c = new Color(), dye = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)), t = Math.hypot(p.getX(i), p.getZ(i)), roll = Math.max(0, (t - 0.88) / 0.12);
    const k = edgeOf(a) * (roll ? 0.96 + Math.sin(Math.min(1, roll * 1.6) * Math.PI / 2) * 0.06 : (t / 0.88) * 0.96);
    const x = Math.cos(a) * k, z = Math.sin(a) * k;
    const fall = 0.44 + 0.22 * drip(Math.cos(a) * 9, Math.sin(a) * 9);
    p.setXYZ(i, x, isle(x, z) - roll * roll * fall, z);
    c.set(colors[0]).lerp(new Color(colors[1]), 0.5 + 0.5 * v(x * 0.5, z * 0.5)).toArray(dye, i * 3);
  }
  g.setAttribute("color", new BufferAttribute(dye, 3));
  g.computeVertexNormals();
  const m = kit.mat("#FFFFFF", 1).clone() as MeshStandardMaterial;
  m.vertexColors = true;
  add(scene, g, m);
}

/** Who lives on each world's island. They are there from the start. */
const NEIGHBOURS: Record<string, (put: (x: number, z: number, s?: number, turn?: number) => Group, kit: Kit, scene: Object3D) => void> = {
  meadow(put, kit) { rabbit(put(4.25, 0.1, 0.72, -0.5), kit); hedgehog(put(0.2, 3.85, 0.6, -0.4), kit); },
  dinosaurs(put, kit, scene) { triceratops(put(4.05, 0, 0.62, -0.7), kit); stegosaurus(put(0.2, 3.75, 0.42, 0.5), kit); pterosaur(at(scene, 4.35, 2.5, -3, 0.58, -0.35), kit); },
  space(put, kit, scene) { alien(put(4.2, 0.1, 0.8, -0.4), kit); buggy(put(0.1, 3.8, 0.5, 0.5), kit); planet(at(scene, 4.5, 2.9, -4, 0.42), "#F2A07C", "#F8D3B0", C.cream); },
};

const PIECES: Record<string, (put: (x: number, z: number, s?: number, turn?: number) => Group, kit: Kit) => void> = {
  hill(put, kit) {
    const o = put(2.45, -2.45, 1, -0.3);
    const step = (r: number, h: number, y: number, x: number, c: string) => { add(o, new CylinderGeometry(r, r * 1.05, h, 60), kit.mat("#C99B77", 1), [x, y + h / 2, 0]); add(o, new CylinderGeometry(r * 1.03, r * 1.03, 0.2, 60), kit.mat(c, 1), [x, y + h, 0]); add(o, new TorusGeometry(r * 0.97, 0.1, 14, 60), kit.mat(c, 1), [x, y + h, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); };
    step(1.6, 0.6, 0, 0, "#7CC98F"); step(1.12, 0.65, 0.65, 0.18, "#63B98C"); step(0.68, 0.7, 1.35, 0.3, "#4FA98C");
    add(o, new CylinderGeometry(0.045, 0.045, 1.5, 12), kit.mat(C.cream, 0.5), [0.3, 2.85, 0]); add(o, pennant(), kit.mat(C.rose, 0.7), [0.33, 3.2, 0], [0.9, 0.9, 0.9]);
  },
  stones(put, kit) {
    const o = put(-2.7, -1.5, 1, 0);
    add(o, new CylinderGeometry(1.75, 1.7, 0.12, 60), kit.mat("#F0DFB4", 1), [0, 0.02, 0], [1.05, 1, 0.8]);
    add(o, new CylinderGeometry(1.5, 1.5, 0.1, 60), new MeshPhysicalMaterial({ color: "#7FC3DA", roughness: 0.12, clearcoat: 1 }), [0, 0.06, 0], [1.05, 1, 0.8]);
    [["#8A6FD8", -1.2, 0.72], ["#E07FA8", -0.45, 1.1], ["#2BB7A3", 0.4, 1.1], ["#F2925C", 1.15, 0.74], ["#5B3A9E", 1.62, 0.1]].forEach(([c, x, z], i) => add(o, blob(0.27, 0.05), new MeshPhysicalMaterial({ color: c as string, roughness: 0.32, clearcoat: 0.8 }), [x as number, 0.2, z as number], [1.15, 0.8, 0.95], [0, i, 0]));
    cattail(at(o, -1.6, 0, -0.5, 0.75), kit, random(2)); cattail(at(o, -1.35, 0, -0.75, 0.62), kit, random(3));
  },
  flowers(put, kit) {
    // Eight, the answer the noise was hiding.
    [[-3.6, 1.1], [-2.95, 0.75], [-2.3, 1.05], [-3.25, 1.75], [-2.55, 1.85], [-1.9, 2.05], [-2.85, 2.6], [-2.15, 2.8]].forEach(([x, z], i) => flower(put(x, z, 1.25, (i % 3) * 0.3 - 0.3), kit, [C.rose, C.lilac, "#FFFFFF"][i % 3]));
  },
  jar(put, kit) {
    const o = put(2.45, 2.55, 0.62, 0);
    add(o, turned([[0, 0], [0.7, 0], [0.88, 0.1], [0.9, 0.4], [0.9, 1.6], [0.88, 1.72], [0, 1.72]], 56), honeyMaterial(), [0, 0.08, 0]);
    const glass = add(o, turned([[0, 0], [0.8, 0], [0.98, 0.12], [1, 0.5], [1, 1.5], [0.97, 1.85], [0.8, 2.08], [0.76, 2.26]], 64), new MeshPhysicalMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.26, roughness: 0.04, clearcoat: 1, depthWrite: false })); glass.renderOrder = 2;
    add(o, new CylinderGeometry(0.86, 0.93, 0.26, 48), kit.mat(C.plum500, 0.8), [0, 2.36, 0]); add(o, new TorusGeometry(0.86, 0.07, 14, 48), kit.mat(C.lilac, 0.8), [0, 2.46, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); add(o, ball(0.15, 24), kit.mat(C.lilac, 0.6), [0, 2.62, 0]);
    const shine = add(o, ball(1, 20), new MeshStandardMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.75 }), [-0.62, 1.2, 0.76], [0.06, 0.48, 0.03], [0, -0.7, 0]); shine.renderOrder = 4;
  },
};

/**
 * The island comes after the river at sunset and before the night, so it is drawn in both lights: the sun going down
 * behind it while it grows, then the moon and the lanterns once everything on it has grown.
 */
const EVENINGS = {
  sunset: { air: { sky: null, sun: ["#FFC98C", 2.9, 10, 6.5, 6], fill: ["#FFEBDD", "#E3BFB4", 0.95], room: 0.38, reach: 9 } as Air, rings: ["#FBE3C6", "#FCE8B9", "#FFD9A0"] },
  night: { air: { sky: null, sun: ["#B9B6F2", 1.5, 6, 10, 6], fill: ["#A79DE6", "#5A4A8E", 0.95], room: 0.26, reach: 9 } as Air, rings: ["#2C1F57", "#382A6B", "#46377F"] },
};
type Evening = keyof typeof EVENINGS;
const LAMPS = [[-4.35, 1.7], [-1.25, 3.95], [1, 4], [4.1, 2.45]];
/** The dinosaurs' own evening sand is the colour of the page here, so their ground leans to dry grass. */
const DRY = { ground: ["#BFC07F", "#D9BC86"], blades: ["#B9C384", "#D9B67F", "#9DB87E", "#E8C795"] };

/** The sky behind the island: flat rings around where the sun went down, with a moon and stars at night. */
function evening(s: ReturnType<typeof sheet>, time: Evening) {
  const { width: W, height: H } = s.c, g = s.g, out = sheet({ width: W, height: H });
  const dot = (x: number, y: number, r: number, c: string) => { out.g.fillStyle = c; out.g.beginPath(); out.g.arc(x, y, r, 0, Math.PI * 2); out.g.fill(); };
  EVENINGS[time].rings.forEach((c, i) => dot(W * 0.5, H * 0.45, H * [0.44, 0.35, 0.255][i], c));
  if (time === "night") {
    const r = random(8);
    for (let i = 0; i < 34; i++) { const a = r() * Math.PI, k = H * 0.42 * Math.sqrt(r()); dot(W * 0.5 + Math.cos(a) * k, H * 0.45 - Math.sin(a) * k, 1.6 + r() * 2.2, "#FFF1D2"); }
    dot(W * 0.545, H * 0.115, H * 0.052, "#FFF1D2"); dot(W * 0.538, H * 0.105, H * 0.011, "#F3DDB0"); dot(W * 0.556, H * 0.128, H * 0.008, "#F3DDB0");
  }
  out.g.drawImage(g.canvas, 0, 0);
  return out;
}

export function island() {
  const W = 1200, H = 900;
  const camera = new PerspectiveCamera(27.1, W / H, 0.5, 80);
  camera.position.set(0, 7.4, 18.4);
  camera.lookAt(0, 0.35, 0);
  camera.updateMatrixWorld();
  const put = (scene: Group) => (x: number, z: number, s = 1, turn = 0) => at(scene, x, isle(x, z) - 0.02, z, s, turn);
  const bases: Record<string, string> = {};
  for (const time of ["sunset", "night"] as const) for (const [name, w] of Object.entries(WORLDS)) {
    const late = time === "night" ? "twilight" : "sunset";
    const dry = name === "dinosaurs" && time === "sunset";
    bases[time === "night" ? `${name}-night` : name] = evening(photo((scene, kit) => {
      turf(scene, kit, dry ? DRY.ground : w.ground[late]);
      const blades = dry ? DRY.blades : w.blades[late];
      const under = new SphereGeometry(1, 160, 64, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); const q = under.getAttribute("position"); const lump = noise(3);
      for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z); const k = edgeOf(a) * 0.97 * r * (1 + lump(Math.cos(a) * 3, Math.sin(a) * 3 + y * 4) * 0.08 * smooth(-y, 0, 0.3)); q.setXYZ(i, Math.cos(a) * k, -0.2 + y * (2.7 + lump(Math.cos(a) * 2, Math.sin(a) * 2) * 0.4), Math.sin(a) * k); }
      under.computeVertexNormals();
      const soil = name === "space" ? ["#9A86DA", "#7A66BE"] : name === "dinosaurs" ? ["#D49A7E", "#B9796A"] : ["#C99B77", "#A97A5E"];
      add(scene, under, kit.mat(soil[0], 1));
      const r = random(14);
      for (let i = 0; i < 30; i++) { const a = r() * 6.28, y = -1.05 - r() * 1.1, k = edgeOf(a) * Math.sqrt(Math.max(0, 1 - ((y + 0.2) / 2.7) ** 2)) * 0.96; add(scene, blob(0.14 + r() * 0.2, 0.14, 3), kit.mat(i % 2 ? soil[1] : w.sand, 1), [Math.cos(a) * k, y, Math.sin(a) * k], [1.2, 0.8, 1]); }
      sow(scene, tuft(), 17000, 6, blades, (rr) => { const a = rr() * 6.28, k = Math.sqrt(rr()) * edgeOf(a) * 0.985; const x = Math.cos(a) * k, z = Math.sin(a) * k; return Math.hypot(x / 1.3, z - 1.1) < 0.8 ? null : { x, y: isle(x, z) - 0.02, z, s: 0.13 + rr() * 0.12 }; });
      const on = put(scene);
      w.tall(on(-1.9, -3.9, 1.05, 1), kit, random(5), late); w.tall(on(-4.1, -2.3, 0.75, 2), kit, random(9), late);
      for (const [x, z] of LAMPS) {
        const o = on(x, z, 0.62);
        lantern(o, kit);
        const bulb = o.children[1] as Mesh<SphereGeometry, MeshStandardMaterial>;
        if (time === "sunset") bulb.material.emissiveIntensity = 0.1;
        else { const glow = new PointLight("#FFC56E", 9, 4.2, 1.6); glow.position.set(0, 1.7, 0.5); o.add(glow); }
      }
      for (let i = 0; i < 9; i++) w.bloom(on([-1.3, 0.1, 2, -0.6, 4.3, -4.5, 2.2, -1.5, -4.2][i], [3.9, 4.4, 3.9, 3.3, 1.7, 0.3, 3.2, 4.4, 1.5][i], 0.55, i), kit, i);
      NEIGHBOURS[name](on, kit, scene);
      // Moyo is a picture set down by the page. This stands in for her, unseen, so the sun gives her a shadow.
      const unseen = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });
      add(scene, new SphereGeometry(0.95, 32, 24), unseen, [0, 0.75, 1.1]); add(scene, new SphereGeometry(0.95, 32, 24), unseen, [0, 1.9, 1.1]);
    }, camera, W, H, EVENINGS[time].air), time).c.toDataURL("image/png");
  }
  const pieces: Record<string, ReturnType<typeof trim>> = {};
  for (const time of ["sunset", "night"] as const) for (const [name, build] of Object.entries(PIECES)) {
    pieces[time === "night" ? `${name}-night` : name] = trim(photo((scene, kit) => {
      build(put(scene), kit);
      const floor = add(scene, new PlaneGeometry(9, 9), new ShadowMaterial({ color: "#3B2A5C", opacity: 0.3 }), [0, 0.03, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]);
      floor.castShadow = false;
    }, camera, W, H, EVENINGS[time].air));
  }
  const foot = new Vector3(0, 0, 1.75).project(camera);
  return { bases, pieces, moyo: { left: +(((foot.x + 1) / 2) * 100).toFixed(2), bottom: +(((1 + foot.y) / 2) * 100).toFixed(2) } };
}

/* ------------------------------------------------------------------ small things on a clear ground */

const STUDIO: Air = { sky: null, sun: ["#FFF1DA", 2.5, -5, 9, 8], fill: ["#FFFFFF", "#E5DDF6", 1.1], room: 0.5, reach: 5 };

function small(build: (o: Group, kit: Kit) => void, size: number, tilt = 0.3, turn = 0.35, only?: (o: Group) => void) {
  // Measured first, then framed, so every item fills its picture.
  const probe = new Group();
  build(probe, new Kit());
  only?.(probe);
  probe.updateMatrixWorld(true);
  const box = new Box3();
  probe.traverseVisible((o) => { if (o instanceof Mesh) box.expandByObject(o); });
  const mid = box.getCenter(new Vector3());
  const r = box.getSize(new Vector3()).length() * 0.54;
  const camera = new OrthographicCamera(-r, r, r, -r, 0.1, 60);
  camera.position.set(mid.x + Math.sin(turn) * 20 * Math.cos(tilt), mid.y + Math.sin(tilt) * 20, mid.z + Math.cos(turn) * 20 * Math.cos(tilt));
  camera.lookAt(mid);
  camera.updateMatrixWorld();
  const cut = trim(photo(build, camera, size, size, STUDIO, only));
  return cut.url;
}

export const counters = () => ({
  dinosaur: small((o, kit) => triceratops(o, kit), 260, 0.2, 0.7),
  rocket: small((o, kit) => rocket(o, kit), 260, 0.15, 0.4),
  egg: small((o, kit) => egg(o, kit, "#8A6FD8"), 260, 0.15, 0.3),
  coin: small((o, kit) => {
    const metal = new MeshPhysicalMaterial({ color: "#D98A63", roughness: 0.32, metalness: 0.25, clearcoat: 0.6 });
    const g = at(o, 0, 0, 0); g.rotation.set(Math.PI / 2, 0, 0);
    add(g, new CylinderGeometry(1, 1, 0.2, 72), metal); add(g, new TorusGeometry(0.94, 0.11, 18, 72), metal, [0, 0.07, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    add(o, star(0.44, 0.06), kit.mat("#FBC9AE", 0.45), [0, 0, 0.12]);
  }, 260, 0.12, 0.3),
  "fossil stone": small((o, kit) => {
    add(o, blob(1, 0.07), kit.mat("#C9A48E", 1), [0, 0, 0], [1.1, 0.95, 0.55]);
    const line = Array.from({ length: 60 }, (_, i) => { const a = i * 0.23, k = 0.62 * (1 - i / 66); return new Vector3(Math.cos(a) * k, Math.sin(a) * k, 0.5 + (0.62 - k) * 0.12); });
    add(o, new TubeGeometry(new CatmullRomCurve3(line), 160, 0.075, 12), kit.mat("#FFF3E0", 0.8));
  }, 260, 0.12, 0.3),
  football: small((o, kit) => football(o, kit), 260),
  acorn: small((o, kit) => acorn(o, kit), 260, 0.18, 0.4),
  star: small((o) => { add(o, star(1, 0.3), new MeshPhysicalMaterial({ color: "#8A6FD8", roughness: 0.35, clearcoat: 0.7 })); }, 260, 0.15, 0.3),
  block: small((o) => { add(o, new RoundedBoxGeometry(1, 1, 1, 6, 0.13), new MeshPhysicalMaterial({ color: "#F0957F", roughness: 0.45, clearcoat: 0.4 })); }, 240, 0.42, 0.55),
  rod: small((o) => { for (let i = 0; i < 10; i++) add(o, new RoundedBoxGeometry(1, 0.98, 1, 6, 0.13), new MeshPhysicalMaterial({ color: "#7C5CC4", roughness: 0.45, clearcoat: 0.4 }), [0, i, 0]); }, 900, 0.42, 0.55),
});

/** What First Steps names, spells and reads. Each one is a single plain thing, so a child gives it the name we do. */
export const words = () => {
  const leaf = (o: Object3D, x: number, y: number, turn: number, s = 1) => add(o, ball(0.3, 24), gloss("#4FA567"), [x, y, 0], [1.15 * s, 0.42 * s, 0.16 * s], [0, 0, turn]);
  const stem = (o: Object3D, kit: Kit, y: number, tall: number) => add(o, new CapsuleGeometry(0.055, tall, 6, 12), kit.mat(C.bark, 0.8), [0, y, 0], [1, 1, 1], [0, 0, -0.18]);
  const legs = (o: Object3D, kit: Kit, x: number, z: number, tall: number) => { for (const a of [-1, 1]) for (const b of [-1, 1]) add(o, new CapsuleGeometry(0.1, tall, 8, 20), kit.mat("#B9794F", 0.7), [a * x, tall / 2, b * z]); };
  return {
    apple: small((o, kit) => {
      add(o, turned([[0, -0.78], [0.2, -0.88], [0.46, -0.84], [0.8, -0.46], [0.98, 0.1], [0.9, 0.56], [0.58, 0.84], [0.26, 0.82], [0.08, 0.66], [0, 0.6]]), gloss("#D8434E"));
      stem(o, kit, 0.92, 0.36); leaf(o, 0.34, 1.12, 0.45);
    }, 260, 0.2, 0.3),
    ant: small((o, kit) => {
      const body = gloss("#7A3B2E"), leg = kit.mat("#5A2A22", 0.7);
      add(o, ball(0.5, 40), body, [-0.98, 0.66, 0], [1.25, 0.95, 0.95]); add(o, ball(0.33, 32), body, [-0.12, 0.62, 0], [1.2, 0.9, 0.9]); add(o, ball(0.42, 40), body, [0.66, 0.8, 0]);
      for (const z of [-1, 1]) {
        for (const x of [-0.4, -0.1, 0.2]) {
          const from = new Vector3(x, 0.6, z * 0.2), knee = new Vector3(x * 1.9, 0.78, z * 0.62), foot = new Vector3(x * 2.6, 0, z * 0.95);
          add(o, new TubeGeometry(new CatmullRomCurve3([from, knee, foot]), 24, 0.055, 10), leg);
        }
        add(o, new TubeGeometry(new CatmullRomCurve3([new Vector3(0.82, 1.12, z * 0.14), new Vector3(1.02, 1.5, z * 0.24), new Vector3(1.38, 1.6, z * 0.34)]), 24, 0.04, 10), leg);
        add(o, ball(0.075, 16), leg, [1.38, 1.6, z * 0.34]);
        add(o, ball(0.115, 24), kit.mat("#FFFFFF", 0.3), [0.98, 0.9, z * 0.2]); add(o, ball(0.065, 20), kit.mat(C.ink, 0.3), [1.07, 0.91, z * 0.22]);
      }
    }, 260, 0.16, 0.45),
    moon: small((o) => {
      const s = new Shape();
      s.absarc(0, 0, 1, 0.915, Math.PI * 2 - 0.915, false); s.absarc(0.5, 0, 0.8, Math.PI * 2 - 1.433, 1.433, true); s.closePath();
      const g = new ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.12, bevelSegments: 10, curveSegments: 60 });
      add(o, g, gloss("#F7D774"), [0, 0, 0], [1, 1, 1], [0, 0, 0.35]);
    }, 260, 0.1, 0.25),
    mango: small((o, kit) => {
      const skin = new SphereGeometry(1, 72, 48), q = skin.getAttribute("position"), tint = new Float32Array(q.count * 3), low = new Color("#F2A02C"), high = new Color("#D9503C"), c = new Color();
      for (let i = 0; i < q.count; i++) {
        const x = q.getX(i), y = q.getY(i), z = q.getZ(i);
        q.setXYZ(i, x * (0.86 - y * 0.1) + (y < 0 ? y * y * 0.34 : 0), y * 1.18, z * 0.76);
        c.copy(low).lerp(high, smooth(y - x * 0.5, 0.1, 1.2)).toArray(tint, i * 3);
      }
      skin.setAttribute("color", new BufferAttribute(tint, 3)); skin.computeVertexNormals();
      add(o, skin, new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.45 }), [0, 0, 0], [1, 1, 1], [0, 0, -0.3]);
      const top = at(o, 0.36, 1.08, 0); stem(top, kit, 0.08, 0.2); leaf(top, 0.34, 0.2, 0.2, 1.25);
    }, 260, 0.15, 0.25),
    // A woven mat, one end still rolled. The roll is what says "mat": flat stripes read as only stripes.
    mat: small((o, kit) => {
      const straw = kit.mat("#E8B96A", 0.95), shade = kit.mat("#CF9648", 0.95), band = kit.mat("#7C5CC4", 0.95), edge = kit.mat("#8A5A41", 0.95);
      for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) add(o, new RoundedBoxGeometry(0.24, 0.09, 0.24, 2, 0.035), i === 1 || i === 8 ? band : (i + j) % 2 ? shade : straw, [-1.44 + i * 0.24, 0, (j - 3) * 0.24]);
      for (let j = 0; j < 11; j++) add(o, new CapsuleGeometry(0.035, 0.18, 4, 8), straw, [-1.68, 0, (j - 5) * 0.155], [1, 1, 1], [0, 0, Math.PI / 2]);
      const x = 1.18, y = 0.4, side: [number, number, number] = [Math.PI / 2, 0, 0];
      add(o, new CylinderGeometry(0.45, 0.45, 1.68, 48), straw, [x, y, 0], [1, 1, 1], side);
      add(o, new CylinderGeometry(0.465, 0.465, 0.24, 48), band, [x, y, -0.48], [1, 1, 1], side);
      add(o, new CylinderGeometry(0.465, 0.465, 0.24, 48), band, [x, y, 0.48], [1, 1, 1], side);
      const spiral = Array.from({ length: 90 }, (_, i) => { const t = i / 89, a = -Math.PI / 2 - t * Math.PI * 4.6, r = 0.43 - t * 0.36; return new Vector3(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.85); });
      add(o, new TubeGeometry(new CatmullRomCurve3(spiral), 200, 0.04, 10), edge);
    }, 260, 0.55, -0.5),
    sun: small((o) => {
      add(o, ball(0.72, 56), gloss("#FFC23C"), [0, 0, 0], [1, 1, 0.55]);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; add(o, new CapsuleGeometry(0.1, i % 2 ? 0.2 : 0.34, 8, 20), gloss("#F59A2B"), [Math.cos(a) * 1.08, Math.sin(a) * 1.08, 0], [1, 1, 1], [0, 0, a - Math.PI / 2]); }
    }, 260, 0.08, 0.2),
    tomato: small((o, kit) => {
      add(o, turned([[0, -0.62], [0.3, -0.66], [0.74, -0.46], [0.98, -0.02], [0.92, 0.36], [0.6, 0.62], [0.24, 0.62], [0, 0.52]]), gloss("#E5432F"));
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; add(o, ball(0.26, 20), gloss("#4FA567"), [Math.cos(a) * 0.28, 0.65, Math.sin(a) * 0.28], [1.25, 0.2, 0.42], [0, -a, 0]); }
      stem(o, kit, 0.8, 0.2);
    }, 260, 0.38, 0.3),
    tent: small((o, kit) => {
      const s = new Shape(); s.moveTo(-1.1, 0); s.lineTo(0, 1.55); s.lineTo(1.1, 0); s.closePath();
      add(o, new ExtrudeGeometry(s, { depth: 2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 5 }), gloss("#F0957F"), [0, 0, -1]);
      const door = new Shape(); door.moveTo(-0.46, 0); door.lineTo(0, 1.12); door.lineTo(0.46, 0); door.closePath();
      add(o, new ExtrudeGeometry(door, { depth: 0.04, bevelEnabled: false }), kit.mat("#4A2E7A", 0.9), [0, 0, 1.04]);
      for (const x of [-1, 1]) add(o, new CapsuleGeometry(0.045, 0.3, 6, 12), kit.mat(C.bark, 0.8), [x * 1.28, 0.12, 1], [1, 1, 1], [0, 0, x * 0.4]);
      add(o, ball(0.1, 20), gloss("#FFC23C"), [0, 1.66, 1]);
    }, 260, 0.2, 0.55),
    table: small((o, kit) => { add(o, new RoundedBoxGeometry(2.5, 0.2, 1.5, 6, 0.09), kit.mat("#D39A6A", 0.6), [0, 1.32, 0]); legs(o, kit, 1.02, 0.55, 1.1); }, 260, 0.28, 0.5),
    stool: small((o, kit) => { add(o, new CylinderGeometry(0.85, 0.85, 0.2, 60), kit.mat("#D39A6A", 0.6), [0, 0.8, 0]); add(o, new TorusGeometry(0.83, 0.1, 16, 60), kit.mat("#D39A6A", 0.6), [0, 0.8, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); legs(o, kit, 0.5, 0.5, 0.62); }, 260, 0.22, 0.4),
  };
};

export function shelf() {
  const none = { equippedHat: null, equippedGlasses: null, equippedScarf: null, equippedPet: null, equippedDecor: null };
  const slot = { hat: "equippedHat", glasses: "equippedGlasses", scarf: "equippedScarf", pet: "equippedPet", decor: "equippedDecor" } as const;
  return Object.fromEntries(HIVE_COSMETICS.map((c) => {
    const build = (o: Group) => {
      const { stage } = dress({ ...none, [slot[c.category as keyof typeof slot]]: c.id }, 1);
      stage.updateMatrixWorld(true);
      const item = stage.getObjectByName(c.id)!;
      const m = item.matrixWorld.clone();
      item.removeFromParent();
      item.matrixAutoUpdate = false;
      item.matrix.copy(m);
      o.add(item);
    };
    return [c.id, small(build, 320, c.category === "glasses" ? 0.12 : 0.22, c.category === "pet" ? -0.35 : 0.3)];
  }));
}

/* ------------------------------------------------------------------ the learning path */

/** A small island to stand a level on, one per world. The page sets the level's own thing, or Moyo, on its middle. */
export const trailBases = () => Object.fromEntries(Object.entries(WORLDS).map(([name, w]) => {
  // Drawn on a 540 by 375 picture with room above it for a tree.
  const W = 540, FULL = 375, UP = 145, H = FULL + UP, wide = 2.5;
  const camera = new PerspectiveCamera(17.4, W / FULL, 0.5, 60);
  camera.setViewOffset(W, FULL, 0, -UP, W, H);
  camera.position.set(0, 5, 12.4);
  camera.lookAt(0, -0.45, 0);
  camera.updateMatrixWorld();
  const s = photo((scene, kit) => {
    const edge = (a: number) => wide * (1 + 0.05 * Math.sin(a * 3 + 1));
    const top = (x: number, z: number) => -smooth(Math.hypot(x, z) / edge(Math.atan2(z, x)), 0.8, 1.02) * 0.3;
    const disc = new CylinderGeometry(1, 1, 0.5, 72, 1);
    const soil = name === "space" ? ["#9A86DA", "#7A66BE"] : name === "dinosaurs" ? ["#D49A7E", "#B9796A"] : ["#C99B77", "#A97A5E"];
    add(scene, disc, kit.mat(w.ground.morning[0], 1), [0, -0.27, 0], [wide * 0.98, 1, wide * 0.98]);
    const under = new SphereGeometry(1, 72, 32, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), q = under.getAttribute("position"), lump = noise(4);
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), k = wide * 0.97 * (1 + lump(Math.atan2(z, x) * 2.4, y * 6) * 0.1 * smooth(-y, 0, 0.3)); q.setXYZ(i, x * k, -0.42 + y * 1.35, z * k); }
    under.computeVertexNormals();
    add(scene, under, kit.mat(soil[0], 1));
    const r = random(6);
    for (let i = 0; i < 16; i++) { const a = r() * 6.28, y = -0.6 - r() * 0.6; add(scene, blob(0.12 + r() * 0.16, 0.14, 3), kit.mat(i % 2 ? soil[1] : w.sand, 1), [Math.cos(a) * wide * 0.9 * (1 + (y + 0.42) * 0.3), y, Math.sin(a) * wide * 0.9 * (1 + (y + 0.42) * 0.3)]); }
    sow(scene, tuft(), 5200, 6, w.blades.morning, (rr) => { const a = rr() * 6.28, k = Math.sqrt(rr()) * edge(a); const x = Math.cos(a) * k, z = Math.sin(a) * k; return rr() < 1.5 - Math.hypot(x / 1.25, z) ? null : { x, y: top(x, z) - 0.02, z, s: 0.14 + rr() * 0.1 }; });
    for (const [i, x, z] of [[0, -1.95, 0.75], [1, 1.95, 0.6], [2, -1.6, -1.2], [3, 1.5, -1.35]]) w.bloom(at(scene, x, top(x, z), z, 0.42, i), kit, i);
    w.tall(at(scene, -1.75, top(-1.75, -0.7), -0.7, 0.42, 1), kit, random(5), "morning");
  }, camera, W, H, { ...STUDIO, reach: 4 });
  const middle = new Vector3(0, 0, 0.1).project(camera);
  const g = s.g; g.save(); g.translate(W / 2, ((1 - middle.y) / 2) * H); g.scale(126, 39);
  const shade = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, "rgba(42,27,77,0.26)"); shade.addColorStop(0.6, "rgba(42,27,77,0.13)"); shade.addColorStop(1, "rgba(42,27,77,0)");
  g.fillStyle = shade; g.fillRect(-1, -1, 2, 2); g.restore();
  return [name, s.c.toDataURL("image/png")];
}));

const gloss = (color: string) => new MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 0.5 });
/** Round letters, the shapes a child is taught to write. */
const LETTERS: Record<string, (o: Group) => void> = {
  a(o) { const m = gloss("#FFF6E6"); add(o, new TorusGeometry(0.21, 0.075, 16, 40), m); add(o, new CapsuleGeometry(0.075, 0.42, 8, 20), m, [0.21, 0, 0]); },
  c(o) { const m = gloss("#FFF6E6"); add(o, new TorusGeometry(0.22, 0.075, 16, 40, Math.PI * 1.5), m, [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 4]); for (const s of [-1, 1]) add(o, ball(0.075, 16), m, [0.156, s * 0.156, 0]); },
  t(o) { const m = gloss("#FFF6E6"); add(o, new CapsuleGeometry(0.075, 0.5, 8, 20), m); add(o, new CapsuleGeometry(0.07, 0.24, 8, 20), m, [0, 0.12, 0], [1, 1, 1], [0, 0, Math.PI / 2]); },
};
const letterBlock = (o: Group, letter: string, color: string, x: number, y: number, turn: number, s = 1) => {
  const g = at(o, x, y, 0, s, turn);
  add(g, new RoundedBoxGeometry(1, 1, 1, 6, 0.14), gloss(color));
  LETTERS[letter](at(g, 0, 0, 0.5));
};

/** What each level is about, to stand on its island. */
export const trailThings = () => ({
  s1: small((o, kit) => {
    for (const x of [-1.15, 1.15]) add(o, new CapsuleGeometry(0.12, 1.9, 8, 24), kit.mat(C.bark, 0.6), [x, 1.05, 0]);
    add(o, new RoundedBoxGeometry(2.75, 0.24, 0.7, 5, 0.1), kit.mat(C.bark, 0.6), [0, 0, 0]);
    ["#E07FA8", "#2BB7A3", "#8A6FD8"].forEach((c, row) => {
      const y = 0.52 + row * 0.56;
      add(o, new CylinderGeometry(0.04, 0.04, 2.3, 12), kit.mat("#F3E4D3", 0.5), [0, y, 0], [1, 1, 1], [0, 0, Math.PI / 2]);
      for (let i = 0; i < 4; i++) add(o, ball(0.23, 28), gloss(c), [i < 3 - row ? -0.84 + i * 0.42 : 0.84 - (3 - i) * 0.42, y, 0], [0.86, 1, 1]);
    });
  }, 300, 0.2, 0.3),
  s2: small((o, kit) => {
    const metal = new MeshPhysicalMaterial({ color: "#D98A63", roughness: 0.32, metalness: 0.25, clearcoat: 0.6 });
    const coin = (x: number, y: number, z: number, rot: [number, number, number]) => { const g = at(o, x, y, z); g.rotation.set(...rot); add(g, new CylinderGeometry(0.62, 0.62, 0.17, 60), metal); add(g, new TorusGeometry(0.58, 0.085, 14, 60), metal, [0, 0.05, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); add(g, star(0.27, 0.05), kit.mat("#FBC9AE", 0.45), [0, 0.11, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); };
    for (let i = 0; i < 5; i++) coin(-0.45 + (i % 2) * 0.05, i * 0.22, 0, [0, i, 0]);
    for (let i = 0; i < 2; i++) coin(0.95, i * 0.22, 0.1, [0, i, 0]);
    coin(0.42, 0.56, 0.68, [Math.PI / 2 - 0.25, 0, 0]);
  }, 300, 0.32, 0.25),
  s3: small((o, kit) => {
    [[-0.44, 0], [0, 0], [0.44, 0], [-0.22, 0.38], [0.22, 0.38], [-0.22, -0.38], [0.22, -0.38], [0.6, 0.36], [-0.6, 0.36], [0, 0.72]].forEach(([x, z]) => { add(o, new CapsuleGeometry(0.2, 1.7, 8, 24), gloss("#8A6FD8"), [x, 1.05, z]); });
    add(o, new TorusGeometry(0.76, 0.13, 16, 60), kit.mat("#E07FA8", 0.7), [0, 1.05, 0.15], [1.04, 0.86, 1.3], [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) add(o, ball(1, 20), kit.mat("#E07FA8", 0.7), [s * 0.2, 1.08, 0.92], [0.2, 0.14, 0.08], [0, 0, s * 0.4]);
    add(o, new CapsuleGeometry(0.2, 1.1, 8, 24), gloss("#F0957F"), [1.2, 0.6, 0.5], [1, 1, 1], [0, 0, -0.25]);
  }, 300, 0.25, 0.25),
  s4: small((o) => {
    add(o, new RoundedBoxGeometry(1, 1, 1, 6, 0.1), gloss("#2BB7A3"), [-0.62, 0.5, 0], [1, 1, 1], [0, 0.3, 0]);
    add(o, new CylinderGeometry(0.02, 0.62, 1, 4), gloss("#E07FA8"), [-0.62, 1.52, 0], [1, 1, 1], [0, 1.1, 0]);
    add(o, ball(0.56, 40), gloss("#8A6FD8"), [0.6, 0.56, 0.25]);
  }, 300, 0.22, 0.2),
  r1: small((o) => letterBlock(o, "a", "#8A6FD8", 0, 0, -0.3), 300, 0.25, 0.1),
  r2: small((o) => { letterBlock(o, "c", "#E07FA8", -1.06, 0, 0.12); letterBlock(o, "a", "#8A6FD8", 0, 0, -0.06); letterBlock(o, "t", "#2BA79A", 1.06, 0, -0.14); }, 340, 0.22, 0.12),
  r3: small((o) => {
    // Two speech bubbles that match, as two words that rhyme do.
    for (const [x, y, z, c, s] of [[-0.55, 0.75, -0.2, "#2BA79A", -1], [0.5, 0.2, 0.25, "#E07FA8", 1]] as const) {
      const g = at(o, x, y, z);
      add(g, new RoundedBoxGeometry(1.5, 1, 0.42, 8, 0.2), gloss(c));
      add(g, new CylinderGeometry(0.2, 0.02, 0.5, 24), gloss(c), [s * 0.34, -0.62, 0], [1, 1, 0.8], [0, 0, s * 0.35]);
      for (const d of [-0.36, 0, 0.36]) add(g, ball(0.115, 20), gloss("#FFF6E6"), [d, 0, 0.21]);
    }
  }, 300, 0.12, 0.2),
  r4: small((o, kit) => {
    for (const s of [-1, 1]) {
      const g = at(o, 0, 0, 0); g.rotation.set(0, 0, s * 0.2);
      add(g, new RoundedBoxGeometry(1.3, 0.1, 1.7, 4, 0.04), kit.mat("#5B3A9E", 0.6), [s * 0.66, -0.08, 0]);
      add(g, new RoundedBoxGeometry(1.2, 0.18, 1.56, 5, 0.06), kit.mat("#FFF8EA", 0.9), [s * 0.62, 0.05, 0]);
      for (let i = 0; i < 4; i++) add(g, new RoundedBoxGeometry(i === 3 ? 0.5 : 0.86, 0.04, 0.1, 3, 0.02), kit.mat(["#8A6FD8", "#E07FA8"][i % 2], 0.6), [s * 0.62 - (i === 3 ? 0.18 : 0), 0.15, -0.5 + i * 0.32]);
    }
  }, 320, 0.75, 0.2),
});
