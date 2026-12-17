/** Moyin on the meadow, wearing the hat the child chose. */
import { Fog, MeshStandardMaterial, SphereGeometry } from "three";
import { createBase, type SceneHandle } from "@/components/landing/stage/base";
import { add, HILL_R } from "@/components/landing/stage/kit";
import type { Hat } from "@/components/landing/stage/moyin";
import { createRig } from "@/components/landing/stage/rig";
import { buildWorld, LOOKS } from "@/components/landing/stage/worlds";

export interface HiveScene extends SceneHandle {
  setHat(hat: Hat, drop: boolean): void;
  cheer(): void;
}

export function createHiveScene(canvas: HTMLCanvasElement, onLost: () => void): HiveScene {
  const base = createBase(canvas, onLost, 6);
  const { scene, kit, shared, small } = base;
  const rig = createRig(base);
  const look = LOOKS.meadow;
  add(scene, new SphereGeometry(HILL_R, 128, 96), new MeshStandardMaterial({ color: look.ground, roughness: 1 }), [0, -HILL_R, 0]).castShadow = false;
  const world = buildWorld("meadow", kit, shared, small ? 2600 : 8000);
  // No clouds: this short frame would cut them at the top.
  for (const o of world.children) if (o.userData.drift !== undefined) o.visible = false;
  scene.add(world);
  scene.fog = new Fog(look.sky, 21, 52);
  base.fill.color.set(look.fill);
  base.fill.groundColor.set(look.bounce);
  base.sun.color.set(look.sun);
  base.rim.color.set(look.rim);

  base.step = () => rig.step();
  base.settle = () => rig.settle();
  base.pose = () => rig.pose();

  return {
    setCalm: base.setCalm,
    setActive: base.setActive,
    dispose: base.dispose,
    resize(w, h) {
      base.size(w, h);
      const view = Math.max(5.8, 4.8 / (w / h));
      base.frame(w, h, view, 0, view / 2 - 0.8, 1.2);
      base.wake();
      base.draw();
    },
    setHat: (hat, drop) => rig.setHat(hat, drop),
    cheer: rig.cheer,
  };
}
