/**
 * The hero scene: three worlds, five things to count, and Moyin.
 *
 * Loaded with import() after the page is idle, so three.js never delays the first paint.
 * The DOM owns the layout: the hero passes pixel positions for Moyin's feet and the five
 * things to count, and the scene draws to match, so real HTML buttons line up with the 3D.
 */
import { Fog, MathUtils, MeshStandardMaterial, Raycaster, SphereGeometry, Vector2, type Group } from "three";
import { createBase, Spring } from "./base";
import { buildDrop, honeyMaterial } from "./honey";
import { add, dispose, HILL_R, hillY, random } from "./kit";
import type { Hat, Zone } from "./moyin";
import { createRig } from "./rig";
import { buildThing, buildWorld, LOOKS, type Thing, type World } from "./worlds";

export type { Hat, World, Zone };

export interface StageLayout {
  width: number;
  height: number;
  /** Pixel position of the point between Moyin's feet, from the top left of the canvas. */
  feetX: number;
  feetY: number;
  /** CSS pixels per 3D unit. */
  scale: number;
  items: { x: number; y: number }[];
}
export type MoyinStage = ReturnType<typeof createMoyinStage>;

const TURN = Math.PI * 2;

export function createMoyinStage(canvas: HTMLCanvasElement, first: World, onLost: () => void) {
  const base = createBase(canvas, onLost);
  const { scene, kit, shared, small } = base;
  const rig = createRig(base);
  const groundMat = new MeshStandardMaterial({ roughness: 1 });
  add(scene, new SphereGeometry(HILL_R, 128, 96), groundMat, [0, -HILL_R, 0]).castShadow = false;
  const orbit = new Spring(0, 0, 20, 8);
  const own = [...base.springs, orbit];

  let world = first;
  let scenery: Group;
  let things: (Thing & { hop: Spring; turn: Spring; size: Spring; x: number; y: number })[] = [];
  let layout: StageLayout | null = null;

  const amber = honeyMaterial();
  const r = random(21);
  const drops = Array.from({ length: 16 }, (_, i) => {
    const mesh = buildDrop(amber);
    mesh.visible = false;
    scene.add(mesh);
    const side = i % 2 ? 1 : -1; // Either side of Moyin, never across the face.
    return { mesh, x: side * (1.9 + (Math.floor(i / 2) + r() * 0.8) * 0.6), z: r() * 2 - 0.6, size: 0.6 + r() * 0.7, delay: r() * 0.9, age: 99, vy: 0, flat: 0 };
  });

  function fillWorld() {
    const look = LOOKS[world];
    scenery = buildWorld(world, kit, shared, small ? 2600 : 8000);
    scene.add(scenery);
    groundMat.color.set(look.ground);
    scene.fog = new Fog(look.sky, 21, 52);
    base.fill.color.set(look.fill);
    base.fill.groundColor.set(look.bounce);
    base.sun.color.set(look.sun);
    base.rim.color.set(look.rim);
    things = Array.from({ length: 5 }, (_, i) => {
      const t = buildThing(world, kit, i);
      scene.add(t.holder);
      return { ...t, hop: new Spring(0, 0, 150, 11), turn: new Spring(0, 0, 60, 10), size: new Spring(0.2, 1, 150, 12), x: 0, y: 0 };
    });
    base.springs = [...own, ...things.flatMap((t) => [t.hop, t.turn, t.size])];
    placeThings();
  }

  function placeThings() {
    if (!layout) return;
    const { feetX, feetY, scale, items } = layout;
    things.forEach((t, i) => {
      t.x = (items[i].x - feetX) / scale;
      t.y = (feetY - items[i].y) / scale;
    });
  }

  base.pose = () => {
    const t = base.clock;
    const { calm } = base;
    rig.pose();
    things.forEach((th, i) => {
      const bob = calm ? 0 : Math.sin(t * 1.2 + i * 1.7) * 0.055;
      th.holder.position.set(th.x, th.y + bob + th.hop.x, 0);
      th.holder.rotation.set(0, th.turn.x + (calm ? 0 : Math.sin(t * 0.7 + i) * 0.16), calm ? 0 : Math.sin(t * 0.9 + i * 2) * 0.06);
      th.holder.scale.setScalar(Math.max(0.001, th.size.x));
    });
    if (!calm)
      scene.traverse((o) => {
        if (o.userData.flap) o.rotation.z = o.userData.flap * Math.sin(t * 16) * 0.32;
        else if (o.userData.drift !== undefined) o.position.x = o.userData.drift + Math.sin(t * 0.06 + o.userData.drift) * 0.9;
      });
    if (layout) {
      // Circle the point Moyin stands on: near and far layers slide apart, the buttons stay lined up.
      const { width, height, scale, feetY } = layout;
      base.frame(width, height, height / scale, 0, (feetY - height / 2) / scale, 1.5, calm ? 0 : orbit.x);
    }
  };

  base.step = (dt) => {
    rig.step();
    for (const d of drops) {
      if (d.age > 5) continue;
      d.age += dt;
      if (d.age < d.delay) continue;
      d.mesh.visible = true;
      d.vy -= 9 * dt;
      d.mesh.position.y += d.vy * dt;
      const floor = hillY(d.x, d.z) + 0.24 * d.size;
      if (d.mesh.position.y < floor) {
        d.mesh.position.y = floor;
        if (d.vy < -1) d.flat = 0.38;
        d.vy = d.vy < -1 ? -d.vy * 0.34 : 0;
      }
      d.flat *= Math.max(0, 1 - dt * 9);
      const s = d.size * Math.max(0.001, Math.min(1, (d.age - d.delay) * 6, (3.2 - d.age) * 4));
      const long = Math.min(0.22, Math.abs(d.vy) * 0.025);
      d.mesh.scale.set(s * (1 + d.flat * 0.6 - long * 0.5), s * (1 - d.flat + long), s * (1 + d.flat * 0.6 - long * 0.5));
      if (d.age > 3.2) {
        d.mesh.visible = false;
        d.age = 99;
      }
    }
  };
  base.settle = () => {
    rig.settle();
    drops.forEach((d) => {
      d.mesh.visible = false;
      d.age = 99;
    });
  };

  const glance = (x: number, y: number) => rig.look(x * 0.27, y > 2.6 ? -0.6 : 0.45);
  fillWorld();

  return {
    setCalm: base.setCalm,
    setActive: base.setActive,
    dispose: base.dispose,
    setHat: (hat: Hat) => rig.setHat(hat),
    spin: rig.spin,
    release: rig.release,
    react: rig.react,
    setLayout(next: StageLayout) {
      layout = next;
      base.size(next.width, next.height);
      placeThings();
      base.wake();
      base.draw();
    },
    setWorld(next: World) {
      if (next === world) return;
      world = next;
      scene.remove(scenery);
      dispose(scenery);
      things.forEach((t) => {
        scene.remove(t.holder);
        dispose(t.holder);
      });
      base.settle();
      fillWorld();
      rig.smile(1);
      rig.hop();
    },
    /** Where Moyin looks. -1 to 1 on both axes. */
    look(x: number, y: number) {
      if (base.calm) return;
      rig.look(x, y);
      orbit.target = MathUtils.clamp(x, -1, 1) * 0.045;
    },
    zoneAt(x: number, y: number): Zone {
      if (!layout) return "head";
      const ray = new Raycaster();
      ray.setFromCamera(new Vector2((x / layout.width) * 2 - 1, 1 - (y / layout.height) * 2), base.camera);
      return (ray.intersectObjects(rig.zones, false)[0]?.object.userData.zone as Zone) ?? "head";
    },
    countItem(i: number) {
      const t = things[i];
      if (!t) return;
      t.before.visible = false;
      t.after.visible = true;
      t.hop.v = 4;
      t.size.x = 1.25;
      if (t.spin) t.turn.target += TURN;
      glance(t.x, t.y);
      base.wake();
    },
    nudgeItem(i: number) {
      const t = things[i];
      if (!t || base.calm) return;
      t.hop.v = 2.4;
      glance(t.x, t.y);
      rig.wave();
    },
    resetItems() {
      things.forEach((t) => {
        t.before.visible = true;
        t.after.visible = false;
        t.size.x = 0.2;
      });
      base.wake();
    },
    celebrate() {
      if (!base.calm)
        drops.forEach((d) => {
          Object.assign(d, { age: 0, vy: 0, flat: 0 });
          d.mesh.position.set(d.x, 6.5, d.z);
        });
      rig.cheer();
    },
  };
}
