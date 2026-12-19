import test from "node:test";
import assert from "node:assert/strict";
import {Box3} from "three";
import {dress,disposeDress} from "../components/hive/fitting-stage.ts";
import {preview,quote,slots} from "../lib/try-on.ts";
import {HIVE_COSMETICS} from "../lib/honey.ts";

const base=Object.freeze({
  equippedHat:null,equippedGlasses:null,equippedScarf:null,equippedPet:null,equippedDecor:null,
  currentProfileId:"first",honeyBalance:24,ownedCosmetics:[]
});
test("every cosmetic has a bounded physical object in the fitting room",()=>{
  const seen=new Set();
  for (const item of HIVE_COSMETICS) {
    const look=preview(base,item);
    assert.equal(look[slots[item.category]],item.id);
    const {stage}=dress(look);
    stage.updateMatrixWorld(true);
    const object=stage.getObjectByName(item.id);
    assert.ok(object,item.id);
    const bounds=new Box3().setFromObject(object);
    assert.ok(!bounds.isEmpty() && bounds.max.y<4.84 && bounds.min.y>-.55 && bounds.max.x<2.65 && bounds.min.x> -2.65,item.id);
    seen.add(item.id);
    disposeDress(stage);
  }
  assert.equal(seen.size,HIVE_COSMETICS.length);
});
test("a full look keeps all five slots when Moyo turns",()=>{
  const look=HIVE_COSMETICS.reduce((current,item)=>preview(current,item),base);
  const {stage,model}=dress(look);
  model.rotation.y=.58;
  stage.updateMatrixWorld(true);
  for(const id of Object.values(look)) assert.ok(id && stage.getObjectByName(id));
  disposeDress(stage);
});
test("preview never charges and catalogue quotes reject stale profiles or bad prices",()=>{
  const cap="hat-acorn";
  assert.equal(quote(base,cap,"first").after,9);
  assert.equal(quote(base,cap,"second"),null);
  assert.equal(quote(base,"made-up","first"),null);
  assert.equal(quote({...base,honeyBalance:NaN},cap,"first"),null);
  assert.equal(quote(base,"hat-star-wizard","first").action,"short");
  const owned={...base,ownedCosmetics:[cap]};
  assert.equal(quote(owned,cap,"first").cost,0);
  assert.equal(quote(owned,cap,"first").action,"wear");
  assert.equal(quote({...owned,equippedHat:cap},cap,"first").action,"remove");
  assert.equal(base.honeyBalance,24);
});
