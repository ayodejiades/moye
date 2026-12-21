/** The three worlds and the things to count in each. */
import {
  CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, Quaternion, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from "three";
import { add, ball, blob, C, hillY, random, star, turned, type Kit, type Shared, type V3 } from "./kit";

export type World = "meadow" | "dinosaurs" | "space";

export interface WorldLook { sky: string; ground: string; far: string[]; sun: string; fill: string; bounce: string; rim: string; fill_: number }
/** `ground` must match --hero-ground and `sky` must match the background in app/globals.css. */
export const LOOKS: Record<World, WorldLook> = {
  meadow: { sky: "#DDF1F3", ground: "#86C79B", far: ["#A9D6BC", "#C6E4DA"], sun: "#FFE9C4", fill: "#D9F0FF", bounce: "#A9CFA6", rim: "#FFE2B8", fill_: 0.9 },
  dinosaurs: { sky: "#FCE6DD", ground: "#EFB49C", far: ["#F3C9B7", "#F8D9CB"], sun: "#FFE0B8", fill: "#FFE9E4", bounce: "#E7A58E", rim: "#FFD0B0", fill_: 0.9 },
  space: { sky: "#2A1B4D", ground: "#8E78C9", far: ["#5E47A0", "#453079"], sun: "#FFF1DC", fill: "#8C78D6", bounce: "#6A4FB8", rim: "#8FE3D8", fill_: 1.0 },
};

const place = (g: Object3D, x: number, z: number, s = 1, ry = 0, lift = 0) => {
  const o = new Group();
  o.position.set(x, hillY(x, z) + lift, z);
  o.scale.setScalar(s);
  o.rotation.y = ry;
  g.add(o);
  return o;
};

/** Thousands of blades in one draw call, bending in the same wind as the fur. */
function grass(g: Group, shared: Shared, count: number, root: string, tip: string, height: number) {
  const blade = new PlaneGeometry(0.11, 1, 1, 4);
  blade.translate(0, 0.5, 0);
  const p = blade.getAttribute("position");
  const n = blade.getAttribute("normal");
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setXYZ(i, p.getX(i) * (1 - y * 0.82), y, y * y * 0.28);
    n.setXYZ(i, 0, 1, 0.25); // Lit like the ground it grows from, so it looks soft and not spiky.
  }
  const m = new MeshStandardMaterial({ roughness: 1, side: DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: shared.time, uRoot: { value: new Color(root) }, uTip: { value: new Color(tip) } });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime; varying float vY; varying float vTone;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vY = position.y; vTone = fract(instanceMatrix[3][0] * 3.7 + instanceMatrix[3][2] * 1.3);
        transformed.x += sin(uTime * 1.1 + instanceMatrix[3][0] * .7 + instanceMatrix[3][2]) * .22 * vY * vY;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uRoot, uTip; varying float vY; varying float vTone;")
      .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(vNormal);")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(uRoot, uTip, vY * vY) * (.92 + .16 * vTone);");
  };
  const mesh = new InstancedMesh(blade, m, count);
  const r = random(7);
  const mtx = new Matrix4();
  const q = new Quaternion();
  const up = new Vector3(0, 1, 0);
  for (let i = 0; i < count; i++) {
    let x = 0;
    let z = 0;
    do {
      x = (r() - 0.5) * 25;
      z = 5 - r() * r() * 14;
    } while (Math.hypot(x, (z - 0.3) * 1.2) < 1.35);
    const h = height * (0.55 + r() * 0.75);
    mtx.compose(new Vector3(x, hillY(x, z) - 0.03, z), q.setFromAxisAngle(up, (r() - 0.5) * 1.6), new Vector3(1, h, 1));
    mesh.setMatrixAt(i, mtx);
  }
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  g.add(mesh);
}

