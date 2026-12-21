/** The animals and visitors that live in the landing page's three worlds. Built like Moyo: round shapes, big low eyes, no sharp edges. */
import {
  BufferGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, Shape,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector3, DoubleSide,
} from "three";
import { add, ball, C, Kit, turned, type V3 } from "../components/landing/stage/kit";

const white = new MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false });

/** One skin swept along a line, as thick as each radius says, so a body and its tail have no seam. */
function swept(points: V3[], radius: number[], squash = 1): BufferGeometry {
  const spine = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  const tube = new TubeGeometry(spine, 80, 1, 26);
  const p = tube.getAttribute("position");
  const at = new Vector3();
  const last = radius.length - 1;
  for (let i = 0; i <= 80; i++) {
    const u = i / 80;
    spine.getPointAt(u, at);
    const f = spine.getUtoTmapping(u, 0) * last;
    const k = Math.min(last - 1, Math.floor(f));
    const t = f - k;
    const e = t * t * (3 - 2 * t);
    const r = radius[k] * (1 - e) + radius[k + 1] * e;
    for (let j = 0; j <= 26; j++) {
      const n = i * 27 + j;
      p.setXYZ(n, at.x + (p.getX(n) - at.x) * r, at.y + (p.getY(n) - at.y) * r, at.z + (p.getZ(n) - at.z) * r * squash);
    }
  }
  tube.computeVertexNormals();
  return tube;
}

/** Two glossy eyes with a light in each, and a cheek under it. The head faces along x. */
function eyes(o: Object3D, kit: Kit, x: number, y: number, gap: number, s = 1, cheek = true) {
  for (const side of [-1, 1]) {
    add(o, ball(1, 20), kit.mat(C.ink, 0.15), [x, y, side * gap], [0.095 * s, 0.12 * s, 0.07 * s]);
    add(o, ball(1, 10), white, [x + 0.05 * s, y + 0.05 * s, side * (gap + 0.05 * s)], [0.032 * s, 0.037 * s, 0.022 * s]);
    if (cheek) add(o, ball(1, 14), kit.mat(C.rose, 0.8), [x + 0.1 * s, y - 0.2 * s, side * (gap - 0.01)], [0.1 * s, 0.07 * s, 0.05 * s]);
  }
}

function legs(o: Object3D, kit: Kit, skin: MeshStandardMaterial, toe: string, xs: number[], z: number, h: number, w: number) {
  for (const s of [-1, 1]) for (const x of xs) {
    add(o, turned([[0, 0], [w, 0.02], [w * 0.96, 0.16], [w * 0.82, h * 0.55], [w * 0.95, h]]), skin, [x, 0, s * z]);
    for (const t of [-0.12, 0, 0.12]) add(o, ball(0.055, 10), kit.mat(toe, 0.8), [x + w * 0.85 - Math.abs(t) * 0.3, 0.06, s * z + t]);
  }
}

/** Three horns and a scalloped frill. */
export function triceratops(o: Object3D, kit: Kit) {
  const skin = kit.mat("#F0957F", 0.78), pale = kit.mat("#FFD9C2", 0.8), dark = kit.mat("#D9705F", 0.78), horn = kit.mat("#FFF6E3", 0.5);
  add(o, swept([[-2.3, 0.55, 0], [-1.6, 0.68, 0], [-0.8, 1.1, 0], [0.1, 1.2, 0], [0.9, 1.25, 0], [1.4, 1.3, 0]], [0.07, 0.24, 0.72, 0.88, 0.7, 0.42]), skin);
  add(o, ball(0.07, 12), skin, [-2.3, 0.55, 0]);
  add(o, ball(), pale, [0, 0.88, 0], [0.88, 0.6, 0.72]);
  const head = new Group();
  head.position.set(1.62, 1.45, 0);
  o.add(head);
  add(head, ball(1, 40), dark, [-0.26, 0.42, 0], [0.16, 0.88, 0.98], [0, 0, 0.32]);
  add(head, ball(1, 40), pale, [-0.16, 0.42, 0], [0.13, 0.7, 0.8], [0, 0, 0.32]);
  for (let i = -3; i <= 3; i++) {
    const a = (i / 3) * 1.45;
    add(head, ball(0.13, 16), horn, [-0.36 - Math.cos(a) * 0.18, 0.44 + Math.cos(a) * 0.86, Math.sin(a) * 0.98]);
  }
  add(head, ball(), skin, [0.22, 0, 0], [0.62, 0.5, 0.52]);
  add(head, ball(), pale, [0.68, -0.14, 0], [0.32, 0.27, 0.32]);
  add(head, new ConeGeometry(0.1, 0.32, 20), horn, [0.72, 0.24, 0], [1, 1, 1], [0, 0, -0.35]);
  for (const s of [-1, 1]) add(head, new ConeGeometry(0.105, 0.72, 20), horn, [0.36, 0.7, s * 0.26], [1, 1, 1], [s * 0.16, 0, -0.42]);
  eyes(head, kit, 0.52, 0.12, 0.42, 1.05);
  legs(o, kit, skin, "#FFF6E3", [-0.62, 0.72], 0.5, 0.8, 0.27);
}

