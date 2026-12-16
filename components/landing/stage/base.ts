/**
 * What every 3D scene on the landing page shares: renderer, studio light, one clock, springs,
 * Calm mode, pausing, and clean up. A scene adds its shapes and fills in `step` and `pose`.
 */
import {
  DirectionalLight, HemisphereLight, MathUtils, NeutralToneMapping, PCFSoftShadowMap, PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { dispose, Kit, type Shared } from "./kit";

export class Spring {
  v = 0;
  constructor(public x: number, public target = x, private k = 170, private c = 14) {}
  step(dt: number) {
    this.v += ((this.target - this.x) * this.k - this.v * this.c) * dt;
    this.x += this.v * dt;
  }
  snap() {
    this.x = this.target;
    this.v = 0;
  }
}

/** A scene is in exactly one of these. Calm wins over paused: a calm scene never loops anyway. */
type Mode = "running" | "paused" | "calm" | "gone";

export interface SceneHandle {
  setCalm(calm: boolean): void;
  setActive(active: boolean): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

const DIST = 16;

export function createBase(canvas: HTMLCanvasElement, onLost: () => void, shadowHalfWidth = 9) {
  const small = window.innerWidth < 640 || (navigator.hardwareConcurrency || 8) <= 4;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  let dpr = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.45;
  room.dispose();
  pmrem.dispose();

  const camera = new PerspectiveCamera(28, 1, 1, 80);
  const fill = new HemisphereLight("#FFFFFF", "#D9CCF2", 0.9);
  const sun = new DirectionalLight("#FFEBCB", 2.15);
  sun.position.set(-5.5, 8.5, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -shadowHalfWidth, right: shadowHalfWidth, top: 8, bottom: -5, near: 1, far: 30 });
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.04;
  const rim = new DirectionalLight("#FFE2B8", 2.2);
  rim.position.set(6, 5, -7);
  scene.add(fill, sun, rim);

  const shared: Shared = { time: { value: 0 }, swayX: { value: 0 }, swayY: { value: 0 } };
  let mode: Mode = "running";
  let wanted = true;
  let sized = false;
  let raf = 0;
  let last = 0;
  let slow = 0;
  const sharpEnough = Math.min(dpr, 1.5);

  const base = {
    small, renderer, scene, camera, fill, sun, rim, shared, kit: new Kit(),
    springs: [] as Spring[],
    clock: 0,
    get calm() {
      return mode === "calm";
    },
    /** Movement that is not a spring. Not called in Calm mode. */
    step: (() => {}) as (dt: number) => void,
    /** Put every shape where the springs and clock say. */
    pose: (() => {}) as () => void,
    /** Calm mode: jump anything `step` was moving to its end. */
    settle: (() => {}) as () => void,

    /** Frame `viewHeight` units, centred on x, y. `rise` lifts the camera so the ground shows. */
    frame(width: number, height: number, viewHeight: number, x: number, y: number, rise = 1.5, orbit = 0) {
      camera.fov = MathUtils.radToDeg(2 * Math.atan(viewHeight / 2 / DIST));
      camera.aspect = width / height;
      camera.position.set(x + Math.sin(orbit) * DIST, y + rise, Math.cos(orbit) * DIST);
      camera.lookAt(x, y, 0);
      camera.updateProjectionMatrix();
    },
    size(width: number, height: number) {
      if (!width || !height) return;
      sized = true;
      renderer.setSize(width, height, false);
    },
    draw() {
      if (mode === "gone" || !sized) return;
      shared.time.value = base.clock;
      base.pose();
      renderer.render(scene, camera);
    },
    /** Start the loop, or in Calm mode draw the finished picture once. */
    wake() {
      if (mode === "calm") {
        base.springs.forEach((s) => s.snap());
        base.settle();
        base.draw();
      } else if (mode === "running" && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    },
    setCalm(calm: boolean) {
      if (mode === "gone") return;
      mode = calm ? "calm" : wanted ? "running" : "paused";
      if (calm) base.clock = 0;
      base.wake();
    },
    setActive(active: boolean) {
      wanted = active;
      if (mode === "gone" || mode === "calm") return;
      mode = active ? "running" : "paused";
      base.wake();
    },
    dispose() {
      mode = "gone";
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", lost);
      dispose(scene);
      env.dispose();
      renderer.dispose();
    },
  };

  function tick(now: number) {
    raf = 0;
    if (mode !== "running") return;
    const real = (now - last) / 1000;
    const dt = MathUtils.clamp(real, 0, 0.033);
    last = now;
    base.clock += dt;
    // A phone that cannot keep up gets a lower resolution, not a stutter.
    slow = real > 0.021 && real < 0.5 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 40 && dpr > sharpEnough) {
      dpr = Math.max(sharpEnough, dpr - 0.25);
      slow = 0;
      renderer.setPixelRatio(dpr);
    }
    for (let n = 0; n < 2; n++) base.springs.forEach((s) => s.step(dt / 2));
    base.step(dt);
    base.draw();
    raf = requestAnimationFrame(tick);
  }

  /** Stop for good and let the page show the drawing. */
  const giveUp = () => {
    if (mode === "gone") return;
    mode = "gone";
    cancelAnimationFrame(raf);
    onLost();
  };
  const lost = (e: Event) => {
    e.preventDefault();
    giveUp();
  };
  canvas.addEventListener("webglcontextlost", lost);
  // If any shader fails on some graphics chip, show the drawn Moyin and never half a badger.
  renderer.debug.onShaderError = (gl, _program, vertex, fragment) => {
    console.warn("Moyin stage: shader failed, using the drawing.", gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment));
    queueMicrotask(giveUp);
  };
  return base;
}
export type Base = ReturnType<typeof createBase>;
