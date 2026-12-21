/** Moyo the honey badger cub, in fur. Faces +z, feet at y = 0, about 3.7 units tall. */
import { CatmullRomCurve3, Group, MeshBasicMaterial, MeshPhysicalMaterial, Object3D, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { add, ball, C, fur, random, star, type Kit, type Shared, type V3 } from "./kit";

export type Hat = "none" | "flowers" | "beanie" | "wizard" | "crown";
export type Zone = "nose" | "ear" | "tummy" | "head" | "foot";

/** Low enough that the chin rests on the chest. */
export const HEAD_Y = 2.0;
/** Resting size of the nose. The rig multiplies this when someone boops it. */
export const NOSE: V3 = [0.17, 0.125, 0.11];
const HEAD: V3 = [1.5, 1.28, 1.26];
const faceZ = (x: number, y: number) => HEAD[2] * Math.sqrt(Math.max(0, 1 - (x / HEAD[0]) ** 2 - (y / HEAD[1]) ** 2));

const HEAD_PAINT = `
  float ax = abs(p.x);
  vec3 c = u_fur;
  // The cream stops above the chin. Dark fur has to run unbroken from cheek to shoulder,
  // or the face reads as a disc floating over the body.
  float mask = length(vec2(p.x / 1.12, (p.y + .17) / .64));
  if (p.z > 0. && mask < 1.) c = u_cream;
  float w = mix(.3, .56, smoothstep(-.1, 1.1, p.y));
  if ((p.y > -.15 || p.z < 0.) && ax < w) c = u_cream;
  // The honey stripe narrows to a soft point between the eyes.
  float tip = p.z < 0. ? 1. : pow(clamp((p.y - .27) / .5, 0., 1.), .36);
  if (ax < w * .48 * tip) c = u_honey;
  float blush = length(vec2(ax - .8, p.y + .4));
  if (p.z > 0. && mask < 1.) c = mix(c, vec3(1., .33, .42), .72 * (1. - smoothstep(.08, .27, blush)));
  return c * mix(.82, 1., smoothstep(-1.2, -.8, p.y));`;
// Short fur where the eyes, nose and mouth sit, or it grows over them.
const HEAD_TRIM = `return p.z > .2 ? mix(.3, 1., smoothstep(.45, 1.15, length(vec2(p.x, (p.y + .2) * .9)))) : 1.;`;

const BODY_PAINT = `
  vec3 c = u_fur;
  // The belly stops well below the chin, so dark fur joins the head to the shoulders.
  if (p.z > 0. && length(vec2(p.x / .6, (p.y + .42) / .52)) < 1.) c = u_cream;
  if (p.z < -.1 && abs(p.x) < .55) c = u_cream;
  if (p.z < -.1 && abs(p.x) < .24) c = u_honey;
  return c * mix(1., .7, smoothstep(-.1, .4, p.y)); // The shade a chin casts on a chest.`;

export function buildMoyo(kit: Kit, shared: Shared, shells: number) {
  const root = new Group();
  const body = new Group();
  const head = new Group();
  head.position.y = HEAD_Y;
  root.add(body, head);

  const zones: Object3D[] = [];
  const zone = (o: Object3D, z: Zone) => {
    o.userData.zone = z;
    zones.push(o);
  };
  const furry = (parent: Object3D, size: V3, z: Zone | null, pos: V3, rot: V3 = [0, 0, 0], paint = "return u_fur;", length = 0.15, trim?: string, seg = 40) => {
    const geo = new SphereGeometry(1, seg, Math.round(seg * 0.75));
    geo.scale(...size);
    const f = fur(parent, geo, { length, paint, trim }, shells, shared, pos, rot);
    if (z) zone(f.solid, z);
    return f.group;
  };

  furry(body, [1.12, 0.98, 0.9], "tummy", [0, 0.92, 0], [0, 0, 0], BODY_PAINT, 0.15, undefined, 56);
  // Shoulders: they sit under the cheeks and carry the head.
  furry(body, [1.2, 0.56, 0.92], "tummy", [0, 1.3, 0.04], [0, 0, 0], "return p.z > .0 && length(vec2(p.x / .6, (p.y + .8) / .52)) < 1. ? u_cream * .8 : u_fur * .85;", 0.18);
  furry(body, [0.2, 0.2, 0.5], null, [0, 0.55, -1.0], [0.6, 0, 0], "return p.z < -.2 ? u_cream : u_fur;", 0.2);
  for (const s of [-1, 1]) {
    const foot = new Group();
    foot.position.set(s * 0.52, 0.24, 0.55);
    foot.rotation.set(-0.35, s * 0.3, 0);
    body.add(foot);
    furry(foot, [0.34, 0.27, 0.4], "foot", [0, 0, 0], [0, 0, 0], undefined, 0.1);
    const pad = kit.mat(C.rose, 0.6);
    add(foot, ball(1, 20), pad, [0, -0.04, 0.42], [0.15, 0.12, 0.07]);
    for (const x of [-0.14, 0, 0.14]) add(foot, ball(1, 14), pad, [x, 0.14 - Math.abs(x) * 0.35, 0.43], [0.055, 0.06, 0.05]);
  }
  const arms = [-1, 1].map((s) => {
    const arm = new Group();
    arm.name = s < 0 ? "leftArm" : "rightArm";
    // Pivot at the shoulder. Keep the resting paw in the same place as the stills.
    arm.position.set(s * 1.06, 1.22, 0.48);
    body.add(arm);
    furry(arm, [0.25, 0.46, 0.26], null, [-s * 0.18, -0.24, 0.26], [-0.75, 0, -s * 0.62], undefined, 0.11);
    return arm;
  });

  furry(head, HEAD, "head", [0, 0, 0], [0, 0, 0], HEAD_PAINT, 0.17, HEAD_TRIM, 80);
  const ears = [-1, 1].map((s) => {
    const ear = new Group();
    ear.position.set(s * 1.08, 0.74, -0.1);
    ear.rotation.z = s * -0.5;
    head.add(ear);
    furry(ear, [0.4, 0.42, 0.2], "ear", [0, 0.2, 0], [0, 0, 0], "return p.z > .06 && length(vec2(p.x / .27, (p.y + .03) / .29)) < 1. ? u_rose : u_fur;", 0.12, "return p.z > .1 ? .5 : 1.;");
    return ear;
  });

  // Muzzle: a real bump, so the face still reads from the side.
  furry(head, [0.43, 0.3, 0.3], "head", [0, -0.45, faceZ(0, -0.45) - 0.06], [0, 0, 0], "return u_cream;", 0.05);
  const nose = add(head, ball(), new MeshPhysicalMaterial({ color: C.ink, roughness: 0.25, clearcoat: 1 }), [0, -0.31, faceZ(0, -0.31) + 0.2], NOSE);
  zone(nose, "nose");
  const line = kit.mat(C.ink, 0.6);
  // Two small curves meeting under the nose. A smile is the same mouth, wider.
  const mouth = new Group();
  mouth.position.set(0, -0.5, faceZ(0, -0.55) + 0.29);
  head.add(mouth);
  for (const s of [-1, 1]) add(mouth, new TorusGeometry(0.085, 0.021, 10, 18, Math.PI), line, [s * 0.085, 0, 0], [1, 1, 1], [0.25, s * 0.2, Math.PI]);

  const openEyes = new Group();
  const happyEyes = new Group();
  const sleepEyes = new Group();
  head.add(openEyes, happyEyes, sleepEyes);
  openEyes.position.y = -0.08;
  const shine = new MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false });
  const glass = new MeshPhysicalMaterial({ color: "#1E1238", roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 });
  for (const s of [-1, 1]) {
    const z = faceZ(0.54, -0.08);
    const eye = new Group();
    eye.position.set(s * 0.54, 0, z + 0.035);
    eye.rotation.y = s * 0.32;
    openEyes.add(eye);
    add(eye, ball(), glass, [0, 0, 0], [0.225, 0.262, 0.12]);
    add(eye, ball(1, 20), kit.mat(C.plum500, 0.4), [0, -0.085, 0.07], [0.13, 0.11, 0.052]);
    add(eye, ball(1, 14), shine, [0.065, 0.1, 0.1], [0.075, 0.08, 0.03]);
    add(eye, ball(1, 12), shine, [-0.075, -0.08, 0.115], [0.034, 0.034, 0.015]);
    add(happyEyes, new TorusGeometry(0.18, 0.045, 12, 24, Math.PI), line, [s * 0.54, -0.14, z + 0.07], [1, 1, 1], [0, s * 0.32, 0]);
    add(sleepEyes, new TorusGeometry(0.17, 0.034, 12, 24, Math.PI), line, [s * 0.54, -0.06, z + 0.07], [1, 0.62, 1], [0, s * 0.32, Math.PI]);
  }

  // At rest: eyes open. A scene with no rig (the fitting room) shows exactly this face.
  happyEyes.visible = false;
  sleepEyes.visible = false;

  const hatSlot = new Group();
  hatSlot.position.set(0, HEAD[1] * 0.93, 0);
  head.add(hatSlot);
  return { root, body, head, ears, arms, nose, mouth, openEyes, happyEyes, sleepEyes, hatSlot, zones };
}

