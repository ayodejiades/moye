/** Three floating islands. Moyin hops to the one that matches what the child knows. */
import { CylinderGeometry, Group, MathUtils, Mesh, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from "three";
import { createBase, Spring, type SceneHandle } from "./base";
import { add, ball, blob, C, random, star, turned } from "./kit";
import { createRig } from "./rig";

export type Ledge = 0 | 1 | 2;
export interface ClimbScene extends SceneHandle {
  goTo(ledge: Ledge, right: boolean): void;
}

const SPOTS = [[-3.2, -1.35, 0.5], [0, -0.15, 0], [3.15, 1.05, -0.5]] as const;
const SIZE = 0.78;

/** A cushion of grass whose lower edge drips over the rock, as icing does on a cake. */
function turf(seed: number) {
  const geo = turned([[0.6, -0.4], [1.28, -0.44], [1.42, -0.38], [1.47, -0.24], [1.42, -0.1], [1.2, 0], [0.7, 0.01], [0, 0]], 120);
  const p = geo.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y > -0.1) continue;
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const wave = 0.5 + 0.3 * Math.sin(a * 9 + seed) + 0.2 * Math.sin(a * 14 + seed * 3);
    p.setY(i, -0.1 + (y + 0.1) * (0.55 + wave * 1.25));
  }
  geo.computeVertexNormals();
  return geo;
}

