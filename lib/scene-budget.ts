export type Quality = "full"|"light"|"picture";
export function sceneQuality(calm:boolean, saveData:boolean, memoryGB?:number, threads?:number): Quality {
  if (calm || saveData || (memoryGB !== undefined && memoryGB <= 2)) return "picture";
  if ((memoryGB !== undefined && memoryGB <= 4) || (threads !== undefined && threads <= 4)) return "light";
  return "full";
}
export function pixelBudget(width:number,height:number,ratio:number,q:Quality) {
  const limit=q==="full"?420000:190000;
  return Math.min(q==="full"?1.4:1,ratio||1,Math.sqrt(limit/Math.max(1,width*height)));
}
// Measure active drawing work only. Seconds spent thinking are never frame time.
export function adaptiveBudget(initial:Quality){
  let quality=initial,slow=0;
  return (elapsedMs:number)=>{
    if(quality==="picture") return quality;
    slow=elapsedMs>42?slow+1:0;
    if(slow>=2 || elapsedMs>160){
      quality=quality==="full"?"light":"picture";
      slow=0;
    }
    return quality;
  };
}
// One pending request, no idle frames. Drop stale callbacks on hide or unmount.
export function frameGate(request:(cb:()=>void)=>number,cancel:(id:number)=>void,draw:()=>void){
  let pending:number|null=null,visible=true,disposed=false;
  const stop=()=>{ if(pending!==null)cancel(pending);pending=null; };
  function invalidate(){
    if(disposed || !visible || pending!==null)return;
    pending=request(()=>{pending=null;if(visible && !disposed)draw();});
  }
  return {
    invalidate,
    show(value:boolean){visible=value;if(!value)stop();else invalidate();},
    dispose(){disposed=true;stop();}
  };
}
