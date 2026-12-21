/**
 * One day in each of Moyo's three worlds: morning, noon, golden hour, sunset and twilight, between the hero and the
 * night footer. The sun crosses from left to right as you scroll. These are the landing page's scenery, as whole 3D scenes: ground, water, sunlight and shadow. scripts/land-stills.mjs opens
 * this in a browser and saves each scene as a picture, so a visitor's phone never runs any of it.
 *
 * Every picture starts clear at the top (the section above shows through as sky) and fades out at the bottom into
 * the section below. Far things are hazed towards that same sky colour, so nothing has an edge.
 */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DirectionalLight, Fog, Group, HemisphereLight,
  InstancedMesh, MathUtils, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, Object3D, PCFSoftShadowMap, PerspectiveCamera,
  Plane, PlaneGeometry, PMREMGenerator, Quaternion, Scene, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, WebGLRenderer,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { add, ball, blob, C, Kit, random, star, turned } from "../components/landing/stage/kit";
import { dino, flower, mushroom, palm, tree } from "../components/landing/stage/worlds";
import { alien, buggy, duck, hedgehog, pterosaur, rabbit, stegosaurus, triceratops } from "./land-animals";

type Height = (x: number, z: number) => number;
type Paint = (x: number, z: number, y: number, slope: number, out: Color) => void;
type Size = { width: number; height: number };

export const smooth = MathUtils.smoothstep;
const mixed = (a: string, b: string, t: number, out: Color) => out.set(a).lerp(tmp.set(b), MathUtils.clamp(t, 0, 1));
const tmp = new Color();

/** Soft rolling noise from -1 to 1. */
export function noise(seed: number) {
  const r = random(seed);
  const waves = Array.from({ length: 7 }, (_, i) => {
    const a = r() * Math.PI * 2;
    const f = 0.6 + i * 0.42;
    return { x: Math.cos(a) * f, z: Math.sin(a) * f, p: r() * 6.28, k: 1 / (1 + i * 0.55) };
  });
  const total = waves.reduce((n, w) => n + w.k, 0);
  return (x: number, z: number) => waves.reduce((n, w) => n + w.k * Math.sin(x * w.x + z * w.z + w.p), 0) / total;
}