/** Two rows of soft plates down the back. */
export function stegosaurus(o: Object3D, kit: Kit) {
  const skin = kit.mat("#9B86DE", 0.78), pale = kit.mat("#DCD0F8", 0.8), plate = kit.mat("#F7A98F", 0.65);
  const spine: V3[] = [[-2.6, 0.75, 0], [-1.8, 0.75, 0], [-0.9, 1.3, 0], [0, 1.45, 0], [0.85, 1.1, 0], [1.45, 0.98, 0], [1.9, 1.02, 0]];
  add(o, swept(spine, [0.07, 0.2, 0.66, 0.88, 0.6, 0.3, 0.3]), skin);
  add(o, ball(0.07, 12), skin, [-2.6, 0.75, 0]);
  add(o, ball(), pale, [-0.05, 1.02, 0], [0.84, 0.66, 0.7]);
  add(o, ball(), skin, [2.02, 1.12, 0], [0.42, 0.34, 0.34]);
  add(o, ball(), pale, [2.32, 1.02, 0], [0.24, 0.2, 0.25]);
  eyes(o, kit, 2.17, 1.23, 0.28, 0.85);
  const leaf = new Shape();
  leaf.moveTo(0, 0);
  leaf.bezierCurveTo(0.62, 0.1, 0.36, 0.72, 0, 1);
  leaf.bezierCurveTo(-0.36, 0.72, -0.62, 0.1, 0, 0);
  const geo = new ExtrudeGeometry(leaf, { depth: 0.04, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 6, curveSegments: 20 });
  geo.translate(0, 0, -0.02);
  [[-1.75, 0.98, 0.36], [-1.25, 1.5, 0.52], [-0.72, 1.98, 0.68], [-0.12, 2.24, 0.78], [0.46, 2, 0.66], [0.96, 1.5, 0.48]].forEach(([x, y, s], i) =>
    add(o, geo, plate, [x, y + 0.02, i % 2 ? 0.16 : -0.16], [s, s, s], [i % 2 ? 0.2 : -0.2, 0, 0.42 - i * 0.16]));
  for (const s of [-1, 1]) add(o, new ConeGeometry(0.07, 0.42, 14), kit.mat("#FFF6E3", 0.5), [-2.36, 0.98, s * 0.12], [1, 1, 1], [s * 0.6, 0, 0.5]);
  legs(o, kit, skin, "#FFF6E3", [-0.7, 0.62], 0.46, 0.85, 0.26);
}

