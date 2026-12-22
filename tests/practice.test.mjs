import test from "node:test";
import assert from "node:assert/strict";
import { newSkillsThisWeek, practiceWeek } from "../lib/practice.ts";

const at = (day, hour = 12) => new Date(2027, 0, day, hour).getTime(); // 4 January 2027 is a Monday
const log = (day, skillId, isCorrect = true, hour) => ({ timestamp: at(day, hour), skillId, isCorrect });

test("the week starts on Monday and marks only days with an answer", () => {
  const week = practiceWeek([log(3, "a"), log(4, "a", true, 0), log(6, "a", false), log(6, "b", true, 23)], new Date(at(7)));
  assert.deepEqual(week.map((d) => d.practised), [true, false, true, false, false, false, false]);
  assert.equal(week[0].name, "Monday");
  // On a Sunday the week is still the one that began six days ago.
  assert.equal(practiceWeek([log(4, "a")], new Date(at(10)))[0].practised, true);
});

test("a skill is new only in the week it was first got right", () => {
  const logs = [log(2, "old"), log(5, "old"), log(2, "slow", false), log(5, "slow"), log(6, "fresh"), log(6, "missed", false)];
  assert.equal(newSkillsThisWeek(logs, new Date(at(7))), 2);
  assert.equal(newSkillsThisWeek([], new Date(at(7))), 0);
});
