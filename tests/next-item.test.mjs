import { test } from "node:test";
import assert from "node:assert/strict";
import { observeSkill, selectAt } from "../lib/next-item.ts";
import { getQuestionsForLevel } from "../lib/lesson-bank.ts";
import { firstRun, nextRun } from "../lib/lesson-run.ts";
import { newLearnerProgress } from "../lib/moye-store.ts";
import { scorePlacement, getPlacementQuestions } from "../lib/placement.ts";
import { LENS_LOCALES, renderQuestion } from "../lib/theme-resolver.ts";

const items = getQuestionsForLevel("s1");
const id = items[0].skillId;
test("opposite histories produce different next items on the actual bank", () => {
  for (const [pKnown, correct, target] of [[0.8, true, 3], [0.2, false, 1]]) {
    const next = observeSkill({ [id]: {pKnown, tier: 2} }, id, correct);
    const selected = selectAt(items, 1, items.length, { [id]: {pKnown: next.newPKnown, tier: next.recommendedTier} });
    assert.equal(selected[1].tier, target);
    assert.equal(selected[0], items[0]);
    assert.deepEqual(selected.map(q=>q.id).sort(),items.map(q=>q.id).sort());
  }
});
test("reading does not inherit maths and selection preserves skill order and retries", () => {
  const mixed = getQuestionsForLevel("r4");
  const skill = mixed[0].skillId;
  assert.deepEqual(observeSkill({[id]: {pKnown: 0.97,tier: 3}},skill,false), observeSkill({},skill,false));
  const next = selectAt(mixed,0,mixed.length,{[skill]: {tier: 3,pKnown: 0.95}});
  assert.deepEqual(next.map(q=>q.skillId),mixed.map(q=>q.skillId));
  assert.equal(next[0].tier,3);
  const retry = nextRun(firstRun(mixed), {type:"missed"});
  assert.equal(selectAt(retry.queue,mixed.length,mixed.length,{}),retry.queue);
});
test("a miss cannot extend the same retry indefinitely", () => {
  const miss = nextRun(firstRun([items[0]]), {type:"missed"});
  const last = nextRun(miss,{type:"next"});
  assert.equal(nextRun(last,{type:"missed"}),last);
});
test("placement belongs to the new learner, with reading open and local currency", () => {
  const bank = getPlacementQuestions();
  const result = scorePlacement(bank.map(q=>({...q,questionId:q.id,isCorrect:true})));
  const fresh = newLearnerProgress(result);
  assert.deepEqual(fresh.skillMastery,result.masterySeed);
  assert.deepEqual(fresh.unlockedLevels,["s1","s2","s3","r1"]);
  assert.deepEqual(newLearnerProgress().skillMastery,{});
  assert.deepEqual(newLearnerProgress().unlockedLevels,["s1","r1"]);
  for (const [lens, currency] of [["ng-ube","₦"],["common-core","$"],["england-nc","£"]]) {
    assert.ok(bank.some(q=>renderQuestion(q,"dinosaurs",LENS_LOCALES[lens]).prompt.includes(currency)));
  }
});
