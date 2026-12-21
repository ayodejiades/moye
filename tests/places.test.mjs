import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync,statSync} from "node:fs";
import {createRequire} from "node:module";
import {Vector3} from "three";
import {buildPlace,cameraFor,worlds} from "../components/places/worlds.ts";
import {dress,disposeDress} from "../components/hive/fitting-stage.ts";
import {frameGate,pixelBudget,sceneQuality,adaptiveBudget} from "../lib/scene-budget.ts";
const require=createRequire(import.meta.url);
const sharp=require(require.resolve("sharp",{paths:[require.resolve("next")]}));

test("all ten settings are indexed 3D geometry with depth and valid cameras",()=>{
  assert.equal(new Set(worlds).size,10);
  for(const id of worlds){
    const {mesh}=buildPlace(id);
    const g=mesh.geometry;
    g.computeBoundingBox();
    const dims=g.boundingBox.getSize(new Vector3());
    assert.ok(dims.z>.75 && dims.x>4 && dims.y>.5,id);
    assert.ok(mesh.isMesh && !Array.isArray(mesh.material));
    assert.ok(g.index && g.index.count/3<=20000,id);
    assert.equal(g.attributes.normal.count,g.attributes.position.count);
    assert.ok(g.attributes.position.array.every(Number.isFinite));
    const a=new Vector3(0,.5,1).project(cameraFor(id));
    const b=new Vector3(0,.5,1).project(cameraFor(id,.19));
    assert.ok(Math.abs(a.x-b.x)>.01,id);
    g.dispose();mesh.material.dispose();
  }
});
test("one local still per room and five extra views fit the shared art budget",async()=>{
  const names=readdirSync("public/scenes").filter(n=>!n.startsWith("."));
  assert.equal(names.length,15);
  let bytes=0;
  const files=new Set();
  for(const id of worlds){
    // Story rooms have a side view. The two lesson rooms have one with nobody in it, for the learning path.
    const extra=["pitch","sky","ridge"].includes(id)?["-turn"]:["library","lagoon"].includes(id)?["-empty"]:[];
    for(const suffix of ["",...extra]){
      const p="public/scenes/"+id+suffix+".webp";
      const info=await sharp(p).metadata();
      assert.deepEqual([info.format,info.width,info.height],["webp",640,360]);
      assert.ok(statSync(p).size<=24000,p);
      bytes+=statSync(p).size;
      files.add(readFileSync(p).toString("base64"));
    }
  }
  assert.equal(files.size,15);
  assert.ok(bytes<=220000);
});
test("no room renderer in ordinary entry, learning or adult views",()=>{
  for (const f of ["components/moyo-scene.tsx","components/profile-entry.tsx","app/learn/page.tsx","app/first-steps/page.tsx","app/grownups/page.tsx","app/lesson/page.tsx","app/done/page.tsx"]){
    const code=readFileSync(f,"utf8");
    assert.doesNotMatch(code,/WebGLRenderer|requestAnimationFrame\(animate|import\s*\(.*fitting-stage|from "three"/,f);
  }
  const stage=readFileSync("components/hive/fitting-stage.ts","utf8");
  assert.match(stage,/buildPlace\("hive"\)/);
  assert.doesNotMatch(stage,/setAnimationLoop|setInterval|requestAnimationFrame/);
});
test("idle draws are zero, 100 invalidations coalesce, hidden pages and disposal cancel work",()=>{
  let draws=0,serial=0;
  const queue=new Map();
  const gate=frameGate(cb=>{queue.set(++serial,cb);return serial;},i=>queue.delete(i),()=>draws++);
  function tick(){const pending=[...queue.values()];queue.clear();pending.forEach(cb=>cb());}
  tick();assert.equal(draws,0);
  for(let i=0;i<100;i++)gate.invalidate();
  assert.equal(queue.size,1);
  tick();tick();assert.equal(draws,1);
  gate.invalidate();gate.show(false);gate.invalidate();tick();assert.equal(draws,1);
  gate.show(true);tick();assert.equal(draws,2);
  gate.invalidate();gate.dispose();gate.show(true);tick();assert.equal(draws,2);
});
test("constrained phones, reduced motion and costly frames degrade deterministically",()=>{
  assert.equal(sceneQuality(false,false,2,8),"picture");
  assert.equal(sceneQuality(true,false,8,8),"picture");
  assert.equal(sceneQuality(false,true),"picture");
  assert.equal(sceneQuality(false,false,4,8),"light");
  assert.equal(sceneQuality(false,false,8,8),"full");
  for(const [q,cap] of [["full",420000],["light",190000]]){
    for(const [w,h] of [[320,180],[600,338],[1600,900]]){
      const d=pixelBudget(w,h,3,q);
      assert.ok(Math.floor(d*w)*Math.floor(d*h)<=cap);
    }
  }
  const budget=adaptiveBudget("full");
  assert.deepEqual([50,4,45,43,55,60,1].map(budget),["full","full","full","light","light","picture","picture"]);
  assert.equal(adaptiveBudget("light")(211),"picture");
});
test("a new item reuses the existing mascot and keeps the other four slots",()=>{
  const base={equippedHat:"hat-acorn",equippedScarf:"scarf-teal",equippedGlasses:"glasses-reading",equippedPet:"pet-snail",equippedDecor:"decor-bookshelf"};
  const actor=dress(base);
  const model=actor.model;
  const scarf=actor.stage.getObjectByName(base.equippedScarf);
  assert.ok(scarf);
  actor.update({...base,equippedHat:"hat-safari"});
  assert.equal(actor.model,model);
  assert.equal(actor.stage.getObjectByName(base.equippedScarf),scarf);
  assert.ok(!actor.stage.getObjectByName("hat-acorn"));
  for(const name of ["hat-safari",base.equippedScarf,base.equippedGlasses,base.equippedPet,base.equippedDecor])
    assert.ok(actor.stage.getObjectByName(name));
  disposeDress(actor.stage);
});