export function buildHat(kit: Kit, hat: Hat) {
  const g = new Group();
  if (hat === "flowers") {
    // A ring of leaves and daisies that rests around the ears.
    add(g, new TorusGeometry(0.93, 0.05, 12, 64), kit.mat(C.tealDeep, 0.9), [0, -0.2, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      add(g, ball(1, 14), kit.mat(i % 2 ? "#6FC29B" : "#4FA98C", 0.9), [Math.cos(a) * 0.96, -0.17 + (i % 3) * 0.05, Math.sin(a) * 0.96], [0.17, 0.045, 0.085], [0.5, -a + (i % 2 ? 0.8 : -0.8), 0.4]);
    }
    const petals = ["#FFFFFF", C.rose, C.lilac, "#FFFFFF", "#FBD3C4"];
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2 + Math.PI / 2;
      const size = [1.45, 1, 1.2][i % 3];
      const f = new Group();
      f.position.set(Math.cos(a) * 1.0, -0.08 + (i % 2) * 0.07, Math.sin(a) * 1.0);
      f.rotation.set(0, Math.PI / 2 - a, 0);
      f.scale.setScalar(size);
      g.add(f);
      for (let p = 0; p < 6; p++) {
        const b = (p / 6) * Math.PI * 2;
        add(f, ball(1, 16), kit.mat(petals[i % 5], 0.85), [Math.cos(b) * 0.12, Math.sin(b) * 0.12, 0.05], [0.095, 0.062, 0.035], [0, 0, b]);
      }
      add(f, ball(1, 16), kit.mat("#FFD27A", 0.8), [0, 0, 0.08], [0.07, 0.07, 0.045]);
    }
  } else if (hat === "beanie") {
    // Knitted: the ribs are cut into the shape, so the light finds them.
    const ribbed = (geo: SphereGeometry | TorusGeometry, ribs: number, depth: number, flat: boolean) => {
      const p = geo.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const a = flat ? Math.atan2(p.getY(i), p.getX(i)) : Math.atan2(p.getZ(i), p.getX(i));
        const k = 1 + depth * Math.cos(a * ribs);
        if (flat) p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * (1 + depth * 2 * Math.cos(a * ribs)));
        else p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
      }
      geo.computeVertexNormals();
      return geo;
    };
    add(g, ribbed(new SphereGeometry(1, 180, 40, 0, Math.PI * 2, 0, Math.PI / 2), 30, 0.018, false), kit.mat(C.rose, 1), [0, -0.22, 0], [1, 0.92, 1]);
    add(g, ribbed(new TorusGeometry(0.98, 0.17, 20, 180), 30, 0.022, true), kit.mat("#F7C6D3", 1), [0, -0.2, 0], [1, 1, 1.15], [Math.PI / 2, 0, 0]);
    const pom = random(9);
    for (let i = 0; i < 70; i++) {
      const y = 1 - (i / 69) * 2;
      const a = i * 2.39996;
      const rr = Math.sqrt(1 - y * y);
      add(g, ball(1, 8), kit.mat(C.cream, 1), [Math.cos(a) * rr * 0.23, 0.86 + y * 0.23, Math.sin(a) * rr * 0.23], [0.075 + pom() * 0.03, 0.075, 0.075]);
    }
  } else if (hat === "wizard") {
    // Soft felt: one swept cone that bends and folds over at the tip.
    const felt = kit.mat("#6E4FBF", 1);
    const spine = new CatmullRomCurve3([[0, -0.22, 0], [0, 0.2, 0], [0.05, 0.6, -0.02], [0.24, 0.95, -0.04], [0.6, 1.08, 0], [0.88, 0.9, 0.06]].map(([x, y, z]) => new Vector3(x, y, z)));
    const tube = new TubeGeometry(spine, 60, 1, 40);
    const p = tube.getAttribute("position");
    const at = new Vector3();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      spine.getPointAt(u, at);
      const rad = 0.84 * Math.pow(1 - u, 0.85) * (1 + 0.03 * Math.sin(u * 26)) + 0.035;
      for (let j = 0; j <= 40; j++) {
        const n = i * 41 + j;
        p.setXYZ(n, at.x + (p.getX(n) - at.x) * rad, at.y + (p.getY(n) - at.y) * rad, at.z + (p.getZ(n) - at.z) * rad);
      }
    }
    tube.computeVertexNormals();
    add(g, tube, felt);
    const brim = new TorusGeometry(1, 0.36, 12, 72);
    const bp = brim.getAttribute("position");
    for (let i = 0; i < bp.count; i++) {
      const a = Math.atan2(bp.getY(i), bp.getX(i));
      bp.setZ(i, bp.getZ(i) * 0.14 + 0.07 * Math.sin(a * 3) * Math.hypot(bp.getX(i), bp.getY(i)));
    }
    brim.computeVertexNormals();
    add(g, brim, felt, [0, -0.2, 0], [0.98, 0.98, 1], [Math.PI / 2, 0, 0]);
    add(g, new TorusGeometry(0.79, 0.085, 14, 56), kit.mat("#F2C46B", 0.6), [0, -0.06, 0], [1, 1, 1.2], [Math.PI / 2, 0, 0]);
    add(g, star(0.21, 0.03), kit.mat(C.cream, 0.6), [0.02, 0.32, 0.74], [1, 1, 1], [-0.42, 0.03, 0.12]);
    add(g, star(0.1, 0.02), kit.mat(C.cream, 0.6), [0.42, 0.62, 0.5], [1, 1, 1], [-0.35, 0.45, -0.2]);
    add(g, star(0.1, 0.02), kit.mat(C.cream, 0.6), [-0.36, 0.52, 0.56], [1, 1, 1], [-0.45, -0.5, 0.4]);
    add(g, ball(0.1, 18), kit.mat("#F2C46B", 0.5), [0.93, 0.83, 0.07]);
  } else if (hat === "crown") {
    // Soft gold with rounded points, like something squeezed from honey.
    const gold = new MeshPhysicalMaterial({ color: "#FFB733", roughness: 0.22, clearcoat: 1, emissive: "#D97A00", emissiveIntensity: 0.18 });
    add(g, new TorusGeometry(0.76, 0.12, 18, 64), gold, [0, -0.12, 0], [1, 1, 1.5], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + Math.PI / 2;
      const x = Math.cos(a);
      const z = Math.sin(a);
      add(g, ball(1, 24), gold, [x * 0.78, 0.08, z * 0.78], [0.29, 0.36, 0.11], [0, Math.PI / 2 - a, 0]);
      add(g, ball(0.115, 20), gold, [x * 0.82, 0.46, z * 0.82]);
      add(g, ball(1, 18), kit.mat([C.rose, C.teal, C.plum500][i % 3], 0.15), [x * 0.88, 0.06, z * 0.88], [0.075, 0.095, 0.05], [0, Math.PI / 2 - a, 0]);
    }
  }
  if (hat === "flowers") {
    // The head is narrower front to back, and the ring has to touch it all the way round.
    g.scale.set(1.04, 1, 0.9);
    g.position.y = -0.12;
  }
  g.rotation.set(-0.06, 0, hat === "flowers" ? 0.04 : -0.07);
  return g;
}