export function ground(scene: Object3D, box: [number, number, number, number], step: number, height: Height, paint: Paint) {
  const [x0, x1, z0, z1] = box;
  const geo = new PlaneGeometry(x1 - x0, z1 - z0, Math.round((x1 - x0) / step), Math.round((z1 - z0) / step));
  geo.rotateX(-Math.PI / 2);
  geo.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = geo.getAttribute("position");
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  const n = geo.getAttribute("normal");
  const colors = new Float32Array(p.count * 3);
  const c = new Color();
  for (let i = 0; i < p.count; i++) {
    paint(p.getX(i), p.getZ(i), p.getY(i), 1 - n.getY(i), c);
    c.toArray(colors, i * 3);
  }
  geo.setAttribute("color", new BufferAttribute(colors, 3));
  const mesh = new Mesh(geo, new MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
}

/** Many copies of one small plant. `place` returns null to leave a spot bare. */
export function sow(scene: Object3D, geo: BufferGeometry, count: number, seed: number, colors: string[], place: (r: () => number) => { x: number; y: number; z: number; s: number; lean?: number; dim?: number } | null, shadow = true) {
  const r = random(seed);
  const mesh = new InstancedMesh(geo, new MeshStandardMaterial({ roughness: 1, vertexColors: Boolean(geo.getAttribute("color")), side: 2 }), count);
  const m = new Matrix4(), q = new Quaternion(), tilt = new Quaternion(), up = new Vector3(0, 1, 0), side = new Vector3(0, 0, 1), c = new Color();
  let n = 0;
  for (let i = 0; i < count * 4 && n < count; i++) {
    const at = place(r);
    if (!at) continue;
    q.setFromAxisAngle(up, r() * 6.28).premultiply(tilt.setFromAxisAngle(side, (at.lean ?? 0) + (r() - 0.5) * 0.45));
    m.compose(new Vector3(at.x, at.y, at.z), q, new Vector3(at.s, at.s * (0.75 + r() * 0.5), at.s));
    mesh.setMatrixAt(n, m);
    mesh.setColorAt(n, c.set(colors[Math.floor(r() * colors.length)]).offsetHSL(0, 0, (r() - 0.5) * 0.05).lerp(tmp.set("#2A1E58"), at.dim ?? 0));
    n++;
  }
  mesh.count = n;
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
}

/** One tuft: five bent blades. */
export function tuft() {
  const blades = [-0.5, -0.22, 0.05, 0.3, 0.55].map((lean, i) => {
    const h = 0.75 + (i % 3) * 0.18;
    const g = new ConeGeometry(0.05, h, 4, 4);
    g.translate(0, h / 2, 0);
    const p = g.getAttribute("position");
    for (let k = 0; k < p.count; k++) {
      const y = p.getY(k);
      p.setX(k, p.getX(k) + lean * y * y);
      p.setZ(k, p.getZ(k) + (i % 2 ? 0.1 : -0.1) * y);
    }
    // Lit from above, like the ground it grows from, so a lawn reads as one soft surface.
    const n = g.getAttribute("normal");
    for (let k = 0; k < n.count; k++) n.setXYZ(k, n.getX(k) * 0.35, 1, n.getZ(k) * 0.35);
    return g;
  });
  return mergeGeometries(blades);
}

function painted(g: BufferGeometry, color: string) {
  const c = new Color(color);
  const count = g.getAttribute("position").count;
  g.setAttribute("color", new BufferAttribute(Float32Array.from({ length: count * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3));
  return g.index ? g.toNonIndexed() : g;
}

/** A stalk with a fat ear, light at the tip. */
function wheat([stalk, low, high]: string[]) {
  const parts = [painted(new CylinderGeometry(0.016, 0.022, 1, 5).translate(0, 0.5, 0), stalk)];
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) {
    const g = new SphereGeometry(1, 7, 5);
    g.scale(0.055, 0.09, 0.05);
    g.rotateZ(s * -0.45);
    parts.push(painted(g.translate(s * 0.045, 0.95 + k * 0.085, 0), k > 2 ? high : low));
  }
  return mergeGeometries(parts);
}

export const at = (g: Object3D, x: number, y: number, z: number, s = 1, ry = 0) => {
  const o = new Group();
  o.position.set(x, y, z);
  o.scale.setScalar(s);
  o.rotation.y = ry;
  g.add(o);
  return o;
};

export function pine(o: Object3D, kit: Kit, dark: string, light: string) {
  add(o, new CylinderGeometry(0.12, 0.17, 0.8, 10), kit.mat(C.bark, 0.9), [0, 0.3, 0]);
  [[1, 1.15, 0.5], [0.84, 1.1, 1.1], [0.64, 1, 1.7], [0.42, 0.85, 2.25]].forEach(([r, h, y], i) => {
    const geo = turned([[0, -0.05], [r * 0.7, -0.05], [r, 0.03], [r * 0.84, 0.2], [r * 0.38, h * 0.65], [0.04, h], [0, h + 0.02]], 26);
    const p = geo.getAttribute("position");
    for (let n = 0; n < p.count; n++) {
      const a = Math.atan2(p.getZ(n), p.getX(n));
      const k = 1 + 0.07 * Math.sin(a * 7 + i * 2);
      p.setXYZ(n, p.getX(n) * k, p.getY(n) - 0.05 * Math.max(0, Math.sin(a * 7 + i * 2)), p.getZ(n) * k);
    }
    geo.computeVertexNormals();
    add(o, geo, kit.mat(i % 2 ? light : dark, 1), [0, y, 0]);
  });
}

export function bush(o: Object3D, kit: Kit, dark: string, light: string) {
  for (const [x, y, z, r, c] of [[0, 0.42, 0, 0.62, dark], [-0.66, 0.26, 0.15, 0.42, light], [0.68, 0.28, 0.1, 0.46, light]] as const) add(o, blob(r, 0.14), kit.mat(c, 1), [x, y, z]);
}

export function cloud(o: Object3D) {
  const white = new MeshStandardMaterial({ color: "#FFFFFF", roughness: 1, fog: false, emissive: "#DDE9F4", emissiveIntensity: 0.35 });
  for (const [x, y, r] of [[-1.5, 0, 0.6], [-0.75, 0.3, 0.9], [0.25, 0.45, 1.1], [1.15, 0.2, 0.8], [1.85, -0.02, 0.5]]) add(o, blob(r, 0.06), white, [x, y, 0], [1, 0.72, 0.7]).castShadow = false;
}

export function skep(o: Object3D, kit: Kit, straw = "#F2B544") {
  add(o, turned([[0, 0], [0.95, 0], [1, 0.06], [0.98, 0.14], [0, 0.15]], 40), kit.mat("#B4774F", 0.9), [0, 0.42, 0]);
  for (const [x, z] of [[-0.6, 0.4], [0.6, 0.4], [-0.5, -0.4], [0.5, -0.4]]) add(o, new CylinderGeometry(0.08, 0.07, 0.5, 10), kit.mat(C.bark, 0.9), [x, 0.2, z]);
  for (const [y, r] of [[0.74, 0.72], [0.98, 0.74], [1.22, 0.68], [1.44, 0.56], [1.63, 0.4], [1.78, 0.22]]) add(o, new TorusGeometry(r * 0.72, r * 0.3 + 0.05, 16, 44), kit.mat(straw, 0.85), [0, y, 0], [1, 1, 0.72], [Math.PI / 2, 0, 0]);
  add(o, ball(1, 20), kit.mat(straw, 0.85), [0, 1.3, 0], [0.5, 0.6, 0.5]);
  add(o, ball(1, 20), kit.mat("#5B3826", 1), [0, 0.86, 0.72], [0.19, 0.2, 0.08]);
}

export function sunflower(o: Object3D, kit: Kit, back = "#E9A02B", front = "#FFC44E", eye = "#6B432A") {
  add(o, new TubeGeometry(new CatmullRomCurve3([new Vector3(0, -0.1, 0), new Vector3(0.07, 0.8, 0), new Vector3(0, 1.6, 0)]), 14, 0.055, 8), kit.mat("#4F9A66", 1));
  for (const [side, y] of [[-1, 0.55], [1, 0.85]]) add(o, ball(1, 14), kit.mat("#63B37A", 1), [side * 0.3, y, 0.05], [0.3, 0.13, 0.06], [0, 0, side * 0.5]);
  const head = at(o, 0, 1.72, 0.08);
  head.rotation.x = 0.12;
  for (const [z, d, c] of [[-0.05, 0.5, back], [0.02, 0.44, front]] as const) for (let i = 0; i < 14; i++) {
    const a = ((i + (z > 0 ? 0.5 : 0)) / 14) * Math.PI * 2;
    add(head, ball(1, 10), kit.mat(c, 0.85), [Math.cos(a) * d, Math.sin(a) * d, z], [0.24, 0.1, 0.05], [0, 0, a]);
  }
  add(head, ball(1, 22), kit.mat(eye, 1), [0, 0, 0.06], [0.34, 0.34, 0.12]);
}

function windmill(o: Object3D, kit: Kit) {
  add(o, turned([[0, 0], [1.15, 0], [1.05, 0.5], [0.82, 2.2], [0.74, 2.9], [0, 2.92]], 48), kit.mat("#FFF6E6", 0.95));
  add(o, turned([[0, 0], [0.95, -0.04], [0.98, 0.05], [0.7, 0.5], [0.25, 0.95], [0, 1.02]], 48), kit.mat(C.rose, 0.8), [0, 2.88, 0]);
  add(o, blob(0.34, 0), kit.mat(C.plum700, 0.8), [0, 0.42, 1], [0.8, 1.45, 0.3]);
  for (const [x, y, z] of [[0.3, 1.75, 0.83], [-0.32, 2.25, 0.77]]) add(o, ball(0.16, 18), kit.mat("#8CC7DA", 0.4), [x, y, z], [1, 1.1, 0.4]);
  const hub = at(o, 0, 2.95, 1.05);
  hub.rotation.z = 0.42;
  add(hub, ball(0.15, 18), kit.mat(C.bark, 0.8));
  for (let i = 0; i < 4; i++) {
    const arm = new Group();
    arm.rotation.z = (i * Math.PI) / 2;
    hub.add(arm);
    add(arm, new CylinderGeometry(0.035, 0.045, 1.9, 8), kit.mat(C.bark, 0.9), [0, 0.95, 0]);
    add(arm, blob(0.5, 0, 3), kit.mat("#FFFDF7", 1), [0.24, 1.15, 0], [0.42, 1.35, 0.05]);
    for (let k = 0; k < 4; k++) add(arm, new CylinderGeometry(0.018, 0.018, 0.42, 6), kit.mat(C.bark, 0.9), [0.24, 0.65 + k * 0.32, 0.03], [1, 1, 1], [0, 0, Math.PI / 2]);
  }
}

export function boat(o: Object3D, kit: Kit) {
  const hull = new MeshStandardMaterial({ color: "#B4774F", roughness: 0.8, side: 2 });
  add(o, new SphereGeometry(1, 44, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), hull, [0, 0.42, 0], [1.25, 0.55, 0.5]);
  add(o, new TorusGeometry(1, 0.06, 12, 56), kit.mat(C.rose, 0.6), [0, 0.42, 0], [1.25, 0.5, 0.6], [Math.PI / 2, 0, 0]);
  add(o, new CylinderGeometry(0.035, 0.035, 1.8, 10), kit.mat(C.bark, 0.8), [0, 1.2, 0]);
  for (const [x, r, h, c] of [[0.44, 0.44, 1.3, "#FFFDF7"], [-0.33, 0.28, 0.95, "#FFD3DF"]] as const) add(o, turned([[0, 0], [r * 0.8, 0], [r, 0.07], [r * 0.9, 0.2], [r * 0.45, h * 0.6], [0.04, h], [0, h + 0.02]], 36), kit.mat(c, 0.9), [x, 0.66, 0], [1, 1, 0.25]);
}

export function lilies(o: Object3D, kit: Kit) {
  for (const [x, z, r, c] of [[-0.75, 0, 0.5, "#4FA98C"], [0.15, 0.35, 0.62, "#63BDA3"], [0.95, -0.25, 0.4, "#4FA98C"], [-0.2, -0.75, 0.36, "#63BDA3"]] as const) add(o, new CylinderGeometry(r, r * 0.94, 0.05, 36, 1, false, 0.5, Math.PI * 1.86), kit.mat(c, 0.9), [x, 0.04, z]);
  for (const [n, open, len] of [[8, 1, 0.3], [6, 0.5, 0.26]]) for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const petal = at(o, 0.2, 0.1, 0.35, 1, -a);
    add(petal, ball(1, 14), kit.mat(n === 8 ? C.rose : C.blush, 0.8), [0.15 * open + 0.03, 0.12, 0], [0.06, len * 0.6, 0.1], [0, 0, -open * 0.75]);
  }
  add(o, ball(0.07, 14), kit.mat(C.honey, 0.7), [0.2, 0.24, 0.35]);
}

export function cattail(o: Object3D, kit: Kit, r: () => number) {
  for (let i = 0; i < 9; i++) {
    const h = 0.9 + r() * 0.8;
    const g = new ConeGeometry(0.05, h, 6);
    g.translate(0, h / 2, 0);
    add(o, g, kit.mat(i % 2 ? "#5FAA7E" : "#86C48E", 1), [(r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.4], [1, 1, 0.5], [0, 0, (r() - 0.5) * 0.45]);
  }
  for (let i = 0; i < 3; i++) {
    const s = at(o, (r() - 0.5) * 0.5, 0, 0.1);
    const h = 1.4 + r() * 0.6;
    s.rotation.z = (r() - 0.5) * 0.2;
    add(s, new CylinderGeometry(0.02, 0.028, h, 6), kit.mat("#5FAA7E", 1), [0, h / 2, 0]);
    add(s, ball(1, 14), kit.mat("#8A5A3B", 1), [0, h, 0], [0.08, 0.25, 0.08]);
  }
}

/** An arched footbridge from x = -2.2 to 2.2, walked along x. */
export function bridge(o: Object3D, kit: Kit, plank = "#CF9468", plank2 = "#BE8157", rail: string = C.bark) {
  const arc = (x: number) => 0.7 * (1 - (x / 2.3) ** 2);
  for (let i = 0; i < 19; i++) {
    const x = -2.2 + i * 0.2445;
    add(o, new BoxGeometry(0.21, 0.09, 1.62), kit.mat(i % 2 ? plank : plank2, 0.95), [x, arc(x) + 0.08, 0], [1, 1, 1], [0, 0, -Math.atan(x * 0.26)]);
  }
  for (const z of [-0.72, 0.72]) {
    for (const x of [-2.05, -1.05, 0, 1.05, 2.05]) add(o, new CylinderGeometry(0.06, 0.07, 0.85, 10), kit.mat(rail, 0.9), [x, arc(x) + 0.42, z]);
    add(o, new TubeGeometry(new CatmullRomCurve3([-2.25, -1, 0, 1, 2.25].map((x) => new Vector3(x, arc(x) + 0.84, z))), 40, 0.07, 10), kit.mat(rail === C.bark ? plank2 : rail, 0.9));
  }
}

/* Dinosaurs */

export function fern(o: Object3D, kit: Kit, dark: string, light: string) {
  for (let i = 0; i < 11; i++) {
    const leaf = at(o, 0, 0, 0, 1, (i / 11) * Math.PI * 2 + (i % 2) * 0.2);
    const long = i % 2 ? 1.05 : 0.8;
    const g = new SphereGeometry(1, 20, 8);
    g.scale(0.55 * long, 0.03, 0.13);
    g.translate(0.52 * long, 0, 0);
    const p = g.getAttribute("position");
    for (let n = 0; n < p.count; n++) {
      const x = p.getX(n);
      p.setY(n, p.getY(n) + 0.95 * x - 0.72 * x * x);
      p.setZ(n, p.getZ(n) * (1 + 0.25 * Math.sin(x * 34)));
    }
    g.computeVertexNormals();
    add(leaf, g, kit.mat(i % 2 ? dark : light, 0.95));
  }
}

export function egg(o: Object3D, kit: Kit, spot: string) {
  const g = add(o, new SphereGeometry(0.34, 32, 24), kit.mat(C.cream, 0.6), [0, 0.34, 0], [1, 1.24, 1]);
  g.rotation.z = 0.1;
  for (const [a, y, r] of [[0.1, -0.1, 0.08], [0.8, 0.12, 0.06], [-0.7, 0.05, 0.07], [0.35, 0.2, 0.05], [-0.25, 0.22, 0.06], [2.2, 0, 0.08], [-1.5, -0.12, 0.07]]) {
    const ring = Math.sqrt(0.34 ** 2 - y * y);
    add(o, ball(1, 12), kit.mat(spot, 0.7), [Math.sin(a) * ring, 0.34 + y * 1.24, Math.cos(a) * ring], [r, r * 1.1, 0.025], [0, a, 0]);
  }
}

export function nest(o: Object3D, kit: Kit, r: () => number) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    add(o, new CylinderGeometry(0.045, 0.045, 0.95, 6), kit.mat(i % 2 ? "#B98A62" : "#9C6F4C", 1), [Math.cos(a) * 0.78, 0.13 + (i % 3) * 0.09, Math.sin(a) * 0.78], [1, 1, 1], [Math.PI / 2 + (r() - 0.5) * 0.4, 0, a + (r() - 0.5) * 0.5]);
  }
  [[-0.32, 0.05, C.teal], [0.3, 0.12, C.rose], [0, -0.32, C.plum500], [0.02, 0.36, C.honey]].forEach(([x, z, c]) => egg(at(o, x as number, 0.12, z as number, 0.95, r() * 2), kit, c as string));
}

