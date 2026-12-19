/** Reference controller for unifying the player and its durable writer.
 * No side effects in this file. Persist the snapshot, attempt and reward together
 * before sending saved. Never acknowledge a different profile or revision. */
export type Phase = "example"|"answer"|"saving"|"blocked"|"help"|"right"|"done"|"left";
export type Attempt = { profile:string; run:string; revision:number; item:string; choice:string; correct:boolean; aided:boolean };
export interface Player {
  profile:string; run:string; revision:number; item:string; aided:boolean;
  phase:Phase; overlay:"none"|"comfort"|"pause"|"pausedComfort";
  pending:Attempt|null;
}
type Event =
  | {type:"showQuestion"|"pause"|"comfort"|"dismiss"|"leave"|"retrySave"|"modelIt"}
  | {type:"answer"; attempt:Attempt}
  | {type:"saved"|"failed"; attempt:Attempt}
  | {type:"advance"; item:string|null; example:boolean};
export function step(s:Player,e:Event): Player {
  if (s.phase==="left" || s.phase==="done") return s;
  if (e.type==="saved" || e.type==="failed") {
    const a=s.pending;
    if (s.phase!=="saving" || !a || a.revision!==e.attempt.revision || a.run!==e.attempt.run ||
        a.item!==e.attempt.item || a.choice!==e.attempt.choice || a.profile!==e.attempt.profile ||
        a.correct!==e.attempt.correct || a.aided!==e.attempt.aided) return s;
    return e.type==="failed" ? {...s,phase:"blocked"} :
      {...s,phase:a.correct?"right":"help",aided:s.aided||!a.correct,revision:s.revision+1,pending:null};
  }
  if (e.type==="dismiss") return s.overlay==="none" ? s :
    {...s,overlay:s.overlay==="pausedComfort"?"pause":"none"};
  if (e.type==="comfort" && (s.overlay==="none"||s.overlay==="pause"))
    return {...s,overlay:s.overlay==="pause"?"pausedComfort":"comfort"};
  if (e.type==="leave" && (s.overlay==="none" || s.overlay==="pause") && s.phase!=="saving" && s.phase!=="blocked")
    return {...s,phase:"left",overlay:"none"};
  if (s.overlay!=="none") return s;
  if (e.type==="pause") return {...s,overlay:"pause"};
  if (e.type==="retrySave" && s.phase==="blocked" && s.pending) return {...s,phase:"saving"};
  if ((e.type==="showQuestion" && s.phase==="example") || (e.type==="modelIt" && s.phase==="help"))
    return {...s,phase:"answer"};
  if (e.type==="answer" && s.phase==="answer") {
    const a=e.attempt;
    if (a.profile!==s.profile || a.run!==s.run || a.item!==s.item || a.revision!==s.revision ||
        a.aided!==s.aided || !a.choice) return s;
    return {...s,phase:"saving",pending:{...a}};
  }
  if (e.type==="advance" && s.phase==="right") {
    if (e.item===null) return {...s,phase:"done"};
    if (!e.item || e.item===s.item) return s;
    return {...s,phase:e.example?"example":"answer",item:e.item,aided:false};
  }
  return s;
}