function farHills(g: Group, look: WorldLook, kit: Kit) {
  const near = kit.mat(look.far[0], 1);
  const far = kit.mat(look.far[1], 1);
  for (const [x, y, z, rx, ry, m] of [
    [-9, -2.6, -13, 8, 5, near], [7, -3, -14, 10, 5.2, near],
    [-2, -3, -19, 11, 6.2, far],
    // Seen only on very wide screens, so the world never runs out at the sides.
    [-34, -3, -19, 14, 8.5, far], [33, -3, -19, 14, 8, far], [-23, -5.5, -10, 13, 6.6, near], [23, -5.5, -10, 13, 6.2, near], [15, -2.5, -20, 10, 7.5, far], [-19, -2.5, -20, 10, 8, far],
  ] as const) {
    const h = add(g, ball(1, 48), m, [x, y, z], [rx, ry, 3]);
    h.castShadow = false;
  }
}

function cloud(g: Group, kit: Kit, x: number, y: number, z: number, s: number) {
  const o = new Group();
  o.position.set(x, y, z);
  o.scale.setScalar(s);
  o.userData.drift = x;
  g.add(o);
  for (const [cx, cy, r] of [[-0.95, -0.05, 0.55], [-0.2, 0.22, 0.82], [0.7, 0.05, 0.62], [1.3, -0.12, 0.4]]) {
    add(o, blob(r, 0.05), kit.mat("#FFFFFF", 1), [cx, cy, 0], [1, 0.8, 0.8]).castShadow = false;
  }
}

export function tree(o: Object3D, kit: Kit, leaf: string, leaf2: string) {
  add(o, new TubeGeometry(new CatmullRomCurve3([new Vector3(0, -0.1, 0), new Vector3(0.08, 0.8, 0), new Vector3(-0.04, 1.7, 0)]), 14, 0.17, 12), kit.mat(C.bark, 0.9));
  for (const [x, y, z, r, c] of [[0, 2.3, 0, 0.95, leaf], [-0.72, 1.95, 0.12, 0.62, leaf2], [0.72, 2.0, 0.1, 0.66, leaf2], [0.16, 2.95, -0.05, 0.6, leaf]] as const)
    add(o, blob(r, 0.14), kit.mat(c, 1), [x, y, z]);
}

export function mushroom(o: Object3D, kit: Kit, cap: string) {
  add(o, turned([[0, 0], [0.2, 0.02], [0.15, 0.3], [0.13, 0.55]]), kit.mat(C.cream, 0.8));
  add(o, new SphereGeometry(0.46, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), kit.mat(cap, 0.55), [0, 0.48, 0], [1, 0.82, 1]);
  for (const [a, t, r] of [[0.4, 0.5, 0.09], [1.6, 0.8, 0.07], [2.6, 0.45, 0.06], [0.9, 1.1, 0.06], [-0.6, 0.9, 0.08]])
    add(o, ball(r, 14), kit.mat(C.cream, 0.7), [Math.cos(a) * Math.sin(t) * 0.45, 0.48 + Math.cos(t) * 0.37, Math.sin(a) * Math.sin(t) * 0.45], [1, 0.6, 1]);
}

export function flower(o: Object3D, kit: Kit, petal: string) {
  add(o, new CylinderGeometry(0.025, 0.035, 0.62, 8), kit.mat(C.tealDeep), [0, 0.3, 0]);
  const head = new Group();
  head.position.set(0, 0.64, 0);
  head.rotation.x = 0.9;
  o.add(head);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    add(head, ball(1, 14), kit.mat(petal, 0.8), [Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13], [0.11, 0.04, 0.075], [0, -a, 0]);
  }
  add(head, ball(0.075, 14), kit.mat(C.cream, 0.8), [0, 0.03, 0]);
}

const smooth = (pts: V3[]) => new CatmullRomCurve3(pts.map((p) => new Vector3(...p)));

