/** Moyo's acting: looking, blinking, jumping, sleeping. Used by every scene Moyo is in. */
import { MathUtils, Vector3, type Object3D } from "three";
import { Spring, type Base } from "./base";
import { dispose } from "./kit";
import { buildHat, buildMoyo, HEAD_Y, NOSE, type Hat, type Zone } from "./moyo";

const TURN = Math.PI * 2;
// Swing forward around each shoulder, then up beside the cheeks.
const liftAxes = [-1, 1].map((side) => new Vector3(-0.75, side * 0.66, 0).normalize());
export type Mood = "awake" | "asleep";

export function createRig(base: Base, shells = base.small ? 8 : 12) {
  const m = buildMoyo(base.kit, base.shared, shells);
  base.scene.add(m.root);

  const yaw = new Spring(0, 0, 55, 11);
  const pitch = new Spring(0, 0, 55, 11);
  const turn = new Spring(0, 0, 45, 9);
  const jump = new Spring(0, 0, 190, 13);
  const squash = new Spring(0, 0, 260, 12);
  const tilt = new Spring(0, 0, 110, 8);
  const ear = new Spring(0, 0, 240, 8);
  const noseSize = new Spring(1, 1, 320, 10);
  const arm = new Spring(0, 0, 110, 10);
  const hat = new Spring(0, 0, 150, 13);
  base.springs.push(yaw, pitch, turn, jump, squash, tilt, ear, noseSize, arm, hat);

  let mood: Mood = "awake";
  let happyUntil = -1;
  let dragging = false;

  const rig = {
    root: m.root,
    zones: m.zones as Object3D[],
    squash, jump, yaw, pitch,
    get mood() {
      return mood;
    },
    step() {
      if (!dragging && Math.abs(turn.v) < 2.2) turn.target = Math.round(turn.x / TURN) * TURN;
      if (jump.x < 0) {
        if (jump.v < -2) squash.v += 1.8;
        jump.x = 0;
        jump.v = 0;
      }
    },
    settle() {
      if (!dragging) turn.x = turn.target = Math.round(turn.target / TURN) * TURN;
    },
    pose(baseY = 0) {
      const t = base.clock;
      const { calm, shared } = base;
      const asleep = mood === "asleep";
      const happy = !asleep && t < happyUntil;
      shared.swayX.value = MathUtils.clamp(-turn.v * 0.22 - yaw.v * 0.12 - tilt.v * 0.1, -0.9, 0.9);
      shared.swayY.value = MathUtils.clamp(-jump.v * 0.09, -0.7, 0.9);
      const y = Math.max(0, jump.x);
      const breath = calm ? 0 : asleep ? Math.sin(t * 0.95) * 0.018 : Math.sin(t * 1.3) * 0.01;
      // Stretch on the way up, squash on landing, keeping the same volume.
      const s = MathUtils.clamp(squash.x - (y > 0.02 ? Math.abs(jump.v) * 0.012 : 0), -0.2, 0.3);
      m.root.position.y = baseY + y;
      m.root.rotation.y = turn.x;
      m.root.scale.set(1 + s * 0.5 - breath * 0.4, 1 - s + breath, 1 + s * 0.5 - breath * 0.4);
      m.head.rotation.set(pitch.x + (asleep ? 0.2 + breath : 0), yaw.x, tilt.x - yaw.x * 0.08 + (asleep ? 0.16 : 0));
      m.head.position.y = HEAD_Y - MathUtils.clamp(jump.v * 0.012, -0.08, 0.08) - (asleep ? 0.06 : 0);
      m.body.rotation.set(0, yaw.x * 0.22, -tilt.x * 0.5);
      const flop = MathUtils.clamp(jump.v * 0.05, -0.4, 0.4) + (asleep ? 0.18 : 0);
      m.ears[0].rotation.z = 0.5 + ear.x + flop;
      m.ears[1].rotation.z = -0.5 + ear.x - flop;
      const lift = MathUtils.clamp(arm.x * 3.05, -0.12, 1.95);
      m.arms[0].quaternion.setFromAxisAngle(liftAxes[0], lift);
      m.arms[1].quaternion.setFromAxisAngle(liftAxes[1], lift);
      const n = noseSize.x;
      m.nose.scale.set(NOSE[0] * n, NOSE[1] * n, NOSE[2] * n);
      m.hatSlot.position.y = 1.19 + hat.x;
      m.mouth.scale.setScalar(happy ? 1.5 : 1);
      // Blinking swaps to closed lids. Squashing the glossy eyes looked like a glare.
      const closed = asleep || (!calm && t % 5.6 > 5.46);
      m.happyEyes.visible = happy;
      m.sleepEyes.visible = !happy && closed;
      m.openEyes.visible = !happy && !closed;
    },
    smile(secs: number) {
      happyUntil = base.calm ? -1 : base.clock + secs;
    },
    look(x: number, y: number) {
      yaw.target = MathUtils.clamp(x, -1, 1) * 0.6;
      pitch.target = MathUtils.clamp(y, -1, 1) * 0.3;
    },
    spin(deltaPx: number) {
      dragging = true;
      turn.target += deltaPx * 0.014;
      base.wake();
    },
    release() {
      dragging = false;
      base.wake();
    },
    setMood(next: Mood) {
      if (next === mood) return;
      mood = next;
      if (next === "asleep") rig.look(0, 0);
      else {
        squash.v = 1.6;
        ear.v = 5;
      }
      base.wake();
    },
    /** The hat drops from above and lands with a squash. */
    setHat(next: Hat, drop = true) {
      m.hatSlot.children.slice().forEach((h) => {
        m.hatSlot.remove(h);
        dispose(h);
      });
      m.hatSlot.add(buildHat(base.kit, next));
      if (drop) hat.x = 1.6;
      base.wake();
    },
    react(zone: Zone) {
      rig.smile(1.3);
      if (zone === "nose") {
        noseSize.x = 1.6;
        squash.v = 1.2;
      } else if (zone === "ear") {
        ear.v = 7;
        tilt.v = 1.8;
      } else if (zone === "tummy") {
        squash.v = 2.2;
        tilt.v = -2.2;
        arm.v = 5;
      } else {
        squash.v = 1.4;
        jump.v = zone === "foot" ? 7 : 5;
      }
      base.wake();
    },
    hop(v = 6) {
      jump.v = v;
      base.wake();
    },
    wave() {
      arm.v = 4;
      base.wake();
    },
    cheer() {
      rig.smile(3);
      jump.v = 8;
      arm.v = 13;
      rig.look(0, 0);
      base.wake();
    },
  };
  return rig;
}
export type Rig = ReturnType<typeof createRig>;