export function createClimbScene(canvas: HTMLCanvasElement, onLost: () => void): ClimbScene {
  const base = createBase(canvas, onLost, 7);
  const { scene, kit } = base;
  base.fill.intensity = 0.75;
  const rig = createRig(base, base.small ? 7 : 9);
  rig.root.scale.setScalar(SIZE);
  const seat = new Group(); // Holds the scale, so the rig can squash inside it.
  scene.add(seat);
  seat.add(rig.root);
  seat.scale.setScalar(SIZE);

  const r = random(11);
  const islands = SPOTS.map(([x, y, z], i) => {
    const g = new Group();
    g.position.set(x, y, z);
    scene.add(g);
    const grass = ["#7CC79A", "#63BDA3", "#54AFA6"][i];
    add(g, turf(i), kit.mat(grass, 1));
    add(g, turned([[0, -1.8], [0.42, -1.6], [0.8, -1.2], [1.18, -0.75], [1.28, -0.34], [0, -0.3]], 40), kit.mat("#9C6B4E", 1));
    for (let n = 0; n < 4; n++) {
      const a = r() * Math.PI * 2;
      add(g, blob(0.2 + r() * 0.16, 0.15), kit.mat("#B98566", 1), [Math.cos(a) * 1.05, -0.6 - r() * 0.45, Math.sin(a) * 1.05]);
    }
    // Tufts round the back and sides, clear of where Moyin lands.
    for (let n = 0; n < 16; n++) {
      const a = Math.PI * (1.02 + r() * 0.96) + (n % 4 === 0 ? (n % 8 ? 0.35 : -0.35) : 0);
      const d = 1.08 + r() * 0.24;
      for (const k of [-1, 0, 1])
        add(g, ball(1, 10), kit.mat(grass, 1), [Math.cos(a) * d + k * 0.05, 0.1, Math.sin(a) * d], [0.035, 0.16 + r() * 0.1, 0.035], [0, 0, -k * 0.45]);
    }
    return g;
  });
  // Each island is a little richer than the last.
  const sprout = (g: Group, x: number, z: number, s: number) => {
    for (const k of [-1, 0, 1]) add(g, ball(1, 14), kit.mat("#A9DDA8", 0.9), [x + k * 0.07 * s, 0.15 * s, z], [0.05 * s, 0.22 * s, 0.05 * s], [0, 0, -k * 0.5]);
  };
  sprout(islands[0], -0.95, 0.35, 1.2);
  sprout(islands[0], 0.95, -0.3, 0.9);
  for (const [x, z, s] of [[-0.95, -0.35, 1], [0.95, -0.45, 0.75]]) {
    add(islands[1], turned([[0, 0], [0.12, 0.01], [0.09, 0.18], [0.08, 0.34]], 20), kit.mat(C.cream, 0.8), [x, 0, z], [s, s, s]);
    add(islands[1], new SphereGeometry(0.28, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), kit.mat(C.rose, 0.55), [x, 0.3 * s, z], [s, s * 0.85, s]);
  }
  const flag = new Group();
  flag.position.set(-0.98, 0, -0.4); // Flies away from Moyin, so it is never hidden.
  flag.rotation.y = Math.PI;
  islands[2].add(flag);
  add(flag, new CylinderGeometry(0.04, 0.05, 2.1, 14), kit.mat(C.cream, 0.5), [0, 1.05, 0]);
  add(flag, ball(0.09, 18), kit.mat(C.cream, 0.5), [0, 2.12, 0]);
  const cloth = new PlaneGeometry(0.95, 0.62, 18, 6);
  cloth.translate(0.475, 0, 0);
  const rest = cloth.getAttribute("position").clone();
  const clothMesh = add(flag, cloth, new MeshStandardMaterial({ color: C.rose, roughness: 0.8, side: 2 }), [0.03, 1.74, 0]);
  add(clothMesh, star(0.15, 0.02), kit.mat(C.cream), [0.42, 0, -0.05], [1, 1, 1], [0, Math.PI, 0]);

  const twinkles = Array.from({ length: 26 }, (_, i) => {
    const m = add(scene, star(0.05 + r() * 0.07, 0.01), new MeshStandardMaterial({ color: "#FFF2D6", emissive: "#FFE3A8", emissiveIntensity: 0.8 }), [(r() - 0.5) * 17, (r() - 0.35) * 9, -5 - r() * 4]);
    m.castShadow = m.receiveShadow = false;
    m.rotation.z = i;
    return m;
  });

  let at: Ledge = 0;
  let from: Ledge = 0;
  let trip = 1; // 0 leaving, 1 arrived
  const dips = islands.map(() => new Spring(0, 0, 50, 6));
  base.springs.push(...dips);

  base.step = (dt) => {
    rig.step();
    if (trip < 1) {
      trip = Math.min(1, trip + dt / 0.75);
      if (trip === 1) {
        dips[at].v = -1.5;
        rig.squash.v = 2.6;
      }
    }
  };
  base.settle = () => {
    rig.settle();
    trip = 1;
  };
  const islandY = (i: number) => SPOTS[i][1] + dips[i].x + (base.calm ? 0 : Math.sin(base.clock * 0.8 + i * 2) * 0.05);
  base.pose = () => {
    const t = base.clock;
    islands.forEach((g, i) => {
      g.position.y = islandY(i);
      g.rotation.y = base.calm ? 0 : Math.sin(t * 0.3 + i) * 0.05;
    });
    const e = trip * trip * (3 - 2 * trip);
    const arc = Math.sin(trip * Math.PI) * 1.5;
    seat.position.set(
      MathUtils.lerp(SPOTS[from][0], SPOTS[at][0], e),
      MathUtils.lerp(islandY(from), islandY(at), e) + arc,
      MathUtils.lerp(SPOTS[from][2], SPOTS[at][2], e) + 0.3,
    );
    rig.pose();
    if (!base.calm) {
      const p = cloth.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const x = rest.getX(i);
        p.setXYZ(i, x, rest.getY(i) * (1 - x * 0.25) + Math.sin(t * 2.2 - x * 5) * 0.035 * x, Math.sin(t * 2.6 - x * 6) * 0.11 * x);
      }
      p.needsUpdate = true;
      cloth.computeVertexNormals();
      twinkles.forEach((m, i) => m.scale.setScalar(0.75 + 0.25 * Math.sin(t * 0.9 + i * 1.9)));
    }
  };

  return {
    setCalm: base.setCalm,
    setActive: base.setActive,
    dispose() {
      base.dispose();
      (clothMesh as Mesh).geometry.dispose();
    },
    resize(w, h) {
      base.size(w, h);
      const view = Math.max(7.4, 9.8 / (w / h));
      base.frame(w, h, view, 0, 0.35, 1.6);
      base.wake();
      base.draw();
    },
    goTo(next, right) {
      if (next !== at) {
        from = at;
        at = next;
        trip = 0;
        rig.squash.v = 1.5;
      } else if (right) rig.hop(7);
      if (right) rig.smile(1.6);
      else rig.react("ear");
      rig.look(next === 2 ? -0.2 : 0.35, next === 2 ? 0.1 : -0.25);
      base.wake();
    },
  };
}
