import test from "node:test";
import assert from "node:assert/strict";
import {step} from "../lib/session-state.ts";

const start={profile:"a",run:"r",revision:5,item:"q",aided:false,phase:"answer",pending:null,overlay:"none"};
const a={profile:"a",run:"r",revision:5,item:"q",aided:false,choice:"x",correct:true};
const pick={type:"answer",attempt:a};
const save={type:"saved",attempt:a};
const end={type:"advance",item:null,example:false};
test("saving blocks other answers, stale receipts and premature finish",()=>{
  const s=step(start,pick);
  for(const e of [pick,end,{type:"leave"},...Object.keys(a).map(k=>({...save,attempt:{...a,[k]:null}}))])
    assert.equal(step(s,e),s);
  const b=step(s,{type:"failed",attempt:a});
  assert.equal(step(b,end),b);
  assert.deepEqual(step(b,{type:"retrySave"}),s);
  const t=step(s,save);
  assert.equal(t.revision,6);
  assert.equal(step(t,save),t);
  assert.equal(step(t,end).phase,"done");
});
test("a receipt while paused cannot dismiss comfort or expose the next item",()=>{
  let s=step(start,pick);
  for(const type of ["pause","comfort"]) s=step(s,{type});
  s=step(s,save);
  assert.equal(s.overlay,"pausedComfort");
  assert.equal(step(s,end),s);
  s=step(s,{type:"dismiss"});
  assert.equal(s.overlay,"pause");
  assert.equal(step(s,end),s);
  assert.equal(step(step(s,{type:"dismiss"}),end).phase,"done");
});
test("a miss stays assisted across retries",()=>{
  const attempt={...a,correct:false};
  const miss=step(step(start,{type:"answer",attempt}),{type:"saved",attempt});
  const retry=step(miss,{type:"modelIt"});
  assert.equal(retry.aided,true);
  assert.equal(step(retry,{...pick,attempt:{...a,revision:6}}),retry);
  assert.equal(step(retry,{...pick,attempt:{...a,revision:6,aided:true}}).phase,"saving");
});
test("all short event traces preserve pending writes, terminal states and nonnegative revisions",()=>{
  const events=[pick,save,end,{type:"failed",attempt:a},...["leave","retrySave","modelIt","pause","comfort","dismiss","showQuestion"].map(type=>({type}))];
  const seen=new Set();
  function visit(s) {
    const key=JSON.stringify(s);
    if(seen.has(key)) return;
    seen.add(key);
    for(const e of events){
      const t=step(s,e);
      assert.equal(!!t.pending,["saving","blocked"].includes(t.phase));
      if(["left","done"].includes(s.phase)) assert.equal(t,s);
      if(t.revision!==s.revision) {assert.equal(t.revision,s.revision+1);assert.equal(e.type,"saved");}
      visit(t);
    }
  }
  visit({...start,phase:"example"});
  assert.ok(seen.size>10);
});
