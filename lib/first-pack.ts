import { z } from "zod";
import { observeSkill } from "./next-item";
import { computeHoneyReward, earnedToday, type HoneyDay } from "./honey";
import { calculateStreakUpdate, type SparkStreakState } from "./streak";

export const pictures = ["Football","Rocket","Bee","Dinosaur"] as const;
export type Picture = typeof pictures[number];
const Estimate = z.object({ pKnown:z.number().min(0).max(1), tier:z.number().int().min(1).max(3) });
export const Snapshot = z.object({
  version:z.literal("g1-en-v1"), slot:z.enum(pictures), sequence:z.number().int().nonnegative(),
  index:z.number().int().nonnegative(), needsHelp:z.boolean(), balance:z.number().int().nonnegative(),
  estimates:z.object({count:Estimate,listen:Estimate}),
  today:z.object({day:z.iso.date(),amount:z.number().int().nonnegative()}).nullable(),
  spark:z.object({sparkCount:z.number().int().nonnegative(),restTokens:z.number().int().nonnegative(),
    freezes:z.number().int().nonnegative(),lastActiveDate:z.union([z.literal(""),z.iso.date()]),message:z.string()}),
  independent:z.number().int().nonnegative(), supported:z.number().int().nonnegative()
}).strict();
export type Snapshot = z.infer<typeof Snapshot>;
export const sessionSize = 6;
export function initial(slot:Picture):Snapshot {
  const spark:SparkStreakState={sparkCount:0,restTokens:0,freezes:0,lastActiveDate:"",message:""};
  const today:HoneyDay|null = null;
  return {version:"g1-en-v1",slot,sequence:0,index:0,needsHelp:false,balance:0,today,spark,
    estimates:{count:{pKnown:0.15,tier:1},listen:{pKnown:0.15,tier:1}},independent:0,supported:0};
}

export function task(s:Snapshot) {
  const skill = s.index % 2 ? "listen" : "count";
  const tier = s.estimates[skill].tier;
  const n = Math.floor(s.index / 2);
  if (skill === "listen") {
    const correct = pictures[(n*3+1)%pictures.length];
    const choices = Array.from({length:tier+1},(_,i)=>pictures[(n*3+1+i)%pictures.length] as string);
    choices.unshift(...choices.splice((n+1)%choices.length));
    return {skill,correct:correct as string,choices,prompt:"Find the "+correct.toLowerCase()+".",count:0} as const;
  }
  const count = 1 + ((n*7+1) % [0,3,6,10][tier]);
  const choices = [String(count),String(count-1),String(count===10 ? 8 : count+1)];
  choices.unshift(...choices.splice((n+1)%3));
  return {skill,correct:String(count),choices,prompt:"How many balls?",count} as const;
}

// A wrong response brings back a model. The next action is supported practice,
// never a second independent observation. The same item stays visible until solved.
export function answer(s:Snapshot, choice:string, day:string):Snapshot {
  const q=task(s);
  if (!z.iso.date().safeParse(day).success || !q.choices.includes(choice)) throw Error("Invalid answer or date");
  const right=choice===q.correct;
  const estimate=observeSkill(s.estimates,q.skill,right);
  const safeDay=s.spark.lastActiveDate > day ? s.spark.lastActiveDate : day;
  const reward=computeHoneyReward(earnedToday(s.today,safeDay),s.index+1);
  return Snapshot.parse({...s,sequence:s.sequence+1,needsHelp:!right,
    estimates:s.needsHelp ? s.estimates : {...s.estimates,[q.skill]:{pKnown:estimate.newPKnown,tier:estimate.recommendedTier}},
    spark:calculateStreakUpdate(s.spark,safeDay),
    index:s.index+Number(right), independent:s.independent+Number(right&&!s.needsHelp),
    supported:s.supported+Number(right&&s.needsHelp),
    today:right ? {day:safeDay,amount:reward.newDailyTotal}:s.today,balance:s.balance+(right?reward.amount:0)});
}