/** A pterosaur, wings out. Not a dinosaur: a flying cousin. It faces along x. */
export function pterosaur(o: Object3D, kit: Kit, lift = 0.34) {
  const skin = kit.mat("#8A6FD8", 0.75), pale = kit.mat("#E9DFFF", 0.8);
  const web = new MeshStandardMaterial({ color: "#BFA8F2", roughness: 0.85, side: DoubleSide });
  add(o, swept([[-0.95, 0.02, 0], [-0.5, 0, 0], [0, 0.02, 0], [0.45, 0.12, 0], [0.75, 0.3, 0]], [0.05, 0.22, 0.34, 0.24, 0.17]), skin);
  add(o, ball(), pale, [0.02, -0.12, 0], [0.42, 0.24, 0.26]);
  add(o, ball(), skin, [0.98, 0.42, 0], [0.3, 0.25, 0.24]);
  add(o, new ConeGeometry(0.15, 0.85, 22), kit.mat("#FFC38F", 0.6), [1.5, 0.36, 0], [1, 1, 0.8], [0, 0, -Math.PI / 2 - 0.08]);
  add(o, new ConeGeometry(0.13, 0.7, 22), kit.mat("#F4849B", 0.7), [0.62, 0.66, 0], [1, 1, 0.55], [0, 0, 1.05]);
  eyes(o, kit, 1.1, 0.5, 0.2, 0.75);
  for (const s of [-1, 1]) {
    const edge = new Shape();
    edge.moveTo(0.36, 0);
    edge.quadraticCurveTo(0.95, 0.85, 0.5, 1.45);
    edge.quadraticCurveTo(0.1, 2.1, -0.75, 2.75);
    edge.quadraticCurveTo(-0.6, 1.95, -0.52, 1.62);
    edge.quadraticCurveTo(-0.95, 1.2, -0.72, 0.78);
    edge.quadraticCurveTo(-0.95, 0.4, -0.55, 0);
    edge.closePath();
    const geo = new ExtrudeGeometry(edge, { depth: 0.03, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 24, steps: 1 });
    geo.rotateX(Math.PI / 2);
    const p = geo.getAttribute("position");
    // Wings rise to the elbow and dip again at the tip.
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i), p.getY(i) + Math.sin(Math.min(1, p.getZ(i) / 2.75) * 2.5) * lift * 1.7, p.getZ(i) * s);
    geo.computeVertexNormals();
    add(o, geo, web, [0, 0.1, 0]);
    const bone = [0, 0.5, 1, 1.45, 2, 2.7].map((z) => new Vector3(0.38 + (z < 1 ? z * 0.36 : 0.36 - (z - 1) * 0.86), 0.13 + Math.sin(Math.min(1, z / 2.75) * 2.5) * lift * 1.7, z * s));
    add(o, new TubeGeometry(new CatmullRomCurve3(bone), 40, 0.065, 12), skin);
    add(o, ball(1, 14), skin, [-0.62, -0.16, s * 0.14], [0.3, 0.07, 0.07], [0, 0, 0.2]);
  }
}

export function rabbit(o: Object3D, kit: Kit, coat = "#F3E4D3", inside: string = C.blush) {
  const fur = kit.mat(coat, 1), pale = kit.mat("#FFFDF7", 1);
  add(o, ball(), fur, [-0.12, 0.46, 0], [0.58, 0.47, 0.42]);
  add(o, ball(0.17, 20), pale, [-0.68, 0.5, 0]);
  add(o, ball(), fur, [0.42, 0.88, 0], [0.38, 0.35, 0.34]);
  add(o, ball(), pale, [0.68, 0.79, 0], [0.16, 0.13, 0.19]);
  add(o, ball(0.045, 12), kit.mat(C.rose, 0.6), [0.84, 0.84, 0]);
  eyes(o, kit, 0.6, 0.95, 0.28, 0.72);
  for (const s of [-1, 1]) {
    add(o, ball(1, 24), fur, [0.24, 1.48, s * 0.16], [0.1, 0.42, 0.14], [s * 0.14, 0, 0.16]);
    add(o, ball(1, 20), kit.mat(inside, 0.9), [0.32, 1.48, s * 0.165], [0.05, 0.31, 0.08], [s * 0.14, 0, 0.16]);
    add(o, ball(1, 20), fur, [-0.2, 0.2, s * 0.32], [0.38, 0.2, 0.15]);
    add(o, ball(1, 16), fur, [0.32, 0.13, s * 0.18], [0.17, 0.13, 0.11]);
  }
}

export function duck(o: Object3D, kit: Kit, coat = "#FFFDF4", beak = "#F2A25C") {
  const feather = kit.mat(coat, 0.95);
  add(o, swept([[-0.75, 0.5, 0], [-0.5, 0.34, 0], [0, 0.24, 0], [0.42, 0.34, 0], [0.6, 0.6, 0]], [0.05, 0.27, 0.42, 0.33, 0.2]), feather);
  add(o, ball(), feather, [0.52, 0.52, 0], [0.24, 0.3, 0.25]);
  add(o, ball(), feather, [0.64, 0.86, 0], [0.29, 0.28, 0.27]);
  add(o, ball(), kit.mat(beak, 0.55), [0.95, 0.8, 0], [0.19, 0.06, 0.14]);
  eyes(o, kit, 0.8, 0.92, 0.19, 0.6);
  for (const s of [-1, 1]) add(o, ball(1, 20), feather, [-0.12, 0.42, s * 0.36], [0.4, 0.2, 0.1], [0, 0, 0.2]);
}

