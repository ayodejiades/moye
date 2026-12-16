/** Moyin beside a glass honey jar. Drops fall in, the honey rises, and a full jar means bedtime. */
import { Color, CylinderGeometry, Group, MathUtils, Mesh, MeshPhysicalMaterial, SphereGeometry, TorusGeometry } from "three";
import { createBase, Spring, type SceneHandle } from "./base";
import { buildDrop, honeyMaterial } from "./honey";
import { add, C, HILL_R, turned } from "./kit";
import { createRig, type Mood } from "./rig";

export interface JarScene extends SceneHandle {
  /** 0 is empty, 1 is full. Full puts Moyin to sleep. */
  setLevel(level: number): void;
  /** Overrides what the level chose, until the level is set again. */
  setMood(mood: Mood): void;
}

const JAR_X = 1.35;

export function createJarScene(canvas: HTMLCanvasElement, onLost: () => void): JarScene {
  const base = createBase(canvas, onLost, 5);
  const { scene, kit } = base;
  const rig = createRig(base);
  rig.root.position.x = -1.15;

  const groundMat = kit.mat("#F6C98F", 1).clone();
  const ground = add(scene, new SphereGeometry(HILL_R, 96, 64), groundMat, [0, -HILL_R, 0]);
  ground.castShadow = false;

  const jar = new Group();
  jar.position.set(JAR_X, 0, 0.75);
  scene.add(jar);
  const amber = honeyMaterial();
  // The honey is a short cylinder with rounded edges, scaled to its level.
  const honey = add(jar, turned([[0, 0], [0.7, 0], [0.88, 0.1], [0.9, 0.4], [0.9, 1.2], [0.9, 1.72], [0.88, 1.8], [0, 1.8]], 56), amber, [0, 0.08, 0]);
  const top = add(jar, new CylinderGeometry(0.88, 0.88, 0.03, 48), new MeshPhysicalMaterial({ color: "#FFC65A", roughness: 0.1, clearcoat: 1 }));
  const glass = new MeshPhysicalMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.24, roughness: 0.04, clearcoat: 1, depthWrite: false });
  const shell = add(jar, turned([[0, 0], [0.8, 0], [0.98, 0.12], [1, 0.5], [1, 1.5], [0.97, 1.85], [0.8, 2.08], [0.76, 2.26]], 64), glass);
  shell.castShadow = false;
  shell.renderOrder = 2;
  const lip = add(jar, new TorusGeometry(0.77, 0.07, 16, 56), new MeshPhysicalMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.6, roughness: 0.05, clearcoat: 1 }), [0, 2.28, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  lip.renderOrder = 3;
  // A window of light down one side sells it as glass.
  const shine = add(jar, new SphereGeometry(1, 20, 14), new MeshPhysicalMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.75, roughness: 0.3 }), [-0.62, 1.2, 0.76], [0.06, 0.48, 0.03], [0, -0.7, 0]);
  shine.castShadow = false;
  shine.renderOrder = 4;
  // A cloth lid, waiting on the ground until bedtime.
  const lid = new Group();
  scene.add(lid);
  add(lid, new CylinderGeometry(0.86, 0.93, 0.26, 48), kit.mat(C.plum500, 0.8));
  add(lid, new TorusGeometry(0.86, 0.07, 14, 48), kit.mat(C.lilac, 0.8), [0, 0.1, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  add(lid, new SphereGeometry(0.15, 24, 18), kit.mat(C.lilac, 0.6), [0, 0.24, 0]);

  const level = new Spring(0.04, 0.04, 42, 8);
  const night = new Spring(0, 0, 14, 7.5);
  const closing = new Spring(0, 0, 30, 9);
  const slosh = new Spring(0, 0, 60, 4);
  base.springs.push(level, night, closing, slosh);

  type Fall = { mesh: Group; vy: number };
  const falling: Fall[] = [];
  const day = { fill: base.fill.intensity, sun: base.sun.intensity, env: scene.environmentIntensity };
  const sunDay = base.sun.color.clone();
  const dayGround = groundMat.color.clone();
  const nightGround = new Color("#5A4699");
  const sunNight = new Color("#9FA8FF");

  base.step = (dt) => {
    rig.step();
    for (let i = falling.length - 1; i >= 0; i--) {
      const d = falling[i];
      d.vy -= 11 * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.scale.set(0.92, 1.15, 0.92);
      if (d.mesh.position.y < 0.2 + 1.8 * level.x) {
        scene.remove(d.mesh);
        d.mesh.traverse((o) => o instanceof Mesh && o.geometry.dispose());
        falling.splice(i, 1);
        slosh.v = 2.4;
        level.v += 0.25;
      }
    }
  };
  base.settle = () => {
    rig.settle();
    falling.splice(0).forEach((d) => scene.remove(d.mesh));
  };
  base.pose = () => {
    rig.pose();
    const l = MathUtils.clamp(level.x, 0.02, 1);
    honey.scale.set(1, l, 1);
    top.position.y = 0.08 + 1.8 * l;
    top.rotation.set(slosh.x * 0.12, 0, slosh.x * 0.16);
    const n = MathUtils.clamp(night.x, 0, 1);
    base.fill.intensity = MathUtils.lerp(day.fill, 0.35, n);
    base.sun.intensity = MathUtils.lerp(day.sun, 0.7, n);
    scene.environmentIntensity = MathUtils.lerp(day.env, 0.2, n);
    base.sun.color.lerpColors(sunDay, sunNight, n);
    groundMat.color.lerpColors(dayGround, nightGround, n);
    amber.emissiveIntensity = MathUtils.lerp(0.45, 0.85, n); // The full jar becomes the night light.
    const c = MathUtils.clamp(closing.x, 0, 1.05);
    lid.position.set(MathUtils.lerp(2.75, JAR_X, c), MathUtils.lerp(0.62, 2.44, c) + Math.sin(Math.min(1, c) * Math.PI) * 0.9, MathUtils.lerp(0.1, 0.75, c));
    lid.rotation.set(0, 0, MathUtils.lerp(-1.15, 0, c));
  };

  return {
    setCalm: base.setCalm,
    setActive: base.setActive,
    dispose: base.dispose,
    resize(w, h) {
      base.size(w, h);
      const view = Math.max(5.4, 6.7 / (w / h));
      base.frame(w, h, view, 0.2, view / 2 - (112 / h) * view, 1.1);
      base.wake();
      base.draw();
    },
    setMood(mood) {
      rig.setMood(mood);
      base.wake();
    },
    setLevel(next) {
      const rising = next > level.target;
      level.target = Math.max(0.04, next);
      const full = next >= 1;
      closing.target = full ? 1 : 0;
      night.target = full ? 1 : 0;
      rig.setMood(full ? "asleep" : "awake");
      if (rising && !base.calm) {
        const mesh = buildDrop(amber);
        mesh.position.set(JAR_X, 5.4, 0.75);
        scene.add(mesh);
        falling.push({ mesh, vy: -1 });
      }
      if (!full) {
        rig.look(0.75, next > 0 ? -0.2 : 0.2);
        if (rising) rig.smile(0.9);
      }
      base.wake();
    },
  };
}