export function dino(o: Object3D, kit: Kit) {
  const skin = kit.mat("#4FC0AE", 0.75);
  const dark = kit.mat("#2E9B8B", 0.75);
  const belly = kit.mat("#BDE8DC", 0.8);
  // One swept shape from tail tip to head, so there are no seams between ball and tube.
  const spine = smooth([[-2.5, 0.75, 0], [-1.8, 0.5, 0], [-1, 0.85, 0], [0, 1.15, 0], [0.82, 1.42, 0], [1.2, 2.05, 0], [1.3, 2.7, 0], [1.42, 3.2, 0]]);
  const radius = [0.06, 0.17, 0.52, 0.84, 0.5, 0.3, 0.26, 0.28];
  const tube = new TubeGeometry(spine, 90, 1, 28);
  const p = tube.getAttribute("position");
  const at = new Vector3();
  for (let i = 0; i <= 90; i++) {
    const u = i / 90;
    spine.getPointAt(u, at);
    const f = spine.getUtoTmapping(u, 0) * 7;
    const k = Math.min(6, Math.floor(f));
    const t = f - k;
    const e = t * t * (3 - 2 * t);
    const r = radius[k] * (1 - e) + radius[k + 1] * e;
    for (let j = 0; j <= 28; j++) {
      const n = i * 29 + j;
      p.setXYZ(n, at.x + (p.getX(n) - at.x) * r, at.y + (p.getY(n) - at.y) * r, at.z + (p.getZ(n) - at.z) * r);
    }
  }
  tube.computeVertexNormals();
  add(o, tube, skin);
  add(o, ball(0.06, 12), skin, [-2.5, 0.75, 0]);
  add(o, ball(), skin, [1.62, 3.32, 0], [0.56, 0.42, 0.42]);
  add(o, ball(), skin, [1.98, 3.2, 0], [0.34, 0.27, 0.34]);
  add(o, ball(), belly, [0.05, 0.86, 0], [0.8, 0.6, 0.68]);
  for (const s of [-1, 1]) {
    add(o, ball(1, 20), kit.mat(C.ink, 0.15), [1.74, 3.45, s * 0.36], [0.095, 0.12, 0.07]);
    add(o, ball(1, 10), new MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false }), [1.78, 3.5, s * 0.42], [0.03, 0.035, 0.02]);
    add(o, ball(1, 16), kit.mat(C.rose, 0.8), [1.86, 3.24, s * 0.33], [0.1, 0.07, 0.05]);
    add(o, ball(0.028, 8), dark, [2.28, 3.26, s * 0.12]);
    for (const x of [-0.55, 0.6]) {
      add(o, turned([[0, 0], [0.26, 0.02], [0.25, 0.16], [0.21, 0.4], [0.24, 0.75]]), skin, [x, 0, s * 0.42]);
      for (const t of [-0.12, 0, 0.12]) add(o, ball(0.05, 10), belly, [x + 0.21 - Math.abs(t) * 0.3, 0.06, s * 0.42 + t]);
    }
  }
  for (const [x, y, z, r] of [[-0.5, 1.72, 0.4, 0.13], [-0.1, 1.86, 0.36, 0.16], [0.35, 1.72, 0.4, 0.11], [-0.9, 1.35, 0.32, 0.1], [1.12, 2.2, 0.24, 0.08], [1.24, 2.6, 0.22, 0.07]])
    add(o, ball(1, 16), dark, [x, y, z], [r, r * 0.8, 0.06], [-0.6, 0, 0]);
}

