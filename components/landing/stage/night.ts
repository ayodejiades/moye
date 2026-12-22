/**
 * The end of the page: the hero's world after dark. The visitor's pointer is a firefly,
 * a real light that warms whatever it passes: grass, flowers, Moyo's fur.
 */
import { Fog, Group, MathUtils, Mesh, MeshBasicMaterial, PointLight, SphereGeometry, Vector3 } from "three";
import { createBase, Spring, type SceneHandle } from "./base";
import { add, ball, HILL_R, hillY, random } from "./kit";
import { createRig, type Mood } from "./rig";
import { buildWorld, type World } from "./worlds";

export interface NightScene extends SceneHandle {
  /** Pointer position in canvas pixels. */
  pointer(x: number, y: number): void;
  setMood(mood: Mood): void;
  /** Each world is built the first time it is asked for, then kept. */
  setWorld(world: World): void;
}

const SKY = "#1E1440";
const GROUND: Record<World, string> = { meadow: "#4E8F7C", dinosaurs: "#A8707F", space: "#6C58B0" };

export function createNightScene(canvas: HTMLCanvasElement, onLost: () => void): NightScene {
  const base = createBase(canvas, onLost);
  const { scene, kit, shared, small } = base;
  scene.environmentIntensity = 0.1;
  scene.fog = new Fog(SKY, 17, 44);
  base.fill.color.set("#7F86E8");
  base.fill.groundColor.set("#2C2260");
  base.fill.intensity = 0.95;
  base.sun.color.set("#A9B8FF");
  base.sun.intensity = 0.75;
  base.sun.position.set(6, 8, 4);
  base.rim.color.set("#BBC6FF");
  base.rim.intensity = 1.1;

  const built = new Map<World, Group>();
  const ground = kit.mat("#4E8F7C", 1).clone();
  const showWorld = (world: World) => {
    if (!built.has(world)) {
      const g = buildWorld(world, kit, shared, small ? 2600 : 8000, "night");
      built.set(world, g);
      scene.add(g);
    }
    built.forEach((g, name) => (g.visible = name === world));
    ground.color.set(GROUND[world]);
  };
  showWorld("meadow");
  add(scene, new SphereGeometry(HILL_R, 128, 96), ground, [0, -HILL_R, 0]).castShadow = false;
  const rig = createRig(base);
  rig.setMood("asleep");
  rig.setHat("beanie", false);

  const flat = (color: string) => new MeshBasicMaterial({ color, toneMapped: false, fog: false });
  const moon = new Group();
  // Placed in resize, since a phone and a wide screen have their clear sky in different places.
  const MOON_Z = -18;
  scene.add(moon);
  moon.add(new Mesh(ball(1.25, 48), flat("#FFF3D2")));
  for (const [x, y, r] of [[-0.35, 0.3, 0.2], [0.4, -0.1, 0.28], [-0.2, -0.5, 0.14]]) {
    const c = new Mesh(ball(1, 24), flat("#F3E0B4"));
    c.position.set(x, y, 1.12);
    c.scale.set(r, r, 0.1);
    moon.add(c);
  }
  const r = random(5);
  const tiny = ball(0.04, 8);
  const white = flat("#CFC6FF");
  for (let i = 0; i < 90; i++) {
    const s = new Mesh(tiny, white);
    s.position.set((r() - 0.5) * 46, 2.5 + r() * 12, -22);
    s.scale.setScalar(0.4 + r() * r() * 1.5);
    scene.add(s);
  }

  // Fireflies that mind their own business.
  const glow = flat("#FFD76B");
  const flies = Array.from({ length: small ? 10 : 18 }, () => {
    const m = new Mesh(tiny, glow);
    scene.add(m);
    return { m, x: (r() - 0.5) * 15, y: 0.7 + r() * 2.6, z: (r() - 0.6) * 5, p: r() * 6 };
  });
  // The one that follows the visitor.
  const guide = new Group();
  scene.add(guide);
  guide.add(new Mesh(ball(0.085, 20), flat("#FFF0B8")));
  // Many thin shells make a soft glow. One shell made a hard disc.
  const halo = new Group();
  const haze = new MeshBasicMaterial({ color: "#FFC24D", transparent: true, opacity: 0.075, toneMapped: false, depthWrite: false });
  for (let i = 0; i < 8; i++) halo.add(new Mesh(ball(0.11 + i * 0.03, 20), haze));
  guide.add(halo);
  const lamp = new PointLight("#FFB84D", 38, 12, 1.5);
  guide.add(lamp);
  const gx = new Spring(1.9, 1.9, 34, 9);
  const gy = new Spring(2.4, 2.4, 34, 9);
  base.springs.push(gx, gy);

  let led = false; // false: the guide wanders until the visitor moves
  let view = { w: 1, h: 1, height: 8, y: 0 };

  base.step = () => {
    rig.step();
    if (!led) {
      gx.target = Math.sin(base.clock * 0.35) * 2.6;
      gy.target = 2.5 + Math.sin(base.clock * 0.6) * 0.8;
    }
  };
  base.settle = rig.settle;
  base.pose = () => {
    const t = base.clock;
    rig.pose();
    const hover = base.calm ? 0 : Math.sin(t * 2.1) * 0.06;
    // It flies around Moyo's face, never across it.
    let x = gx.x;
    let y = gy.x;
    const dx = x * 0.9;
    const dy = y - 2.05;
    const near = Math.hypot(dx, dy);
    if (near < 1.5) {
      const push = 1.5 / Math.max(near, 0.001);
      x = near < 0.05 ? 1.6 : (dx * push) / 0.9;
      y = 2.05 + dy * push;
    }
    guide.position.set(x, Math.max(hillY(x, 2.9) + 0.35, y + hover), 2.9);
    halo.scale.setScalar(base.calm ? 1 : 1 + Math.sin(t * 2.4) * 0.12);
    flies.forEach((f) => {
      const on = base.calm ? 1 : Math.max(0, Math.sin(t * 0.8 + f.p));
      f.m.position.set(f.x + (base.calm ? 0 : Math.sin(t * 0.4 + f.p) * 0.7), f.y + (base.calm ? 0 : Math.sin(t * 0.6 + f.p * 2) * 0.35), f.z);
      f.m.scale.setScalar(0.3 + on * 0.9);
    });
  };

  return {
    setCalm: base.setCalm,
    setActive: base.setActive,
    dispose: base.dispose,
    resize(w, h) {
      base.size(w, h);
      const scale = w < 640 ? 62 : 82;
      const below = w < 640 ? 158 : 150; // Room for the links, in pixels, under Moyo's feet.
      view = { w, h, height: h / scale, y: (h / 2 - below) / scale };
      base.frame(w, h, view.height, 0, view.y, 1.5);
      if (w < 640) {
        // Beside Moyo's ears, under the button: any higher and it sits behind the words.
        const ray = new Vector3((2 * (w - (w < 360 ? 38 : 52))) / w - 1, (2 * 440) / h - 1, 0.5).unproject(base.camera).sub(base.camera.position);
        moon.position.copy(base.camera.position).addScaledVector(ray, (MOON_Z - base.camera.position.z) / ray.z);
      } else moon.position.set(12.5, 8.6, MOON_Z);
      base.wake();
      base.draw();
    },
    pointer(x, y) {
      led = true;
      const unit = view.height / view.h;
      gx.target = (x - view.w / 2) * unit * 0.9;
      gy.target = view.y + (view.h / 2 - y) * unit * 0.9;
      if (rig.mood === "awake") rig.look(gx.target * 0.3, (2.2 - gy.target) * 0.35);
      base.wake();
    },
    setWorld(world) {
      showWorld(world);
      base.wake();
    },
    setMood(mood) {
      rig.setMood(mood);
      if (mood === "awake") rig.react("ear");
      if (base.calm) base.wake();
      else rig.yaw.target = MathUtils.clamp(gx.x * 0.15, -0.5, 0.5);
    },
  };
}
