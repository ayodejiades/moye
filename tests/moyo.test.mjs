import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Box3, Scene, Vector3 } from "three";
import { ChildMoyo } from "../components/child-moyo.tsx";
import { FittingRoom } from "../components/hive/fitting-room.tsx";
import { AccessibilityProvider } from "../lib/accessibility-context.tsx";
import { DRESSED_POSES, DressedMoyo, wornPictures } from "../components/dressed-moyo.tsx";
import { stillZoneAt } from "../components/landing/moyo-still.tsx";
import { Kit } from "../components/landing/stage/kit.ts";
import { createRig } from "../components/landing/stage/rig.ts";
import { HIVE_COSMETICS } from "../lib/honey.ts";
import { STORY_POSE, STORY_THING } from "../lib/story-art.ts";

const render = (component, props) => renderToStaticMarkup(createElement(component, props));

test("Moyo reads the example, waits beside the question, thinks on a retry, cheers on success and rests on pause", () => {
  for (const [lesson, pose] of Object.entries({
    example: "read", asking: "smile", almost: "think", right: "cheer", paused: "sleepy",
  })) {
    const markup = render(ChildMoyo, { lesson });
    assert.ok(markup.includes(`data-pose="${pose}"`), lesson);
    // React puts picture preloads first.
    assert.match(markup, /^(?:<link rel="preload" as="image"[^>]*>)*<span aria-hidden="true"/);
    assert.equal(markup.includes("moyo-eyes"), lesson === "asking");
    assert.equal(markup.includes("moyo-head"), lesson === "asking");
    assert.doesNotMatch(markup, /<canvas|<svg/);
  }
});

const bare = { equippedHat: null, equippedGlasses: null, equippedScarf: null, equippedPet: null };

test("everything in the hive has a 3D picture, in every pose she can be seen in", () => {
  const slot = { hat: "equippedHat", glasses: "equippedGlasses", scarf: "equippedScarf" };
  for (const pose of DRESSED_POSES) assert.ok(existsSync(`public/moyo/${pose}.webp`), pose);
  for (const { id, category } of HIVE_COSMETICS) {
    assert.ok(existsSync(`public/shelf/${id}.webp`), id);
    if (!(category in slot)) continue;
    for (const pose of DRESSED_POSES) {
      const [picture] = wornPictures({ ...bare, [slot[category]]: id }, pose);
      assert.ok(existsSync(`public${picture.src}`), picture.src);
    }
  }
});

test("a full outfit shows all four pieces on every pose, the hat last so it lies on top", () => {
  const look = { equippedHat: "hat-acorn", equippedGlasses: "glasses-reading", equippedScarf: "scarf-teal", equippedPet: "pet-bee" };
  for (const pose of DRESSED_POSES) {
    const markup = render(DressedMoyo, { look, pose });
    for (const item of Object.values(look)) assert.ok(markup.includes(`data-cosmetic="${item}"`), `${pose}: ${item}`);
    assert.ok(markup.indexOf("scarf-teal") < markup.indexOf("glasses-reading") && markup.indexOf("glasses-reading") < markup.indexOf("hat-acorn"));
    assert.doesNotMatch(markup, / id="/, "multiple copies on the path must not duplicate IDs");
  }
});

test("every Moyo picture a page asks for exists", () => {
  const files = ["app", "components", "lib"].flatMap((d) => readdirSync(d, { recursive: true }).map((f) => `${d}/${f}`)).filter((f) => /\.tsx?$/.test(f));
  const asked = files.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/<MoyoStill[^>]*?pose="([a-z]+)"/g)].map((m) => m[1]));
  assert.ok(new Set(asked).size >= 9, "pages should not all show the same Moyo");
  for (const pose of [...asked, ...Object.values(STORY_POSE)]) assert.ok(existsSync(`public/moyo/${pose}.webp`), pose);
  for (const thing of Object.values(STORY_THING)) assert.ok(existsSync(`public/counters/${thing}.webp`), thing);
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