export function palm(o: Object3D, kit: Kit) {
  const trunk = new CatmullRomCurve3([new Vector3(0, -0.1, 0), new Vector3(0.16, 0.9, 0), new Vector3(0.02, 2, 0)]);
  add(o, new TubeGeometry(trunk, 16, 0.13, 12), kit.mat(C.bark, 0.9));
  for (let i = 0; i < 5; i++) add(o, new TorusGeometry(0.135, 0.035, 8, 20), kit.mat("#A06C48", 0.9), trunk.getPoint(0.18 + i * 0.16).toArray() as V3, [1, 1, 1], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const leaf = new Group();
    leaf.position.set(0.02, 2, 0);
    leaf.rotation.y = a;
    o.add(leaf);
    const geo = new SphereGeometry(1, 24, 10);
    geo.scale(0.72, 0.05, 0.23);
    geo.translate(0.66, 0, 0);
    const p = geo.getAttribute("position");
    for (let n = 0; n < p.count; n++) p.setY(n, p.getY(n) + 0.28 * Math.sin(p.getX(n) * 1.7) - p.getX(n) ** 2 * 0.34);
    geo.computeVertexNormals();
    add(leaf, geo, kit.mat(i % 2 ? "#4FB59B" : "#35A088", 0.85));
  }
}