/* Space */

export function planetTree(o: Object3D, kit: Kit, fruit: string, ring: string) {
  add(o, new TubeGeometry(new CatmullRomCurve3([new Vector3(0, -0.1, 0), new Vector3(0.1, 0.9, 0), new Vector3(0, 1.9, 0)]), 16, 0.11, 12), kit.mat("#8D78C9", 0.9));
  const top = at(o, 0, 2.45, 0);
  top.rotation.set(0.35, 0, 0.32);
  add(top, ball(0.82, 40), kit.mat(fruit, 0.75));
  add(top, new TorusGeometry(1.22, 0.13, 10, 64), kit.mat(ring, 0.8), [0, 0, 0], [1, 1, 0.24], [Math.PI / 2, 0, 0]);
  for (const [x, y, r, s] of [[0.42, 1.2, 0.26, 1], [-0.36, 0.95, 0.2, -1]]) {
    add(o, new CylinderGeometry(0.035, 0.045, 0.5, 8), kit.mat("#8D78C9", 0.9), [x * 0.55, y - 0.12, 0], [1, 1, 1], [0, 0, -s * 0.95]);
    add(o, ball(r, 24), kit.mat(fruit, 0.75), [x, y + 0.08, 0]);
  }
}

export function crystals(o: Object3D, a: string, b: string) {
  for (const [x, z, h, r, lean, c] of [[0, 0, 1.7, 0.3, 0.04, a], [-0.42, 0.12, 1.05, 0.23, 0.3, b], [0.42, 0.08, 1.2, 0.25, -0.26, b], [0.1, 0.35, 0.65, 0.18, -0.1, a], [-0.75, 0.05, 0.55, 0.16, 0.5, a]] as const) {
    const g = turned([[0, 0], [r * 0.9, 0], [r, h * 0.62], [0.02, h]], 6).toNonIndexed();
    // Straight sides and a flat facet each, unlike everything soft around it.
    const straight = new CylinderGeometry(r, r * 0.85, h * 0.66, 6).translate(0, h * 0.33, 0);
    const tip = new ConeGeometry(r, h * 0.36, 6).translate(0, h * 0.84, 0);
    g.dispose();
    for (const part of [straight, tip]) add(o, part, new MeshPhysicalMaterial({ color: c, roughness: 0.25, clearcoat: 0.8, flatShading: true, emissive: c, emissiveIntensity: 0.12 }), [x, 0, z], [1, 1, 1], [0, x, lean]);
  }
}

export function starFlower(o: Object3D, kit: Kit, petal: string) {
  add(o, new CylinderGeometry(0.022, 0.03, 0.6, 8), kit.mat("#6FB9B4", 1), [0, 0.3, 0]);
  add(o, star(0.17, 0.03), kit.mat(petal, 0.7), [0, 0.68, 0.02], [1, 1, 1], [-0.25, 0, 0.1]);
}

export function crater(o: Object3D, kit: Kit, rim: string, floor: string) {
  add(o, new TorusGeometry(0.8, 0.2, 16, 44), kit.mat(rim, 1), [0, 0, 0], [1, 1, 0.55], [Math.PI / 2, 0, 0]);
  add(o, ball(1, 28), kit.mat(floor, 1), [0, -0.02, 0], [0.74, 0.05, 0.74]);
}

export function rocket(o: Object3D, kit: Kit) {
  add(o, turned([[0, 0.1], [0.4, 0.1], [0.62, 0.6], [0.7, 1.2], [0.62, 1.85], [0.38, 2.45], [0, 2.85]]), kit.mat(C.cream, 0.45));
  add(o, new SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), kit.mat(C.rose, 0.5), [0, 2.2, 0], [1, 1.5, 1]);
  add(o, new TorusGeometry(0.27, 0.08, 14, 36), kit.mat(C.plum500, 0.5), [0, 1.35, 0.67]);
  add(o, ball(1, 24), kit.mat(C.teal, 0.2), [0, 1.35, 0.66], [0.24, 0.24, 0.09]);
  for (let i = 0; i < 3; i++) {
    const fin = at(o, 0, 0, 0, 1, (i / 3) * Math.PI * 2 + 0.5);
    add(fin, ball(1, 24), kit.mat(C.rose, 0.5), [0.72, 0.28, 0], [0.22, 0.55, 0.1], [0, 0, 0.5]);
  }
}