export function hedgehog(o: Object3D, kit: Kit) {
  const pale = kit.mat("#F6DEC2", 1), dark = kit.mat("#8E6B59", 1);
  add(o, ball(), dark, [-0.1, 0.42, 0], [0.56, 0.44, 0.44]);
  const r = [0.12, 0.42, 0.72, 1.02, 1.32, 1.6];
  for (const [k, a] of r.entries()) for (let i = 0; i < 5 + k * 4; i++) {
    const b = (i / (5 + k * 4)) * Math.PI * 2 + k;
    const n = new Vector3(Math.sin(a) * Math.cos(b) - 0.25, Math.cos(a), Math.sin(a) * Math.sin(b)).normalize();
    if (n.x > 0.62 || n.y < -0.05) continue;
    const spine = add(o, new ConeGeometry(0.075, 0.24, 8), kit.mat(i % 2 ? "#7A5949" : "#A98570", 1), [-0.1 + n.x * 0.58, 0.42 + n.y * 0.47, n.z * 0.46]);
    spine.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), n);
  }
  add(o, ball(), pale, [0.4, 0.36, 0], [0.3, 0.27, 0.28]);
  add(o, ball(), pale, [0.64, 0.31, 0], [0.18, 0.12, 0.13]);
  add(o, ball(0.06, 14), kit.mat(C.ink, 0.3), [0.82, 0.35, 0]);
  eyes(o, kit, 0.57, 0.46, 0.19, 0.55);
  for (const s of [-1, 1]) for (const x of [-0.34, 0.22]) add(o, ball(1, 14), pale, [x, 0.07, s * 0.2], [0.12, 0.09, 0.09]);
}

/** A round visitor with one antenna. Faces along x. */
export function alien(o: Object3D, kit: Kit, coat = "#7FD9CB", tip = "#FFD27A") {
  const skin = kit.mat(coat, 0.7);
  add(o, turned([[0, 0.06], [0.42, 0.08], [0.54, 0.38], [0.5, 0.8], [0.32, 1.12], [0, 1.22]]), skin);
  add(o, ball(), kit.mat("#E4F9F4", 0.8), [0.2, 0.44, 0], [0.36, 0.33, 0.36]);
  add(o, new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 1.18, 0), new Vector3(-0.05, 1.42, 0), new Vector3(0.1, 1.62, 0)]), 14, 0.035, 10), skin);
  add(o, ball(0.11, 18), new MeshStandardMaterial({ color: tip, emissive: tip, emissiveIntensity: 0.35 }), [0.1, 1.66, 0]);
  eyes(o, kit, 0.43, 0.86, 0.19, 0.95, false);
  for (const s of [-1, 1]) add(o, ball(1, 14), kit.mat(C.rose, 0.8), [0.43, 0.66, s * 0.27], [0.05, 0.06, 0.08]);
  for (const s of [-1, 1]) {
    add(o, ball(1, 16), skin, [0.08, 0.06, s * 0.22], [0.2, 0.09, 0.15]);
    add(o, ball(1, 16), skin, [0.08, 0.56, s * 0.55], [0.1, 0.2, 0.09], [s * -0.7, 0, 0]);
  }
}

export function buggy(o: Object3D, kit: Kit) {
  const body = kit.mat(C.cream, 0.5), trim = kit.mat(C.plum500, 0.6), tyre = kit.mat("#4A3B78", 0.9);
  add(o, ball(1, 36), body, [0, 0.62, 0], [1.02, 0.34, 0.56]);
  add(o, ball(1, 36), new MeshPhysicalMaterial({ color: "#BDEFF0", roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.55 }), [0.14, 0.86, 0], [0.5, 0.48, 0.44]);
  add(o, new TorusGeometry(0.47, 0.06, 14, 40), trim, [0.14, 0.86, 0], [1, 0.92, 1], [Math.PI / 2, 0, 0]);
  const driver = new Group();
  driver.position.set(0.12, 0.42, 0);
  driver.scale.setScalar(0.5);
  o.add(driver);
  alien(driver, kit);
  for (const s of [-1, 1]) for (const x of [-0.62, 0.62]) {
    add(o, new TorusGeometry(0.24, 0.13, 16, 32), tyre, [x, 0.36, s * 0.56]);
    add(o, new CylinderGeometry(0.15, 0.15, 0.16, 24), trim, [x, 0.36, s * 0.58], [1, 1, 1], [Math.PI / 2, 0, 0]);
  }
  add(o, new CylinderGeometry(0.025, 0.025, 0.7, 8), trim, [-0.72, 1.15, 0]);
  add(o, new SphereGeometry(0.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), body, [-0.72, 1.52, 0], [1, 0.6, 1], [0, 0, Math.PI - 0.7]);
  for (const s of [-1, 1]) add(o, ball(0.1, 16), kit.mat("#FFE8A8", 0.3), [0.96, 0.62, s * 0.26]);
}