export function buildWorld(world: World, kit: Kit, shared: Shared, blades: number, hour: "day" | "night" = "day") {
  const g = new Group();
  const look = LOOKS[world];
  farHills(g, look, kit);

  if (world === "meadow") {
    grass(g, shared, blades, "#4FA685", "#B9DC97", 0.46);
    tree(place(g, -6.6, -3.2, 1.35), kit, "#4FA98C", "#77C09B");
    tree(place(g, -3.6, -6.5, 1.05), kit, "#86C7AC", "#9FD3BA");
    for (const [x, z, s] of [[-12.5, -4, 1.3], [-10.6, -7, 1], [13, -4.5, 1.25], [11.2, -7.5, 1]]) tree(place(g, x, z, s), kit, "#86C7AC", "#9FD3BA");
    const home = place(g, 6.9, -3.4, 1.5, -0.1);
    tree(home, kit, "#4FA98C", "#77C09B");
    // The hive Moyo is named for: a stack of rounded rings on the near branch.
    const hive = new Group();
    hive.position.set(-1.15, 1.05, 0.45);
    home.add(hive);
    add(hive, new CylinderGeometry(0.035, 0.035, 0.5, 8), kit.mat(C.bark), [0, 0.6, 0]);
    for (const [y, r] of [[0.36, 0.2], [0.22, 0.31], [0.06, 0.38], [-0.1, 0.36], [-0.25, 0.25]]) add(hive, new TorusGeometry(r * 0.62, r * 0.44, 16, 36), kit.mat(C.honey, 0.75), [0, y, 0], [1, 1, 0.75], [Math.PI / 2, 0, 0]);
    add(hive, ball(1, 18), kit.mat("#6B432A"), [0, 0.02, 0.36], [0.11, 0.13, 0.05]);
    mushroom(place(g, -2.5, -0.7, 0.95), kit, C.rose);
    mushroom(place(g, -3.05, -0.3, 0.6), kit, C.rose);
    mushroom(place(g, 3.15, -1.3, 1.1), kit, C.plum500);
    const petals = [C.rose, "#FFFFFF", C.lilac];
    [[-1.9, 0.8], [-4.4, 0.6], [-5.6, -1], [2.1, 0.9], [4.3, 0.4], [5.6, -0.6], [-3.5, -2.2], [2.4, -2.6], [7.4, 0.2], [-7.4, 0.2]].forEach(([x, z], i) =>
      flower(place(g, x, z, 0.85 + (i % 3) * 0.2, i), kit, petals[i % 3]));
    if (hour === "day") {
      cloud(g, kit, -9.5, 6.4, -12, 1.25);
      cloud(g, kit, 9.5, 8.2, -13, 1.1);
    }
  } else if (world === "dinosaurs") {
    grass(g, shared, Math.round(blades * 0.32), "#DE9A86", "#F9CDB4", 0.3);
    const volcano = place(g, 8.6, -9, 1.25);
    add(volcano, turned([[0, 3.2], [0.6, 3.2], [0.85, 3.42], [1.05, 3.28], [1.5, 2.2], [2.3, 0.9], [3.4, -0.4]]), new MeshStandardMaterial({ color: "#C99BC0", roughness: 1, side: DoubleSide }));
    volcano.children.forEach((o) => (o.receiveShadow = o.castShadow = false)); // Too far away to shadow cleanly.
    for (const [a, l] of [[0.6, 0.9], [1.4, 1.5], [2.3, 1], [1.9, 0.6]]) {
      const drip = smooth([[Math.cos(a) * 0.95, 3.34, Math.sin(a) * 0.95], [Math.cos(a) * 1.22, 2.85, Math.sin(a) * 1.22], [Math.cos(a) * (1.22 + l * 0.3), 2.85 - l * 0.75, Math.sin(a) * (1.22 + l * 0.3)]]);
      add(volcano, new TubeGeometry(drip, 18, 0.18, 12), kit.mat(C.rose, 0.5));
      add(volcano, ball(0.21, 16), kit.mat(C.rose, 0.5), drip.getPoint(1).toArray() as V3);
    }
    add(volcano, new TorusGeometry(0.85, 0.17, 14, 40), kit.mat(C.rose, 0.5), [0, 3.38, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    cloud(g, kit, 6.3, 5.6, -9, 0.75);
    cloud(g, kit, -10, 7.6, -13, 1.15);
    dino(place(g, -6.5, -2.4, 1.12, -0.35), kit);
    palm(place(g, -3.1, -3.6, 1.1, 0.4), kit);
    palm(place(g, 4.1, -3.4, 1.25, 2), kit);
    palm(place(g, 3.2, -4.6, 0.9, 1), kit);
    for (const [x, z, s] of [[-10.5, -4, 1.4], [-13, -5.5, 1.1], [13.5, -3.5, 1.3]]) palm(place(g, x, z, s, x), kit);
    for (const [x, z, s] of [[2.5, -0.8, 0.5], [3.0, -0.5, 0.3], [-2.7, -0.4, 0.4], [6, 0.3, 0.6], [-6.4, 0.9, 0.45]]) add(place(g, x, z, s), blob(0.8, 0.16), kit.mat("#C98B86", 1), [0, 0.25, 0], [1.2, 0.75, 1]);
  } else {
    for (const [x, z, s] of [[-2.9, -1.2, 0.75], [3.9, -2.3, 1.05], [6.6, 0.4, 0.8], [-6.3, 0.2, 1.1], [-5, -4.5, 1.2], [1.5, -5, 0.8]]) {
      const c = place(g, x, z, s);
      add(c, new TorusGeometry(0.8, 0.2, 18, 48), kit.mat("#A18CD8", 1), [0, 0, 0], [1, 1, 0.55], [Math.PI / 2, 0, 0]);
      add(c, ball(1, 32), kit.mat("#6E57AE", 1), [0, -0.02, 0], [0.74, 0.05, 0.74]);
    }
    const planet = new Group();
    planet.position.set(-6.9, 3.5, -6);
    planet.rotation.set(0.35, 0, 0.35);
    g.add(planet);
    add(planet, ball(1.35, 48), kit.mat(C.rose, 0.8));
    for (const [y, w] of [[0.55, 0.1], [0.1, 0.16], [-0.45, 0.08]]) add(planet, new TorusGeometry(Math.sqrt(1.35 ** 2 - y * y) - 0.03, w * 0.5, 10, 64), kit.mat(C.blush, 0.8), [0, y, 0], [1, 1, 1.6], [Math.PI / 2, 0, 0]);
    add(planet, new TorusGeometry(2.05, 0.24, 8, 72), kit.mat("#F7D9C9", 0.8), [0, 0, 0], [1, 1, 0.16], [Math.PI / 2, 0, 0]);
    add(g, ball(0.85, 40), kit.mat(C.teal, 0.8), [9.6, 4.7, -8]);
    add(g, ball(0.3, 28), kit.mat("#F7D9C9", 0.9), [4.1, 5.5, -7]);

    const rocket = place(g, 6.3, -2.2, 1.15, -0.5, 0.35);
    rocket.rotation.z = -0.1;
    add(rocket, turned([[0, 0.1], [0.4, 0.1], [0.62, 0.6], [0.7, 1.2], [0.62, 1.85], [0.38, 2.45], [0, 2.85]]), kit.mat(C.cream, 0.45));
    add(rocket, new SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), kit.mat(C.rose, 0.5), [0, 2.2, 0], [1, 1.5, 1]);
    add(rocket, new TorusGeometry(0.27, 0.08, 14, 36), kit.mat(C.plum500, 0.5), [0, 1.35, 0.67]);
    add(rocket, ball(1, 24), new MeshPhysicalMaterial({ color: C.teal, roughness: 0.1, clearcoat: 1 }), [0, 1.35, 0.66], [0.24, 0.24, 0.09]);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      const fin = new Group();
      fin.rotation.y = a;
      rocket.add(fin);
      add(fin, ball(1, 24), kit.mat(C.rose, 0.5), [0.72, 0.28, 0], [0.22, 0.55, 0.1], [0, 0, 0.5]);
    }
    const r = random(3);
    const dot = new MeshBasicMaterial({ color: "#E9DEFF", toneMapped: false });
    const stars = new InstancedMesh(ball(0.045, 8), dot, 110);
    const m = new Matrix4();
    for (let i = 0; i < 110; i++) {
      const s = 0.4 + r() * r() * 1.4;
      m.makeScale(s, s, s).setPosition((r() - 0.5) * 44, 0.5 + r() * 11, -22);
      stars.setMatrixAt(i, m);
    }
    g.add(stars);
  }
  return g;
}