function saucer(o: Object3D, kit: Kit) {
  add(o, turned([[0, 0], [0.5, 0.02], [1.2, 0.26], [1.28, 0.34], [1.18, 0.42], [0.6, 0.56], [0, 0.58]], 56), kit.mat("#F1E8FF", 0.4), [0, 0.02, 0]);
  add(o, new TorusGeometry(1.22, 0.07, 12, 60), kit.mat(C.rose, 0.6), [0, 0.36, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  add(o, new SphereGeometry(0.58, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), new MeshPhysicalMaterial({ color: "#8FE3D8", roughness: 0.08, clearcoat: 1 }), [0, 0.54, 0], [1, 0.95, 1]);
  for (let i = 0; i < 9; i++) add(o, ball(0.075, 12), kit.mat(C.honey, 0.5), [Math.cos((i / 9) * 6.283) * 0.93, 0.47, Math.sin((i / 9) * 6.283) * 0.93]);
}

/** Hangs in the sky, in front of the haze. */
export function planet(o: Object3D, color: string, band: string, ring?: string) {
  const paint = (c: string) => new MeshStandardMaterial({ color: c, roughness: 0.9, fog: false });
  const parts = [add(o, ball(1, 48), paint(color))];
  for (const [y, w] of [[0.42, 0.06], [0.05, 0.1], [-0.4, 0.05]]) parts.push(add(o, new TorusGeometry(Math.sqrt(1 - y * y) - 0.02, w, 10, 60), paint(band), [0, y, 0], [1, 1, 1.4], [Math.PI / 2, 0, 0]));
  if (ring) parts.push(add(o, new TorusGeometry(1.55, 0.17, 8, 72), paint(ring), [0, 0, 0], [1, 1, 0.14], [Math.PI / 2, 0, 0]));
  parts.forEach((m) => (m.castShadow = false));
  o.rotation.set(0.35, 0, 0.35);
}

export function lantern(o: Object3D, kit: Kit) {
  add(o, new CylinderGeometry(0.05, 0.07, 1.5, 10), kit.mat("#5B4030", 0.9), [0, 0.75, 0]);
  add(o, ball(0.2, 22), new MeshStandardMaterial({ color: "#FFE2A0", emissive: "#FFC65A", emissiveIntensity: 1.5, fog: false }), [0, 1.62, 0], [1, 1.15, 1]);
  add(o, turned([[0, 0], [0.24, 0], [0.2, 0.08], [0.05, 0.2], [0, 0.21]], 24), kit.mat("#5B4030", 0.9), [0, 1.8, 0]);
}

/* ------------------------------------------------------------------ worlds */

type Times = "morning" | "noon" | "golden" | "sunset" | "twilight";
type Rand = () => number;

/** What one world puts in each place. The land itself, and the light on it, are shared. */
interface World {
  /** The page's own colours: under the hero, then behind each part of the page. Keep in step with [data-land] in app/globals.css. */
  page: [strip: string, morning: string, noon: string, golden: string, sunset: string];
  /** Two ground colours and four blade colours for each time of day. */
  ground: Record<Times, [string, string]>;
  blades: Record<Times, string[]>;
  path: string;
  sand: string;
  rock: [base: string, steep: string, cap: string];
  capAt: number;
  water: Record<"noon" | "sunset", [deep: string, near: string]>;
  crop: { ground: [string, string]; mown: [string, string]; ear: string[] };
  /** Trees. `far` ones stand in the haze and can be plainer. */
  tall(o: Object3D, kit: Kit, r: Rand, time: Times): void;
  shore(o: Object3D, kit: Kit, r: Rand): void;
  bushy(o: Object3D, kit: Kit, r: Rand, time: Times): void;
  small(o: Object3D, kit: Kit, i: number): void;
  bloom(o: Object3D, kit: Kit, i: number): void;
  reed(o: Object3D, kit: Kit, r: Rand): void;
  hive(o: Object3D, kit: Kit, r: Rand): void;
  sun(o: Object3D, kit: Kit, i: number): void;
  landmark(o: Object3D, kit: Kit): void;
  afloat(o: Object3D, kit: Kit): void;
  crossing(o: Object3D, kit: Kit): void;
  /** Anything that belongs to one time of day only. `on` puts it on the ground. */
  guests?: Partial<Record<Times, (on: (x: number, z: number, s: number, ry?: number) => Object3D, kit: Kit, scene: Object3D, r: Rand) => void>>;
}

const leafy = (o: Object3D, kit: Kit, r: Rand, time: Times) => {
  const pick = { morning: [["#46A286", "#74BF99"], ["#4FA98C", "#86C9A3"], ["#63B894", "#8FD0A9"]], noon: [["#4FA98C", "#86C9A3"]], golden: [["#7DB97F", "#A9CF8B"]], sunset: [["#55A583", "#9CCB8D"], ["#6DB184", "#F0B79A"]], twilight: [["#3C6F78", "#4E8785"], ["#35607A", "#477A86"]] }[time];
  const [d, l] = pick[Math.floor(r() * pick.length)];
  if ((time === "morning" || time === "twilight") && r() < 0.3) pine(o, kit, d, l);
  else tree(o, kit, d, l);
};

/** A pterosaur in the air, tipped towards us so both wings show. */
const fly = (scene: Object3D, kit: Kit, x: number, y: number, z: number, s: number, turn: number, bank: number) => {
  const o = at(scene, x, y, z, s);
  o.rotation.set(0.75, turn, bank * 0.5, "XYZ");
  pterosaur(o, kit);
};

export const WORLDS: Record<"meadow" | "dinosaurs" | "space", World> = {
  meadow: {
    page: ["#B7E7B6", "#DCF1D9", "#C6E7EE", "#FCF0CD", "#FAD9CF"],
    ground: { morning: ["#93D49C", "#B4E3AE"], noon: ["#9FDBA6", "#6FBF97"], golden: ["#C9D98A", "#E3DF9C"], sunset: ["#A9D69A", "#D6E0A0"], twilight: ["#5E8F86", "#7A9C94"] },
    blades: { morning: ["#8FD39A", "#7CC98F", "#A5DFA6", "#6DBE88"], noon: ["#7CC98F", "#93D49C", "#63B98C"], golden: ["#C2D684", "#D8DC93", "#AFCB7C", "#E8DE9E"], sunset: ["#A5D592", "#8BC78B", "#C9DE9C", "#F0C9A0"], twilight: ["#4F8582", "#5F958C", "#447680"] },
    path: "#EBD9A8", sand: "#F0DFB4", rock: ["#86ABCF", "#6D93BF", "#FFFFFF"], capAt: 4.3,
    water: { noon: ["#A9D9E6", "#C6E7EE"], sunset: ["#8CC4D6", "#C9C9DC"] },
    crop: { ground: ["#E9BC5E", "#F2CC76"], mown: ["#F6DD9A", "#EBC879"], ear: ["#E3C06A", "#F6CB6C", "#FFE3A0"] },
    tall: leafy,
    shore: (o, kit, r) => pine(o, kit, r() < 0.5 ? "#2F8574" : "#3F9A86", r() < 0.5 ? "#4BA58B" : "#5DB598"),
    bushy: (o, kit, _r, time) => (time === "twilight" ? bush(o, kit, "#3C6F78", "#4E8785") : time === "morning" ? bush(o, kit, "#4FA98C", "#7CC49E") : bush(o, kit, "#6FB07C", "#A3CB86")),
    small: (o, kit, i) => mushroom(o, kit, [C.rose, C.plum500, C.rose][i % 3]),
    bloom: (o, kit, i) => flower(o, kit, [C.rose, "#FFFFFF", C.lilac, "#FFD27A"][i % 4]),
    reed: cattail,
    hive: (o, kit) => skep(o, kit),
    sun: (o, kit) => sunflower(o, kit),
    landmark: windmill,
    afloat: boat,
    crossing: (o, kit) => bridge(o, kit),
    guests: {
      morning: (on, kit) => { rabbit(on(-2.5, 0.9, 1, -0.5), kit); rabbit(on(-3.7, 0.2, 0.72, 0.2), kit, "#D9B99C"); hedgehog(on(6.4, 1.7, 0.95, Math.PI + 0.5), kit); },
      noon: (_on, kit, scene) => { duck(at(scene, -1.6, -0.06, -1.4, 0.95, -0.35), kit); [[-2.9, -1.9], [-3.7, -1.5], [-4.4, -2.1]].forEach(([x, z]) => duck(at(scene, x, -0.05, z, 0.48, -0.3), kit, "#FFE9A6")); },
      golden: (on, kit) => { rabbit(on(1.3, -2.4, 1.15, 0.3), kit, "#F3E4D3"); },
      sunset: (_on, kit, scene) => { duck(at(scene, 0.6, -0.05, 0.7, 0.62, 0.4), kit); duck(at(scene, 1.5, -0.05, 0.1, 0.5, 0.4), kit, "#8E9BC9"); },
      twilight: (on, kit) => { hedgehog(on(-1.3, 1.2, 0.9, 0.1), kit); rabbit(on(5.6, 0.4, 0.9, Math.PI + 0.3), kit, "#C9B6D6"); },
    },
  },
  dinosaurs: {
    page: ["#F6CFBB", "#F9D9D3", "#CDEDE6", "#FBE8BA", "#F8CCC0"],
    ground: { morning: ["#F2BFA2", "#F8D6B8"], noon: ["#F3C9A6", "#E3B08F"], golden: ["#EBC188", "#F4D79C"], sunset: ["#E5A98C", "#F0C49C"], twilight: ["#8C5F82", "#A1708B"] },
    blades: { morning: ["#E8A78E", "#F3C3A3", "#DDB37F", "#BFC489"], noon: ["#9CC58B", "#C6CB8E", "#E8B492"], golden: ["#E0A86E", "#F0C685", "#C9BE7C", "#F5D99F"], sunset: ["#D98F7C", "#E7AE8C", "#C6A877", "#EFC59D"], twilight: ["#7A5380", "#93658A", "#6A4C7C"] },
    path: "#FBE7CF", sand: "#FBE9C9", rock: ["#C99BC0", "#A97DAB", "#F0839F"], capAt: 6.1,
    water: { noon: ["#8FD6CC", "#CDEDE6"], sunset: ["#7FC6C6", "#DDBFC8"] },
    crop: { ground: ["#EDB98B", "#F3CB9C"], mown: ["#F9DFB4", "#F0C78F"], ear: ["#D9AE7A", "#F7C9BC", "#FFF0E2"] },
    tall: (o, kit, r) => { o.scale.multiplyScalar(1.35 + r() * 0.25); palm(o, kit); },
    shore: (o, kit, r) => { o.scale.multiplyScalar(1.5); if (r() < 0.75) palm(o, kit); else fern(at(o, 0, 0, 0, 1.2), kit, "#35A088", "#6CC3A4"); },
    bushy: (o, kit, _r, time) => { o.scale.multiplyScalar(1.45); fern(o, kit, time === "twilight" ? "#2F7583" : "#35A088", time === "twilight" ? "#418C90" : "#74C9A6"); },
    small: (o, kit, i) => (i % 3 === 2 ? void add(o, blob(0.6, 0.16), kit.mat("#C98B86", 1), [0, 0.2, 0], [1.2, 0.75, 1]) : egg(at(o, 0, -0.04, 0, 1.25), kit, [C.teal, C.plum500][i % 3])),
    bloom: (o, kit, i) => flower(o, kit, ["#FF9C7A", "#FFF3D6", C.rose, "#FFC95E"][i % 4]),
    reed: (o, kit) => { o.scale.multiplyScalar(1.3); fern(o, kit, "#35A088", "#74C9A6"); },
    hive: (o, kit, r) => { o.scale.multiplyScalar(1.15); nest(o, kit, r); },
    sun: (o, kit, i) => sunflower(o, kit, i % 2 ? "#E8705F" : "#E98AA6", i % 2 ? "#FF9C7A" : "#FFC0CF", "#8A4A3B"),
    landmark: (o, kit) => { const big = at(o, 0, 0, 0, 1.28, Math.PI + 0.35); dino(big, kit); },
    afloat: (o, kit) => { const swimmer = at(o, 0, -0.62, 0, 0.85, 0.1); dino(swimmer, kit); },
    crossing: (o, kit) => bridge(o, kit, "#E9BC90", "#DBA67A", "#B97C5A"),
    guests: {
      morning: (on, kit) => { dino(on(-2.7, -4.4, 1.15, 0.25), kit); dino(on(-5.2, 0.6, 0.5, -0.3), kit); triceratops(on(7.6, -0.4, 0.78, Math.PI + 0.45), kit); },
      noon: (_on, kit, scene) => { fly(scene, kit, -3.4, 7.2, -16, 1.2, 0.35, 0.5); fly(scene, kit, 7.4, 7.4, -18, 0.9, Math.PI - 0.5, -0.4); },
      golden: (on, kit, scene) => { stegosaurus(on(1.8, -2.6, 0.8, 0.25), kit); fly(scene, kit, 8.6, 6.4, -13, 1, Math.PI - 0.4, -0.45); },
      sunset: (on, kit) => { triceratops(on(8.4, -0.2, 0.95, Math.PI + 0.45), kit); triceratops(on(10.6, 0.8, 0.45, Math.PI + 0.3), kit);  },
      twilight: (on, kit) => { stegosaurus(on(6.6, -0.6, 0.8, Math.PI + 0.35), kit); dino(on(-5.6, -1.2, 0.95, 0.2), kit); dino(on(-3, 0.6, 0.42, 0.4), kit); },
    },
  },
  space: {
    page: ["#C3B4EC", "#D8CEF6", "#D3E6FB", "#F9E6D6", "#F1C9E0"],
    ground: { morning: ["#B7A5E6", "#CFC1F2"], noon: ["#BBAAE8", "#9D8AD8"], golden: ["#C9A9DC", "#E3C3DE"], sunset: ["#B58FD0", "#D7A9D2"], twilight: ["#4F3F86", "#66529E"] },
    blades: { morning: ["#A28FDC", "#C4B4F0", "#8FD8D0", "#E2B7DD"], noon: ["#8FD8D0", "#A996E0", "#79C8C4"], golden: ["#D8A7D4", "#EFC6DA", "#B99ADF", "#F4D3C4"], sunset: ["#B388D0", "#D59CCB", "#9F86D6", "#E9B3CF"], twilight: ["#5A489A", "#4E8C9C", "#46387E"] },
    path: "#F3EAFF", sand: "#F1E4FA", rock: ["#9A86DA", "#7A66BE", "#A8F0E4"], capAt: 5,
    water: { noon: ["#97DDDC", "#D3E6FB"], sunset: ["#86C4DE", "#D9B8DE"] },
    crop: { ground: ["#D9A9D2", "#E8BFD9"], mown: ["#F3D6E2", "#E5B9DA"], ear: ["#B99ADF", "#FFC9A8", "#FFF1C9"] },
    tall: (o, kit, r, time) => {
      const i = Math.floor(r() * 3);
      if (r() < 0.24) crystals(at(o, 0, 0, 0, 1.25), ["#8FE3D8", "#B9A3F2", "#F3A9C8"][i], ["#B9A3F2", "#F3A9C8", "#8FE3D8"][i]);
      else if (time === "twilight") planetTree(o, kit, ["#3F9C98", "#A8638F", "#6F5BC0"][i], ["#8A79D0", "#7FC9C6", "#C98BB4"][i]);
      else planetTree(o, kit, [C.teal, C.rose, "#8A6FD8"][i], ["#F7D9C9", "#BDEDE4", "#FFD27A"][i]);
    },
    shore: (o, kit, r) => { o.scale.multiplyScalar(1.25); if (r() < 0.35) crystals(o, "#8FE3D8", "#B9A3F2"); else planetTree(o, kit, [C.teal, C.rose, "#8A6FD8"][Math.floor(r() * 3)], "#F7E3F2"); },
    bushy: (o, kit, r, time) => { if (r() < 0.5) crystals(at(o, 0, 0, 0, 0.75), "#F3A9C8", "#8FE3D8"); else crater(at(o, 0, 0.04, 0, 1.1), kit, time === "twilight" ? "#5F4C9C" : "#A18CD8", time === "twilight" ? "#3B2E70" : "#7E69C2"); },
    small: (o, kit, i) => mushroom(o, kit, [C.teal, C.plum500, "#F3A9C8"][i % 3]),
    bloom: (o, kit, i) => starFlower(o, kit, ["#FFD27A", "#FFFFFF", "#F3A9C8", "#8FE3D8"][i % 4]),
    reed: (o) => crystals(at(o, 0, 0, 0, 0.8), "#8FE3D8", "#C9B8F6"),
    hive: (o, kit) => skep(o, kit, "#8FD8D0"),
    sun: (o, kit, i) => sunflower(o, kit, i % 2 ? "#8A6FD8" : "#E07FA8", i % 2 ? "#B9A3F2" : "#FFB3CB", "#FFD27A"),
    landmark: (o, kit) => rocket(at(o, 0, 0, 0, 1.35), kit),
    afloat: saucer,
    crossing: (o, kit) => bridge(o, kit, "#D9CBF7", "#B9A3E3", "#7C5CC4"),
    guests: {
      morning: (on, kit, scene) => {
        const r = on(-2.6, -3.4, 0.95, 0.3);
        r.rotation.z = 0.06;
        rocket(r, kit);
        alien(on(-0.9, 1.3, 0.92, -1.1), kit);
        alien(on(-4.3, 1.1, 0.68, -0.7), kit, "#F3A9C8", "#8FE3D8");
        planet(at(scene, 3.4, 6.5, -24, 1.5), "#F2A7C0", "#F9C9D6", "#FBE3D6");
        planet(at(scene, -13.6, 7, -26, 0.8), "#8FD8D0", "#B4E8E1");
      },
      noon: (_on, _kit, scene) => { planet(at(scene, -4.7, 9, -46, 1.7), "#F2A7C0", "#F9C9D6", "#FBE3D6"); planet(at(scene, 13.4, 9.6, -46, 1), "#FFD27A", "#FFE3AC"); planet(at(scene, 1.6, 10.1, -46, 0.5), "#8FD8D0", "#B4E8E1"); },
      golden: (on, kit, scene) => { buggy(on(1.7, -2.6, 1.15, 0.35), kit); planet(at(scene, -6, 6.4, -30, 1.5), "#8FD8D0", "#B4E8E1", "#FFE9DA"); planet(at(scene, 13, 6.9, -30, 0.8), "#F2A7C0", "#F9C9D6"); },
      sunset: (on, kit, scene) => { alien(on(7.4, 1.3, 0.85, -1.9), kit, "#F3A9C8", "#8FE3D8"); planet(at(scene, 3.2, 5.6, -26, 1), "#FFD27A", "#FFE3AC", "#F7C6DC"); },
      twilight: (on, kit, scene) => { buggy(on(5.8, 0.2, 0.9, Math.PI + 0.3), kit); alien(on(-1.5, 1.1, 0.8, -0.9), kit); planet(at(scene, 1.7, 6.7, -26, 1.2), "#C77FAE", "#DB9CC2", "#F0C4DA"); planet(at(scene, 12, 7, -28, 0.8), "#6FBFC4", "#93D3D3"); },
    },
  },
};

/* ------------------------------------------------------------------ the day */

interface Land {
  sky: string;
  haze: [number, number];
  /** Where the camera stands and looks, wide and narrow. */
  camera: Record<"wide" | "tall", { from: [number, number, number]; to: [number, number, number]; fov: number }>;
  sun: { color: string; from: [number, number, number]; power: number };
  air: { sky: string; bounce: string; power: number; room: number };
  /** Colours of the water, and how far back it runs. */
  water?: { near: string; deep: string; far: number; open: boolean };
  build(scene: Group, kit: Kit): void;
  /** Drawn on their own, so the page can move them. */
  loose?(kit: Kit): Object3D[];
  /** Points of light: fireflies and lanterns. Size is in the world's own units. */
  glows?: { x: number; y: number; z: number; size: number; color: string }[];
}

const DAYLIGHT = { sky: "#F4FAFF", bounce: "#DCE3CF", power: 0.95, room: 0.4 };

/** A path through tall trees. The first scene of the day and, in other light, the last. */
function wood(w: World, time: "morning" | "twilight"): Land {
  const late = time === "twilight";
  const seed = late ? 11 : 5;
  const n = noise(seed);
  const path = (z: number) => 1.2 + Math.sin(z * 0.28 + seed) * 2.4;
  const height: Height = (x, z) => n(x * 0.13, z * 0.13) * 0.75 + Math.max(0, -z - 4) * 0.09 + smooth(Math.abs(x), 9, 22) * 1.1;
  const onPath = (x: number, z: number) => 1 - smooth(Math.abs(x - path(z)), 0.55, 1.05);
  const lamps = [[-3.6, 1], [-0.6, -8], [2.4, 1], [4.9, -4.4]].map(([k, z]) => [path(z) + (k < 0 ? -1.45 : 1.45), z] as const);
  const r0 = random(91);
  const flies = Array.from({ length: 46 }, () => {
    const x = (r0() - 0.5) * 32, z = 2.6 - r0() * 12;
    return { x, y: height(x, z) + 0.5 + r0() * 2.2, z, size: 0.13 + r0() * 0.16, color: "#FFE08A" };
  });
  return {
    sky: late ? w.page[4] : w.page[0],
    haze: late ? [14, 46] : [17, 46],
    camera: { wide: { from: [0, 4.6, 18], to: [0, 2.1, 0], fov: 25.5 }, tall: { from: [0.3, 4.8, 18], to: [0.3, 2, 0], fov: 30 } },
    sun: late ? { color: "#FF9FA8", from: [12, 4.2, -7], power: 1.7 } : { color: "#FFE7B8", from: [-11, 7, 6], power: 2.6 },
    air: late ? { sky: "#A79AE6", bounce: "#4B3C82", power: 0.75, room: 0.12 } : DAYLIGHT,
    glows: late ? [...lamps.map(([x, z]) => ({ x, y: height(x, z) + 1.62, z, size: 1.5, color: "#FFC65A" })), ...flies] : undefined,
    build(scene, kit) {
      const near = (z: number) => (late ? smooth(z, -9, 5) : 0);
      ground(scene, [-46, 46, -36, 13], 0.18, height, (x, z, _y, _s, c) => {
        mixed(...w.ground[time], 0.5 + 0.5 * n(x * 0.4 + 9, z * 0.4), c);
        c.lerp(tmp.set(late ? "#C9A6BE" : w.path), onPath(x, z) * 0.95);
        c.lerp(tmp.set("#2A1E58"), near(z) * 0.85);
      });
      sow(scene, tuft(), 64000, seed, w.blades[time], (r) => {
        const x = (r() - 0.5) * 74, z = 9 - r() * 36;
        if (onPath(x, z) > 0.1 + r() * 0.3) return null;
        return { x, y: height(x, z) - 0.02, z, s: 0.2 + r() * 0.17, dim: near(z) * 0.8 };
      });
      const r = random(seed + 3);
      const on = (x: number, z: number, s: number, ry = r() * 6) => at(scene, x, height(x, z) - 0.03, z, s, ry);
      const spots: [number, number][] = [];
      const free = (x: number, z: number, gap: number) => Math.abs(x - path(z)) > 1.7 && spots.every(([a, b]) => Math.hypot(a - x, b - z) > gap) && spots.push([x, z]);
      w.guests?.[time]?.(on, kit, scene, r);
      if (w.guests?.[time]) spots.push([-2.7, -4.2], [-5.2, 0], [8, -0.6]);
      // Big trees frame the edges, and a wood closes in behind.
      for (const [x, z, s] of [[-9, 1.6, 1.15], [9.4, 1.2, 1.2], [-12.6, 0, 1.25], [13.2, -0.6, 1.2], [-5.4, -1.2, 1], [6, -1.8, 1.05]]) {
        if (!spots.every(([a, b]) => Math.hypot(a - x, b - z) > 1.6)) continue;
        spots.push([x, z]);
        w.tall(on(x, z, s), kit, r, time);
      }
      for (let i = 0; i < 500 && spots.length < 130; i++) {
        const x = (r() - 0.5) * 72, z = -3.5 - r() * 27;
        if (free(x, z, 1.8)) w.tall(on(x, z, 0.9 + r() * 0.6), kit, r, time);
      }
      for (const [x, z, s] of [[-7.2, 2.6, 0.95], [7.4, 2.4, 1], [-3.2, 1.6, 0.65], [11.4, 2.6, 0.95], [-11.2, 2.7, 1]]) w.bushy(on(x, z, s), kit, r, time);
      [[-5.2, 2.7, 1], [-4.5, 3.1, 0.6], [5.2, 2.6, 0.95], [5.9, 3.1, 0.6], [-9.7, 3.1, 0.85], [9.6, 3, 0.9], [-2.3, 2.3, 0.55]].forEach(([x, z, s], i) => w.small(on(x, z, s, r()), kit, i));
      for (let i = 0; i < 70; i++) {
        const x = (r() - 0.5) * 28, z = 3.4 - r() * 6;
        if (Math.abs(x - path(z)) > 1.2) w.bloom(on(x, z, 0.55 + r() * 0.4, r() * 1.2 - 0.6), kit, i);
      }
      if (late) for (const [x, z] of lamps) lantern(on(x, z, 1, 0), kit);
    },
  };
}

const lakeNoise = noise(21);
const PEAKS = [[-9.5, -33, 9.6, 8], [-2.6, -30, 6, 5.6], [7.5, -34, 10.6, 8.6], [16.5, -31, 6.6, 6.6], [-20.5, -32, 7.4, 7.4], [26, -35, 9.4, 8.6], [-31, -35, 9, 8.6], [38, -36, 8, 8], [-42, -36, 9, 8]];
const lakeHeight = (craters: boolean): Height => (x, z) => {
  let h = 0;
  for (const [px, pz, tall, wide] of PEAKS) {
    const a = Math.atan2(z - pz, x - px);
    const d = (Math.hypot(x - px, (z - pz) * 0.9) / wide) * (1 + 0.17 * Math.sin(a * 5 + px) + 0.09 * Math.sin(a * 8 + pz) + 0.05 * Math.sin(a * 13 + px * 2));
    let m = tall * Math.max(0, 1 - d) ** 1.25 * (1 + 0.08 * Math.sin(d * 9 + px));
    // A volcano: the same mountain with its top taken off and a bowl in it.
    if (craters && tall > 7) m = m > tall * 0.72 ? tall * 0.72 - (m - tall * 0.72) * 0.9 : m;
    h = Math.max(h, m) + Math.min(h, m) * 0.18;
  }
  const shore = -12.5 + Math.sin(x * 0.32) * 1.1 + Math.sin(x * 0.13 + 2) * 1.6;
  const foot = (0.9 + lakeNoise(x * 0.22, z * 0.22) * 0.75) * smooth(shore - z, 0, 5);
  return h + foot + smooth(shore - z, -1.5, 0.6) * 0.5 - 0.45;
};
function lake(w: World): Land {
  const volcanic = w === WORLDS.dinosaurs;
  const height = lakeHeight(volcanic);
  return {
    sky: w.page[1],
    haze: [34, 88],
    camera: { wide: { from: [0, 5.4, 19], to: [0, 1.7, -14], fov: 27.5 }, tall: { from: [1.4, 5.4, 20], to: [1.4, 1.5, -14], fov: 31 } },
    sun: { color: "#FFF6E4", from: [-7, 15, 9], power: 2.7 },
    air: DAYLIGHT,
    water: { near: w.water.noon[1], deep: w.water.noon[0], far: -20, open: true },
    build(scene, kit) {
      ground(scene, [-66, 66, -52, -7], 0.17, height, (x, z, y, slope, c) => {
        const v = lakeNoise(x * 0.5, z * 0.5);
        mixed(...w.ground.noon, 0.5 + v * 0.7, c);
        c.lerp(tmp.set(w.rock[0]), smooth(y, 1.7 + v * 0.5, 3.3 + v * 0.6));
        c.lerp(tmp.set(w.rock[1]), smooth(slope, 0.35, 0.62) * smooth(y, 3, 5) * 0.8);
        const ragged = lakeNoise(x * 1.5 + 3, z * 1.5) * 1.7;
        c.lerp(tmp.set(w.rock[2]), smooth(y + ragged * (volcanic ? 0.7 : 1) - slope * 0.8, w.capAt, w.capAt + 0.45));
        c.lerp(tmp.set(w.sand), 1 - smooth(y, 0.05, 0.22));
      });
      sow(scene, tuft(), 13000, 4, w.blades.noon, (r) => {
        const x = (r() - 0.5) * 60, z = -10 - r() * 8, y = height(x, z);
        return y > 0.25 && y < 1.6 ? { x, y: y - 0.02, z, s: 0.24 + r() * 0.16 } : null;
      });
      const r = random(8);
      const pines = w === WORLDS.meadow;
      const planted: [number, number][] = [];
      for (let i = 0; i < 4000 && planted.length < (pines ? 300 : 130); i++) {
        const x = (r() - 0.5) * 76, z = -12.5 - r() * 14, y = height(x, z);
        if (y < 0.32 || y > 2.7 || lakeNoise(x * 0.35 + 4, z * 0.35) < -0.05 - (y > 1 ? 0.25 : 0)) continue;
        if (!pines && planted.some(([a, b]) => Math.hypot(a - x, b - z) < 0.95)) continue;
        planted.push([x, z]);
        w.shore(at(scene, x, y - 0.05, z, 0.42 + r() * 0.34, r() * 6), kit, r);
      }
      w.afloat(at(scene, 4.3, -0.12, -3.4, 0.95, -0.4), kit);
      if (w !== WORLDS.space) for (const [x, z, s, ry] of [[-5.4, 0.6, 0.62, 0], [-3.8, -0.7, 0.42, 2], [0.9, 1, 0.5, 1]]) lilies(at(scene, x, 0, z, s, ry), kit);
      else for (const [x, z, s] of [[-5.4, 0.2, 0.5], [-4.3, -0.5, 0.34], [0.6, 0.6, 0.4]]) crystals(at(scene, x, -0.15, z, s), "#8FE3D8", "#F3A9C8");
      w.guests?.noon?.((x, z, s, ry = 0) => at(scene, x, height(x, z), z, s, ry), kit, scene, r);
      if (w !== WORLDS.space) for (const [x, y, z, s] of [[-14.6, 8.4, -30, 1], [14.6, 9, -32, 1.25], [0.6, 8.9, -42, 0.9], [-26, 9, -34, 1.2]]) cloud(at(scene, x, y, z, s));
      if (volcanic) for (const [px, pz, t] of PEAKS) if (t > 7) {
        // Steam, not smoke: three small puffs that lean with the wind.
        [[0, 0.5, 0.34], [0.5, 1.25, 0.46], [1.25, 1.95, 0.34]].forEach(([x, y, s]) => cloud(at(scene, px + x, t * 0.72 + y, pz + 1, s)));
      }
    },
  };
}

const fieldNoise = noise(33);
const lane = (z: number) => -2.6 + Math.sin(z * 0.2 + 0.6) * 2.6 - z * 0.05;
const fieldHeight: Height = (x, z) => fieldNoise(x * 0.085, z * 0.1) * 1.5 + Math.max(0, -z) * 0.075 + smooth(-z, 8, 24) * 1.3 * (0.6 + 0.4 * Math.sin(x * 0.16 + 1));
/** Which crop grows where: 0 is meadow, 1 is standing, 2 is mown. */
const crop = (x: number, z: number) => {
  if (Math.abs(x - lane(z)) < 1.5) return 0;
  if (Math.hypot((x + 6.5) / 3.4, (z - 0.8) / 2.6) < 1 || Math.hypot((x - 3) / 2.4, (z - 2.2) / 2.4) < 1 || Math.hypot((x - 6.2) / 2.4, (z + 6.6) / 2.4) < 1) return 0;
  const k = Math.sin(x * 0.21 + z * 0.12) + Math.sin(z * 0.34 - x * 0.05 + 1.2);
  return k > 0.15 ? 1 : k < -0.7 ? 2 : 0;
};
function fields(w: World): Land {
  return {
    sky: w.page[2],
    haze: [20, 58],
    camera: { wide: { from: [0, 5, 18], to: [0, 2.2, 0], fov: 26 }, tall: { from: [1.7, 5.2, 18.5], to: [1.7, 2.1, 0], fov: 31 } },
    sun: { color: "#FFDFA6", from: [8, 8.5, 6.5], power: 2.9 },
    air: DAYLIGHT,
    build(scene, kit) {
      ground(scene, [-50, 50, -44, 14], 0.19, fieldHeight, (x, z, _y, _s, c) => {
        const k = crop(x, z);
        const v = 0.5 + 0.5 * fieldNoise(x * 0.5, z * 0.5);
        if (k === 1) mixed(...w.crop.ground, v, c);
        else if (k === 2) mixed(...w.crop.mown, 0.5 + 0.5 * Math.sin((x * 0.8 + z * 0.35) * 5), c);
        else mixed(...w.ground.golden, v, c);
        c.lerp(tmp.set(w === WORLDS.meadow ? "#F6E4BC" : w.path), (1 - smooth(Math.abs(x - lane(z)), 0.5, 0.85)) * 0.95);
        c.lerp(tmp.set(w.page[3]), smooth(z, 6.5, 10.5));
      });
      sow(scene, wheat(w.crop.ear), 42000, 6, ["#FFFFFF", "#FFF1D2", "#F7E2B4"], (r) => {
        const x = (r() - 0.5) * 80, z = 6.5 - r() * 36;
        return crop(x, z) === 1 ? { x, y: fieldHeight(x, z) - 0.05, z, s: 0.5 + r() * 0.16, lean: -0.12 } : null;
      });
      sow(scene, tuft(), 40000, 7, w.blades.golden, (r) => {
        const x = (r() - 0.5) * 78, z = 7.5 - r() * 34;
        return crop(x, z) === 0 && Math.abs(x - lane(z)) > 0.85 ? { x, y: fieldHeight(x, z) - 0.02, z, s: 0.17 + r() * 0.16 } : null;
      });
      const r = random(12);
      const put = (x: number, z: number, s: number, ry = 0) => at(scene, x, fieldHeight(x, z) - 0.03, z, s, ry);
      w.landmark(put(6.2, -7.5, 1.12, -0.35), kit);
      for (const [x, z, s, ry] of [[-6.4, 1.4, 0.72, 0.3], [-4.9, 0.4, 0.62, 0.1], [-8.2, 0.3, 0.62, 0.4], [2.2, 2.2, 0.76, -0.2], [3.9, 1.5, 0.64, -0.35]]) w.hive(put(x, z, s, ry), kit, r);
      // Two beds of sunflowers, each flower with room of its own, all facing the sun.
      const heads: [number, number][] = [];
      for (let i = 0; i < 900 && heads.length < 74; i++) {
        const x = i % 2 ? -10 - r() * 6.5 : 7.4 + r() * 8, z = 2.9 - r() * 5;
        if (heads.some(([a, b]) => Math.hypot(a - x, (b - z) * 0.8) < 0.72)) continue;
        heads.push([x, z]);
        w.sun(put(x, z, 0.56 + r() * 0.16, 0.2 + (r() - 0.5) * 0.4), kit, heads.length);
      }
      [[-3.6, 2.4], [0.3, 0.6], [-1.2, -3], [2.4, -4.6]].forEach(([x, z], i) => w.sun(put(x, z, 0.62, 0.2), kit, i));
      for (let i = 0; i < 70; i++) {
        const x = (r() - 0.5) * 80, z = -15 - r() * 21;
        if (Math.abs(x - lane(z)) < 2 || Math.hypot(x - 6.2, z + 7.5) < 3) continue;
        const o = put(x, z, 0.65 + r() * 0.6, r() * 6);
        if (r() < 0.4) w.bushy(o, kit, r, "golden");
        else w.tall(o, kit, r, "golden");
      }
      for (let i = 0; i < 40; i++) {
        const x = (r() - 0.5) * 26, z = 3.3 - r() * 5;
        if (crop(x, z) === 0 && Math.abs(x - lane(z)) > 1) w.bloom(put(x, z, 0.42 + r() * 0.3, r() - 0.5), kit, i);
      }
      w.guests?.golden?.(put, kit, scene, r);
      if (w !== WORLDS.space) for (const [x, y, z, s] of [[-10.5, 6.6, -26, 1], [14, 6.9, -30, 1.2], [-1, 7.2, -34, 0.9]]) cloud(at(scene, x, y, z, s));
    },
  };
}

const riverNoise = noise(47);
/** The middle of the water at each depth, and half its width: a thread by the far hill, broad by the viewer. */
const flow = (z: number) => 3.4 - smooth(z, -9, 3) * 4 + Math.sin(z * 0.36 + 0.5) * 1.5 - smooth(z, -1, 4.6) * 9;
const reach = (z: number) => 0.85 + smooth(z, -12, 4) * 1.75;
const bankAt = (x: number, z: number) => {
  // Distance to the winding line, not straight across, so bends keep their width.
  let d = 99;
  for (let k = -3; k <= 3; k += 0.5) d = Math.min(d, Math.hypot(x - flow(z + k), k) - reach(z + k));
  // The water slips behind the first rise, so no trench runs up the far hill.
  return d + smooth(-z, 8.5, 12) * 4;
};
const riverHeight: Height = (x, z) => {
  const land = 0.42 + riverNoise(x * 0.14, z * 0.14) * 0.42 + Math.max(0, -z - 3) * 0.085 + smooth(-z, 12, 26) * 1.4;
  return MathUtils.lerp(-0.4, land, smooth(bankAt(x, z), -0.45, 0.85));
};
const STONES = [["#A98BE0", 1, 0.72, -7.6], ["#F08FB0", 0.86, 0.8, -6.5], ["#3FC4B2", 1.12, 0.66, -5.35], ["#FFB63F", 0.8, 0.74, -4.3], ["#8A66D6", 0.98, 0.78, -3.3]] as const;
/** Slide a stone back from the viewer until it sits just at the water's edge. */
const edgeFrom = (x: number) => {
  for (let k = 3; k > -6; k -= 0.05) if (bankAt(x, k) > 0.02 && bankAt(x, k + 0.3) < 0.02) return k;
  return 0;
};
const BRIDGE_Z = -5.2;
function river(w: World): Land {
  return {
    sky: w.page[3],
    haze: [19, 54],
    camera: { wide: { from: [0, 5.8, 17.5], to: [0, 1.6, 0], fov: 26.5 }, tall: { from: [-1.3, 6, 18], to: [-1.3, 1.5, 0], fov: 31 } },
    sun: { color: "#FFB48A", from: [12, 5.4, 4], power: 2.9 },
    air: { sky: "#FFE9E2", bounce: "#D5CBC0", power: 0.95, room: 0.32 },
    water: { near: w.water.sunset[1], deep: w.water.sunset[0], far: -24, open: false },
    build(scene, kit) {
      ground(scene, [-48, 48, -42, 14], 0.17, riverHeight, (x, z, y, _s, c) => {
        mixed(...w.ground.sunset, 0.5 + 0.5 * riverNoise(x * 0.45, z * 0.45), c);
        c.lerp(tmp.set(w === WORLDS.meadow ? "#EED9A0" : w.sand), (1 - smooth(y, 0.08, 0.3)) * 0.95);
        c.lerp(tmp.set(w.page[4]), smooth(z, 6, 9.5));
      });
      sow(scene, tuft(), 60000, 15, w.blades.sunset, (r) => {
        const x = (r() - 0.5) * 78, z = 8 - r() * 36, y = riverHeight(x, z);
        return y > 0.27 ? { x, y: y - 0.02, z, s: 0.19 + r() * 0.17 } : null;
      });
      const r = random(31);
      const put = (x: number, z: number, s: number, ry = 0) => at(scene, x, riverHeight(x, z) - 0.03, z, s, ry);
      w.crossing(at(scene, flow(BRIDGE_Z), 0.32, BRIDGE_Z, 1.02, 0.1), kit);
      for (const [x, z, s] of [[-9.4, -4.4, 1.15], [12, -1.4, 1.2], [-13.4, -3.6, 1.25], [8.6, -5, 1]]) w.tall(put(x, z, s, r() * 6), kit, r, "sunset");
      let n = 0;
      for (let i = 0; i < 600 && n < 84; i++) {
        const x = (r() - 0.5) * 74, z = -7.5 - r() * 26;
        if (bankAt(x, z) < 1.3 || Math.hypot(x - flow(BRIDGE_Z), z - BRIDGE_Z) < 3.4) continue;
        n++;
        const o = put(x, z, 0.75 + r() * 0.6, r() * 6);
        if (r() < 0.25) w.bushy(o, kit, r, "sunset");
        else w.tall(o, kit, r, "sunset");
      }
      for (let i = 0; i < 400 && n < 122; i++) {
        const x = (r() - 0.5) * 26, z = 3.2 - r() * 11, d = bankAt(x, z);
        if (d < 0.05 || d > 0.4 || (x < -2.4 && x > -8.6)) continue;
        n++;
        w.reed(put(x, z, 0.5 + r() * 0.25, r() * 3), kit, r);
      }
      for (let i = 0; i < 110; i++) {
        const x = (r() - 0.5) * 28, z = 3.4 - r() * 9;
        if (bankAt(x, z) > 0.7) w.bloom(put(x, z, 0.45 + r() * 0.35, r() - 0.5), kit, i);
      }
      for (const [x, z, s] of [[3.4, 3, 0.8], [11, 2.2, 1], [-7.2, -4, 0.8]]) w.bushy(put(x, z, s, r()), kit, r, "sunset");
      for (let i = 0; i < 26; i++) {
        const z = 4 - r() * 14, side = r() < 0.5 ? -1 : 1, x = flow(z) + side * (reach(z) + 0.1 + r() * 0.2);
        if (x < -2 && x > -9) continue;
        add(scene, blob(0.13 + r() * 0.13, 0.1, 3), kit.mat(["#D8CDBB", "#C6BBAE", "#E6DCCB"][i % 3], 1), [x, 0.08, z], [1.2, 0.7, 1]);
      }
      w.guests?.sunset?.(put, kit, scene, r);
    },
    loose: () => STONES.map(([color, sx, sy, x]) => {
      const o = new Group();
      add(o, blob(0.34, 0.045), new MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.12 }), [0, 0.1, 0], [sx, sy, 0.85]);
      o.position.set(x, 0.06, edgeFrom(x));
      return o;
    }),
  };
}

