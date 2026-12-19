import {test} from "node:test";
import assert from "node:assert/strict";
import {initial,answer,task,pictures,Snapshot} from "../lib/first-pack.ts";
const day="2026-12-19";
test("picture slots, sessions and a supported response",()=>{
  const s=initial("Bee"), q=task(s);
  const missed=answer(s,q.choices.find(c=>c!==q.correct),day);
  assert.equal(missed.balance,0);
  assert.equal(missed.needsHelp,true);
  const fixed=answer(missed,q.correct,day);
  assert.equal(fixed.index,1);
  assert.equal(fixed.independent,0);
  assert.equal(fixed.supported,1);
  assert.deepEqual(fixed.estimates,missed.estimates);
  assert.equal(initial("Rocket").balance,0);
  assert.throws(()=>answer(s,"invented",day));
  assert.throws(()=>answer(s,q.correct,"2026-02-30"));
  assert.throws(()=>Snapshot.parse({...s,version:"other"}));
});
test("all picture slots survive replay, cap, restart, day changes and a clock rollback",()=>{
  for(const slot of pictures) {
    let s=initial(slot);
    for(let i=0;i<60;i++) {
      const q=task(s);
      assert.ok(q.choices.includes(q.correct));
      assert.equal(q.choices.length,new Set(q.choices).size);
      if(q.count) assert.equal(Number(q.correct),q.count);
      else assert.ok(pictures.includes(q.correct));
      s=answer(s,q.correct,day);
      assert.equal(s.index,i+1);
      assert.deepEqual(task(s),task(Snapshot.parse(JSON.parse(JSON.stringify(s)))));
    }
    assert.equal(s.balance,50);
    assert.equal(answer(s,task(s).correct,"2026-12-18").balance,50);
    const next=answer(s,task(s).correct,"2026-12-20");
    assert.equal(next.spark.sparkCount,2);
    assert.ok(next.balance>50);
  }
});
