import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Box3, Scene, Vector3 } from "three";
import { ChildMoyo } from "../components/child-moyo.tsx";
import { FittingRoom } from "../components/hive/fitting-room.tsx";
import { AccessibilityProvider } from "../lib/accessibility-context.tsx";
import { MoyoMascot } from "../components/moyo-mascot.tsx";
import { stillZoneAt } from "../components/landing/moyo-still.tsx";
import { Kit } from "../components/landing/stage/kit.ts";
import { createRig } from "../components/landing/stage/rig.ts";
import { HIVE_COSMETICS } from "../lib/honey.ts";

const render = (component, props) => renderToStaticMarkup(createElement(component, props));

test("Moyo stays beside the question, thinks on a retry, cheers on success and rests on pause", () => {
  for (const [lesson, pose] of Object.entries({
    example: "smile", asking: "body-double", almost: "think", right: "cheer", paused: "sleepy",
  })) {
    const markup = render(ChildMoyo, { lesson });
    assert.ok(markup.includes(`data-pose="${pose}"`), lesson);
    assert.match(markup, /^<span aria-hidden="true"/);
    assert.equal(markup.includes("moyo-eyes"), lesson === "asking");
    assert.equal(markup.includes("moyo-head"), lesson === "asking");
    assert.doesNotMatch(markup, /<img|<canvas/);
  }
});

test("every wearable is available in the drawing, including full outfits on every pose", () => {
  for (const { id, category } of HIVE_COSMETICS) {
    if (category === "decor") continue;
    const markup = render(MoyoMascot, { [category]: id });
    assert.ok(markup.includes(`data-cosmetic="${id}"`), id);
  }
  const outfit = { hat: "hat-acorn", glasses: "glasses-reading", scarf: "scarf-teal", pet: "pet-bee" };
  for (const pose of ["idle", "smile", "body-double", "think", "cheer", "sleepy"]) {
    const markup = render(MoyoMascot, { ...outfit, pose });
    for (const item of Object.values(outfit)) assert.ok(markup.includes(item), `${pose}: ${item}`);
    assert.doesNotMatch(markup, / id="/, "multiple copies on the path must not duplicate IDs");
  }
});

test("the still recognises Moyo's nose, ears, head, tummy and both paws without WebGL", () => {
  assert.equal(stillZoneAt(300, 542), "nose");
  assert.equal(stillZoneAt(300, 380), "head");
  assert.equal(stillZoneAt(300, 695), "tummy");
  for (const x of [115, 485]) assert.equal(stillZoneAt(x, 321), "ear");
  for (const x of [200, 400]) assert.equal(stillZoneAt(x, 755), "foot");
});

test("the Hive shows the chosen outfit and a cheer button before any 3D has loaded", () => {
  const look = { equippedHat: "hat-acorn", equippedGlasses: null, equippedScarf: "scarf-teal", equippedPet: null, equippedDecor: "decor-bookshelf" };
  const markup = renderToStaticMarkup(
    createElement(AccessibilityProvider, null, createElement(FittingRoom, { look, cheers: 0, flat: false, onFlat() {} })),
  );
  assert.match(markup, /<button[^>]*aria-label="Cheer with Moyo"/);
  assert.ok(markup.includes('data-cosmetic="hat-acorn"'));
  assert.ok(markup.includes('data-cosmetic="scarf-teal"'));
  assert.match(markup, /Picture view/);
});

test("the 3D cheer lifts both paws above their shoulders, then returns them to rest", () => {
  const base = {
    scene: new Scene(), kit: new Kit(), clock: 0, springs: [], wake() {},
    shared: { time: { value: 0 }, swayX: { value: 0 }, swayY: { value: 0 } },
  };
  const rig = createRig(base, 8);
  const arms = ["leftArm", "rightArm"].map((name) => rig.root.getObjectByName(name));
  const heights = () => {
    rig.pose();
    rig.root.updateMatrixWorld(true);
    return arms.map((arm) => {
      const paw = new Box3().setFromObject(arm).getCenter(new Vector3());
      return paw.y - arm.getWorldPosition(new Vector3()).y;
    });
  };
  const rest = heights();
  assert.ok(rest.every((height) => height < 0));
  rig.cheer();
  let raised = false;
  for (let frame = 0; frame < 120; frame++) {
    base.clock += 1 / 60;
    for (const spring of base.springs) {
      spring.step(1 / 120);
      spring.step(1 / 120);
    }
    rig.step();
    if (heights().every((height) => height > 0)) raised = true;
  }
  assert.ok(raised);
  assert.ok(heights().every((height, i) => Math.abs(height - rest[i]) < 0.01));
});
