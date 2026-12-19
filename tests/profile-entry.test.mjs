import test from "node:test";
import assert from "node:assert/strict";
import { getMoyeState } from "../lib/moye-store.ts";
import { firstStart } from "../lib/start-flow.ts";

test("only legacy IDs can be treated as demo profiles",()=>{
  const profiles=[{id:"p1",name:"Ada"},{id:"p2",name:"Chidi"},{id:"p3",name:"Ada"}];
  globalThis.window={};
  try {
    for (const profile of profiles) {
      globalThis.localStorage={getItem:()=>JSON.stringify({profiles,currentProfileId:profile.id,activeProfileName:profile.name})};
      const state=getMoyeState();
      assert.deepEqual(state.profiles,profiles);
      assert.equal(state.currentProfileId,profile.id);
      assert.equal(state.activeProfileName,profile.name);
    }
  } finally {delete globalThis.window;delete globalThis.localStorage;}
  assert.equal(firstStart("signup").draft.name,"");
  assert.equal(firstStart("signin").at,"profiles");
});
