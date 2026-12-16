/** Shared palette, materials and small shape helpers for Moyin's 3D stage. */
import {
  BufferGeometry, Color, ExtrudeGeometry, Group, IcosahedronGeometry, InstancedMesh, LatheGeometry, Material, Matrix4, Mesh,
  MeshPhysicalMaterial, MeshStandardMaterial, Object3D, Shape, SphereGeometry, SplineCurve, Vector2, Vector3,
} from "three";

export const C = {
  ink: "#2A1B4D",
  fur: "#3A2A66",
  plum700: "#5B3A9E",
  plum500: "#7C5CC4",
  lilac: "#B9A3E3",
  mist: "#EFE9FA",
  honey: "#F5A524",
  teal: "#2BB7A3",
  tealDeep: "#12786B",
  rose: "#E88AA6",
  blush: "#F3B9CA",
  cream: "#FFF8EA",
  bark: "#8A5A3B",
} as const;

export type V3 = [number, number, number];
export type Uniform = { value: number };
/** Values every shader shares, so one write per frame moves all the fur and grass. */
export interface Shared { time: Uniform; swayX: Uniform; swayY: Uniform }

export class Kit {
  private cache = new Map<string, MeshStandardMaterial>();
  mat(color: string, roughness = 0.7) {
    const key = `${color}|${roughness}`;
    let m = this.cache.get(key);
    if (!m) this.cache.set(key, (m = new MeshStandardMaterial({ color, roughness })));
    return m;
  }
}

export function add(parent: Object3D, geo: BufferGeometry, material: Material, pos: V3 = [0, 0, 0], scale: V3 = [1, 1, 1], rot: V3 = [0, 0, 0]) {
  const m = new Mesh(geo, material);
  m.position.set(...pos);
  m.scale.set(...scale);
  m.rotation.set(...rot);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export const ball = (r = 1, seg = 32) => new SphereGeometry(r, seg, Math.round(seg * 0.75));

/** Seeded random, so every visitor sees the same world. */
export function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A soft lumpy blob: clouds, tree tops, bushes. */
export function blob(r: number, lumps = 0.12, detail = 5) {
  const g = new IcosahedronGeometry(r, detail);
  const p = g.getAttribute("position");
  const v = new Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    const k = 1 + lumps * (Math.sin(n.x * 5.1 + 1) * Math.sin(n.y * 4.3) + Math.sin(n.z * 5.7 + 2) * 0.6);
    p.setXYZ(i, v.x * k, v.y * k, v.z * k);
  }
  // Normals follow the direction from the centre: smooth shading on an unindexed shape.
  const n = g.getAttribute("normal");
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

export function star(r: number, depth: number) {
  const s = new Shape();
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const d = i % 2 ? r * 0.6 : r;
    return [Math.cos(a) * d, Math.sin(a) * d] as const;
  });
  // Curving through each corner keeps the star soft, with no sharp points.
  const mid = (a: readonly [number, number], b: readonly [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
  const first = mid(pts[9], pts[0]);
  s.moveTo(first[0], first[1]);
  pts.forEach((p, i) => {
    const m = mid(p, pts[(i + 1) % 10]);
    s.quadraticCurveTo(p[0], p[1], m[0], m[1]);
  });
  const b = r * 0.2;
  const g = new ExtrudeGeometry(s, { depth, curveSegments: 8, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 8 });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** A smooth turned shape from a few [radius, height] points. List them bottom to top, or it renders inside out. */
export const turned = (pts: number[][], seg = 44) =>
  new LatheGeometry(new SplineCurve(pts.map(([x, y]) => new Vector2(x, y))).getPoints(40).map((v) => v.setX(Math.max(0, v.x))), seg);

export const HILL_R = 45;
export const hillY = (x: number, z: number) => Math.sqrt(HILL_R * HILL_R - x * x - z * z) - HILL_R;

/**
 * Plush velvet, as a stack of thin shells. Each shell is the same shape pushed out a
 * little further with more of it cut away, so what is left reads as strands.
 * `paint` is GLSL: given a point on the shape it returns the fur colour there, which is how
 * the stripe and the mask get soft furry edges.
 */
export interface FurStyle { length: number; paint: string; trim?: string }
/** Short, like velvet. Long strands are the same shape as the grass, and Moyin vanished into it. */
const PILE = 0.36;
const PAINT = ["fur", "cream", "honey", "rose"] as const;

export function fur(parent: Object3D, geo: BufferGeometry, style: FurStyle, shells: number, shared: Shared, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]) {
  // Velvet: a soft light that gathers at the edges, as it does on a plush toy.
  const material = new MeshPhysicalMaterial({ roughness: 1, sheen: 0.7, sheenRoughness: 0.55, sheenColor: "#A58BE0" });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uSwayX: shared.swayX, uSwayY: shared.swayY, uTime: shared.time });
    PAINT.forEach((c) => (s.uniforms[`u_${c}`] = { value: new Color(C[c]) }));
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        uniform float uSwayX, uSwayY, uTime; varying float vH; varying vec3 vP;
        float trim(vec3 p){ ${style.trim ?? "return 1.;"}
        }`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vH = float(gl_InstanceID) / ${(shells - 1).toFixed(1)}; vP = position;
        float len = ${(style.length * PILE).toFixed(4)} * trim(position);
        transformed += normal * len * vH;
        vec3 lean = vec3(uSwayX + sin(uTime * 1.2 + position.y * 2.) * .05, uSwayY - .55, .0);
        transformed += lean * len * vH * vH;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform vec3 ${PAINT.map((c) => `u_${c}`).join(",")}; varying float vH; varying vec3 vP;
        float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        vec3 paint(vec3 p, float r){ ${style.paint}
        }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        // Turned and warped, so the cells never line up into visible rows.
        vec3 q = mat3(.36,.48,-.8, -.8,.6,0., .48,.64,.6) * vP * 40. + sin(vP.yzx * 9.) * .8;
        vec3 cell = floor(q); float r = hash(cell);
        vec3 f = fract(q) - .5 - (vec3(r, hash(cell + 7.), hash(cell + 13.)) - .5) * .45 * vH;
        if (vH > 0. && length(f) > (1. - vH / (.45 + .55 * r)) * .95) discard;
        diffuseColor.rgb = paint(vP + (r - .5) * .022, r) * mix(.8, 1.06, vH) * (1. + (r - .5) * .1 * vH);`);
  };
  material.customProgramCacheKey = () => `fur${shells}${style.length}${style.paint}${style.trim}`;
  const mesh = new InstancedMesh(geo, material, shells);
  const id = new Matrix4();
  for (let i = 0; i < shells; i++) mesh.setMatrixAt(i, id);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  // Shells are skipped by taps and shadows. An unseen copy of the plain shape handles both.
  mesh.raycast = () => {};
  const solid = new Mesh(geo, new MeshStandardMaterial({ colorWrite: false, depthWrite: false }));
  solid.castShadow = true;
  const g = new Group();
  g.add(mesh, solid);
  g.position.set(...pos);
  g.rotation.set(...rot);
  parent.add(g);
  return { group: g, solid };
}

/** Free everything under a node. */
export function dispose(o: Object3D) {
  o.traverse((m) => {
    if (!(m instanceof Mesh)) return;
    m.geometry.dispose();
    (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose());
    if (m instanceof InstancedMesh) m.dispose();
  });
}