export interface Thing { holder: Group; /** Parts shown before and after it is counted. */ before: Group; after: Group; spin: boolean }

export function buildThing(world: World, kit: Kit, i: number): Thing {
  const holder = new Group();
  const before = new Group();
  const after = new Group();
  holder.add(before, after);
  const white = new MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false });
  const face = (o: Object3D, z: number, gap: number, y: number, happy: boolean) => {
    for (const s of [-1, 1]) {
      if (happy) add(o, new TorusGeometry(0.05, 0.016, 8, 16, Math.PI), kit.mat(C.ink), [s * gap, y, z]);
      else {
        add(o, ball(1, 16), kit.mat(C.ink, 0.15), [s * gap, y, z], [0.05, 0.062, 0.03]);
        add(o, ball(1, 8), white, [s * gap + 0.018, y + 0.025, z + 0.026], [0.016, 0.018, 0.008]);
      }
      add(o, ball(1, 12), kit.mat(C.rose, 0.9), [s * gap * 1.75, y - 0.07, z - 0.02], [0.045, 0.028, 0.02]);
    }
    add(o, new TorusGeometry(0.035, 0.012, 8, 14, Math.PI), kit.mat(C.ink), [0, y - 0.06, z], [1, 1, 1], [0, 0, Math.PI]);
  };

  if (world === "meadow") {
    const bee = (o: Group, happy: boolean) => {
      const b = new Group();
      b.rotation.y = i % 2 ? -0.45 : 0.45;
      o.add(b);
      const body = new SphereGeometry(0.36, 40, 30);
      add(b, body, kit.mat("#FFC24D", 0.8), [0, 0, 0], [1, 0.92, 1.18]);
      for (const z of [-0.2, 0.06]) add(b, new TorusGeometry(Math.sqrt(0.36 ** 2 - (z / 1.18) ** 2) - 0.03, 0.055, 12, 40), kit.mat(C.ink, 0.9), [0, 0, z], [1, 0.92, 1]);
      face(b, 0.4, 0.12, 0.03, happy);
      const wing = new MeshPhysicalMaterial({ color: "#FFFFFF", roughness: 0.2, transparent: true, opacity: 0.72 });
      for (const s of [-1, 1]) {
        const w = new Group();
        w.position.set(s * 0.1, 0.28, -0.05);
        w.userData.flap = s;
        b.add(w);
        add(w, ball(1, 20), wing, [s * 0.2, 0.17, 0], [0.24, 0.17, 0.035], [0, 0, s * 0.6]).castShadow = false;
        add(b, new TubeGeometry(smooth([[s * 0.07, 0.28, 0.24], [s * 0.1, 0.42, 0.32], [s * 0.15, 0.47, 0.4]]), 10, 0.014, 6), kit.mat(C.ink));
        add(b, ball(0.035, 10), kit.mat(C.ink), [s * 0.15, 0.47, 0.4]);
      }
    };
    bee(before, false);
    bee(after, true);
  } else if (world === "dinosaurs") {
    const tint = [C.teal, C.plum500, C.rose][i % 3];
    const egg = (o: Group, cracked: boolean) => {
      const shell = kit.mat(C.cream, 0.6);
      const inside = new MeshStandardMaterial({ color: "#F3DFCB", roughness: 0.9, side: DoubleSide });
      const cut = cracked ? Math.PI * 0.5 : 0;
      const geo = new SphereGeometry(0.34, 40, 28, 0, Math.PI * 2, cut, Math.PI - cut);
      if (cracked) {
        const p = geo.getAttribute("position");
        for (let n = 0; n <= 40; n++) p.setY(n, n % 4 < 2 ? 0.06 : -0.03);
      }
      add(o, geo, cracked ? inside : shell, [0, 0, 0], [1, 1.22, 1]);
      for (const [a, y, r] of [[0.1, -0.12, 0.07], [0.9, -0.22, 0.05], [-0.8, -0.1, 0.06], [2.2, -0.15, 0.07], [3.6, -0.2, 0.07], ...(cracked ? [] : [[0.5, 0.15, 0.06], [-0.5, 0.2, 0.07], [1.8, 0.1, 0.06]])]) {
        const ring = Math.sqrt(0.34 ** 2 - y * y);
        add(o, ball(1, 14), kit.mat(tint, 0.7), [Math.sin(a) * ring, y * 1.22, Math.cos(a) * ring], [r, r * 1.1, 0.025], [0, a, 0]);
      }
    };
    egg(before, false);
    egg(after, true);
    const baby = new Group();
    baby.position.y = 0.2;
    after.add(baby);
    add(baby, ball(), kit.mat(tint, 0.75), [0, 0.04, 0], [0.26, 0.25, 0.24]);
    add(baby, ball(), kit.mat(tint, 0.75), [0, -0.02, 0.14], [0.17, 0.12, 0.14]);
    for (const x of [-0.1, 0, 0.1]) add(baby, new ConeGeometry(0.045, 0.1, 12), kit.mat(C.cream, 0.8), [x, 0.29 - Math.abs(x) * 0.25, 0.02]);
    face(baby, 0.25, 0.12, 0.08, true);
    // The bubble is why an egg can float. Counting it pops the bubble and the egg hatches.
    const bubble = new MeshPhysicalMaterial({ color: "#FFFFFF", roughness: 0.03, transparent: true, opacity: 0.2, clearcoat: 1, depthWrite: false });
    add(before, ball(0.53, 40), bubble).castShadow = false;
    add(before, ball(1, 16), white, [-0.22, 0.3, 0.36], [0.085, 0.05, 0.02], [-0.5, -0.5, 0.6]).castShadow = false;
  } else {
    add(before, star(0.36, 0.1), kit.mat("#D6C9F2", 0.6));
    face(before, 0.15, 0.1, 0, false);
    const lit = new MeshStandardMaterial({ color: "#FFE3A0", roughness: 0.5, emissive: new Color("#FFC24D"), emissiveIntensity: 0.55 });
    add(after, star(0.4, 0.1), lit);
    face(after, 0.16, 0.11, 0, true);
  }
  after.visible = false;
  return { holder, before, after, spin: world === "space" };
}
