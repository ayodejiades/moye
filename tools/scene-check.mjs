/** Optional local Playwright performance gate, invoked by smoke.mjs --performance.
 * The probe times synthetic clicks through two animation callbacks. It is a
 * lab proxy, not field INP, a GPU timer or a production monitoring script. */
import assert from "node:assert/strict";
export function percentile95(values){
  assert.ok(values.length>=30 && values.every(x=>Number.isFinite(x)&&x>=0));
  const sorted=[...values].sort((a,b)=>a-b);
  return sorted[Math.ceil(sorted.length*.95)-1];
}
export async function checkScenes(browser,url){
  assert.equal(new URL(url).hostname,"127.0.0.1");
  let hardware=false;
  for(const reduced of [true,false]){
    const context=await browser.newContext({viewport:{width:360,height:800},reducedMotion:reduced?"reduce":"no-preference"});
    try{
      const page=await context.newPage();
      const errors=[];
      page.on("pageerror",err=>errors.push(err.message));
      await page.addInitScript(()=>{
        localStorage.moye_global_state_v2 ??= JSON.stringify({profiles:[{id:"e2e",name:"Ada",role:"learner",curriculum:"ng-ube",theme:"space",honeyBalance:24,streakDays:0}],currentProfileId:"e2e",activeProfileName:"Ada",honeyBalance:24,streakDays:0});
        window.moyeDraws=0;
        const proto=window.WebGL2RenderingContext?.prototype;
        if(!proto)return;
        for(const name of ["drawArrays","drawElements","drawArraysInstanced","drawElementsInstanced"]){
          const fn=proto[name];
          if(!fn)continue;
          proto[name]=function(...args){
            window.moyeDraws++;
            return fn.apply(this,args);
          };
        }
      });
      await page.goto(url+"/hive");
      const acorn=page.getByRole("button",{name:/Acorn Cap/});
      await acorn.waitFor();
      await page.waitForTimeout(1400);
      const turn=page.getByRole("button",{name:"Left",exact:true});
      const live=await turn.isVisible();
      if(reduced)assert.equal(live,false);
      const idle=async()=>{
        await page.waitForTimeout(500);
        const before=await page.evaluate(()=>window.moyeDraws);
        await page.waitForTimeout(3000);
        assert.equal(await page.evaluate(()=>window.moyeDraws),before,"Unexpected idle drawing");
        return before;
      };
      const first=await idle();
      if(reduced)assert.equal(first,0);
      if(live)assert.ok(first>0);
      const actions=await page.evaluate(async()=>{
        const get=match=>[...document.querySelectorAll("button")].find(b=>match.test(b.textContent));
        const results=[];
        for(let i=0;i<36;i++){
          const item=get(i%2?/Acorn Cap/:/Explorer Sun Hat/);
          if(!item)throw Error("No item");
          const t=performance.now();
          item.click();
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          const heading=document.querySelector("main h2");
          if(!heading||!item.textContent.includes(heading.textContent))throw Error("Stale preview");
          results.push(performance.now()-t);
        }
        return results;
      });
      const after=await idle();
      const stillLive=await turn.isVisible();
      const mode=live&&stillLive?"live":live?"downshift":"picture";
      if(mode==="live"){
        assert.ok(after>first);
        hardware=true;
        await turn.click();
        await idle();
      }
      const p95=percentile95(actions);
      console.log({mode,reduced,commands:actions.length,p95Milliseconds:p95,idleDrawCalls:0});
      assert.ok(p95<=150,"Investigate the render path before release");
      await page.getByRole("button",{name:"Cancel preview"}).click();
      await page.getByText("Nothing changed.",{exact:true}).waitFor();
      await page.goto(url+"/first-steps");
      await page.getByRole("button",{name:/Football/}).first().click();
      await page.getByText("How many balls?",{exact:true}).waitFor();
      const lessonTimes=await page.evaluate(async()=>{
        const title=()=>document.querySelector("main h1")?.textContent.trim()||"";
        const button=label=>[...document.querySelectorAll("main button")].find(
          b=>!b.disabled && b.textContent.trim().toLowerCase()===label.toLowerCase());
        const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()));
        async function until(predicate) {
          const started=performance.now();
          while(!predicate()){
            const failure=document.querySelector('main [role="alert"]');
            if(failure || performance.now()-started>5000)
              throw Error("Lesson did not advance: "+(failure?.textContent||title()));
            await paint();
          }
        }
        // Every readwrite transaction reports when it commits. The answer's write is the next one.
        const waiters=[];
        const realTransaction=IDBDatabase.prototype.transaction;
        IDBDatabase.prototype.transaction=function(...args){
          const tx=realTransaction.apply(this,args);
          if(tx.mode==="readwrite") tx.addEventListener("complete",()=>{const at=performance.now(); waiters.splice(0).forEach(w=>w(at));});
          return tx;
        };
        const times=[];
        try{
        for(let i=0;i<36;i++){
          await until(()=>title()==="How many balls?" || /^Find the \w+\.$/.test(title()));
          const answer=title()==="How many balls?"
            ?document.querySelector('main [role="img"][aria-label$=" balls"]')?.getAttribute("aria-label")?.split(" ")[0]
            :title().slice(9,-1);
          const choice=answer && button(answer);
          if(!choice)throw Error("Missing expected practice choice");
          const start=performance.now();
          // Time to the committed write, not to a frame. The screen must still advance.
          const committed=new Promise((resolve,reject)=>{
            const timer=setTimeout(()=>reject(Error("No committed write after an answer")),5000);
            waiters.push(at=>{clearTimeout(timer);resolve(at);});
          });
          choice.click();
          const committedAt=await committed;
          await until(()=>title()==="Nice thinking!" || title()==="Done for today");
          times.push(committedAt-start);
          if(i===35)break;
          if(title()==="Done for today"){
            button("Back to pictures").click();
            await until(()=>title()==="Pick your picture");
            button("Football").click();
          }else button("Next").click();
        }
        }finally{IDBDatabase.prototype.transaction=realTransaction;}
        return times;
      });
      const lessonP95=percentile95(lessonTimes);
      console.log({reduced,practiceAnswers:lessonTimes.length,lessonP95Milliseconds:lessonP95,samplesMilliseconds:lessonTimes.map(t=>Math.round(t*10)/10)});
      assert.ok(lessonP95<=200,"Investigate the local answer and storage path before release");
      assert.equal(await page.evaluate(()=>window.moyeDraws),0);
      assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }
  if(!hardware)console.warn("LIVE VIEW NOT VERIFIED. Run the real device checklist. Never force GPU access.");
  if(process.argv.includes("--require-live"))assert.ok(hardware,"No live WebGL result");
}