export const LANDS: Record<string, Land> = Object.fromEntries(
  Object.entries(WORLDS).flatMap(([name, w]) => [
    [`${name}-morning`, wood(w, "morning")],
    [`${name}-noon`, lake(w)],
    [`${name}-golden`, fields(w)],
    [`${name}-sunset`, river(w)],
    [`${name}-twilight`, wood(w, "twilight")],
  ]),
);

/* ------------------------------------------------------------------ camera */

export interface Shot { picture: string; loose: { url: string; left: number; top: number; width: number; w: number; h: number }[] }

export const sheet = ({ width, height }: Size) => {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  return { c, g: c.getContext("2d", { willReadFrequently: true })! };
};

export function shoot(name: string, shape: "wide" | "tall", size: Size): Shot {
  const land = LANDS[name];
  const canvas = document.createElement("canvas");
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  // Drawn at twice the size and shrunk, so a blade of grass is a clean line and not a row of dots.
  renderer.setPixelRatio(1);
  renderer.setSize(size.width * 2, size.height * 2, false);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  if (land.water) renderer.clippingPlanes = [new Plane(new Vector3(0, 1, 0), 0.0)];

  const scene = new Scene();
  scene.fog = new Fog(land.sky, ...land.haze);
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = land.air.room;
  const sun = new DirectionalLight(land.sun.color, land.sun.power);
  sun.position.set(...land.sun.from);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(8192);
  sun.shadow.normalBias = 0.05;
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 4;
  const lakeside = land.water?.open;
  const far = lakeside ? 46 : 26;
  sun.position.multiplyScalar(2.4);
  sun.target.position.set(0, 0, lakeside ? -20 : -5);
  sun.position.add(sun.target.position);
  Object.assign(sun.shadow.camera, { left: -far, right: far, top: far * 0.7, bottom: -far * 0.7, near: 1, far: 130 });
  scene.add(new HemisphereLight(land.air.sky, land.air.bounce, land.air.power), sun, sun.target);

  const kit = new Kit();
  const world = new Group();
  scene.add(world);
  land.build(world, kit);

  const view = land.camera[shape];
  const camera = new PerspectiveCamera(view.fov, size.width / size.height, 1, 160);
  const aim = (flip: 1 | -1) => {
    camera.position.set(view.from[0], view.from[1] * flip, view.from[2]);
    camera.lookAt(view.to[0], view.to[1] * flip, view.to[2]);
    camera.updateMatrixWorld();
  };
  const take = () => {
    renderer.render(scene, camera);
    const s = sheet(size);
    s.g.imageSmoothingQuality = "high";
    s.g.drawImage(canvas, 0, 0, size.width, size.height);
    return s;
  };

  aim(1);
  const front = take();
  const out = sheet(size);
  const g = out.g;
  const { width: W, height: H } = size;

  if (land.water) {
    // The world seen from below the surface, turned over, is exactly its reflection.
    aim(-1);
    const under = take();
    aim(1);
    const row = (z: number) => ((1 - new Vector3(0, 0, z).project(camera).y) / 2) * H;
    const top = row(land.water.far);
    const wash = g.createLinearGradient(0, top, 0, H);
    wash.addColorStop(0, land.water.deep);
    wash.addColorStop(lakeside ? 0.8 : 1, land.water.near);
    g.fillStyle = wash;
    g.fillRect(0, top, W, H - top);
    for (let y = Math.floor(top); y < H; y++) {
      const t = (y - top) / (H - top);
      // Each line of the reflection slips sideways a little, more as it nears, which is what still water does.
      const slip = Math.sin(y * 0.55) * (0.4 + t * 5) + Math.sin(y * 0.17) * t * 6;
      g.globalAlpha = (lakeside ? 0.62 : 0.5) * (1 - smooth(t, lakeside ? 0.25 : 0.7, lakeside ? 0.86 : 1.2));
      g.drawImage(under.c, 0, H - 1 - y, W, 1, slip, y, W, 1);
    }
    g.globalAlpha = 1;
    const r = random(77);
    g.strokeStyle = "#FFFFFF";
    g.lineCap = "round";
    for (let i = 0; i < 70; i++) {
      const t = 0.12 + r() * 0.84, y = top + t * (H - top), long = (14 + r() * 46) * (0.35 + t) * (H / 760);
      g.globalAlpha = 0.18 + r() * 0.4;
      g.lineWidth = 1 + t * 2.2;
      const x = r() * W;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + long / 2, y - 2 - t * 3, x + long, y);
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  g.drawImage(front.c, 0, 0);

  g.globalCompositeOperation = "lighter";
  for (const s of land.glows ?? []) {
    const p = new Vector3(s.x, s.y, s.z);
    const unit = H / 2 / Math.tan(MathUtils.degToRad(view.fov / 2)) / camera.position.distanceTo(p);
    p.project(camera);
    const [x, y, rad] = [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H, unit * s.size];
    const light = g.createRadialGradient(x, y, 0, x, y, rad);
    const [cr, cg, cb] = new Color(s.color).convertLinearToSRGB().toArray().map((v) => Math.round(v * 255));
    light.addColorStop(0, `rgba(${cr},${cg},${cb},${s.size > 1 ? 0.6 : 1})`);
    light.addColorStop(0.25, `rgba(${cr},${cg},${cb},${s.size > 1 ? 0.24 : 0.55})`);
    light.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    g.fillStyle = light;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.globalCompositeOperation = "source-over";

  const loose: Shot["loose"] = [];
  for (const o of land.loose?.(kit) ?? []) {
    const p = o.position.clone().project(camera);
    // A soft shadow stays on the ground when the stone is lifted.
    const unit = (H / 2 / Math.tan(MathUtils.degToRad(view.fov / 2)) / camera.position.distanceTo(o.position)) * 0.38;
    const [sx, sy] = [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H];
    const shade = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, "rgba(38,56,70,0.42)");
    shade.addColorStop(1, "rgba(38,56,70,0)");
    g.save();
    g.translate(sx + unit * 0.25, sy + unit * 0.12);
    g.scale(unit * 1.35, unit * 0.5);
    g.fillStyle = shade;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
    world.visible = false;
    scene.add(o);
    const alone = take();
    scene.remove(o);
    world.visible = true;
    const px = alone.g.getImageData(0, 0, W, H).data;
    let [x0, y0, x1, y1] = [W, H, 0, 0];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const cut = sheet({ width: x1 - x0 + 1, height: y1 - y0 + 1 });
    cut.g.drawImage(alone.c, -x0, -y0);
    loose.push({ url: cut.c.toDataURL("image/png"), left: (x0 / W) * 100, top: (y0 / H) * 100, width: (cut.c.width / W) * 100, w: cut.c.width, h: cut.c.height });
  }

  // Let the bottom go, so the section below takes over without a line.
  g.globalCompositeOperation = "destination-out";
  const fade = g.createLinearGradient(0, H * 0.84, 0, H);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(0.55, "rgba(0,0,0,0.55)");
  fade.addColorStop(1, "rgba(0,0,0,1)");
  g.fillStyle = fade;
  g.fillRect(0, H * 0.84, W, H * 0.16);

  const rise = g.createLinearGradient(0, 0, 0, H * 0.12);
  rise.addColorStop(0, "rgba(0,0,0,1)");
  rise.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = rise;
  g.fillRect(0, 0, W, H * 0.12);

  renderer.dispose();
  renderer.forceContextLoss();
  return { picture: out.c.toDataURL("image/png"), loose };
}
