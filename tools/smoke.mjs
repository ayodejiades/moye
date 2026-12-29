/* Run from the root after the Pages build. Local static files only.
 * --probe checks the route resolver in memory without a port or browser. */
import { strict as assert } from "node:assert";
import { createServer } from "node:http";
import { once } from "node:events";
import { createRequire } from "node:module";
import { readFileSync, statSync, existsSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
const out=resolve("out");
const requireFromApp=createRequire(resolve("package.json"));
const routes=["/","/signin","/signup","/start","/first-steps","/lesson/r1","/hive/studio","/privacy","/proof","/learn","/account-return","/hive"];
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".webp":"image/webp",".ttf":"font/ttf",".woff2":"font/woff2",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".ico":"image/x-icon",".json":"application/json",".webmanifest":"application/manifest+json",".mp3":"audio/mpeg",".txt":"text/plain"};
assert.ok(existsSync(resolve(out,"sw.js")),"Build the static target first");
const serve=(req,res)=>{
  try {
    const path=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    if(path.startsWith("/api/")||path.includes("..")) throw Error();
    let file=resolve(out,path==="/"?"index.html":"."+path);
    if(!file.startsWith(out+sep)) throw Error();
    if(existsSync(file+".html")) file+=".html";
    if(!statSync(file).isFile()) throw Error();
    res.writeHead(200,{"Content-Type":mime[extname(file)]||"application/octet-stream","Cache-Control":"no-store"});
    res.end(readFileSync(file));
  } catch {res.writeHead(404);res.end();}
};
if(process.argv.includes("--probe")){
  for(const url of [...routes,"/api/health"]){
    let result=0, body;
    serve({url},{writeHead:n=>{result=n;},end:x=>{body=x;}});
    assert.equal(result,url==="/api/health"?404:200,url);
    if(body) assert.match(body.toString(),/<html/i,url);
  }
  console.log("In memory static route probe passed",routes.length);
  process.exit(0);
}
const server=createServer(serve);
server.listen(0,"127.0.0.1");
await once(server,"listening");
const url="http://127.0.0.1:"+server.address().port;
let browser;
try {
  for(const p of routes) {
    const response=await fetch(url+p);
    assert.equal(response.status,200,p);
    assert.match(await response.text(),/<html/i,p);
  }
  assert.equal((await fetch(url+"/api/health")).status,404);
  console.log("Local route probe passed",routes.length);
  if(!process.argv.includes("--probe")){
    const {chromium}=requireFromApp("playwright");
    browser=await chromium.launch({headless:!process.argv.includes("--headed"),...(process.env.MOYE_CHROME?{executablePath:process.env.MOYE_CHROME}:{})});
    if(process.argv.includes("--performance")){
      const {checkScenes}=await import("./scene-check.mjs");
      await checkScenes(browser,url);
    }
    for(const width of [360,1280]){
      const context=await browser.newContext({viewport:{width,height:800},reducedMotion:"reduce"});
      const page=await context.newPage();
      await page.addInitScript(()=>{localStorage.moye_global_state_v2 ??= JSON.stringify({profiles:[{id:"e2e",name:"Ada",role:"learner",curriculum:"ng-ube",theme:"space",honeyBalance:24,streakDays:0}],currentProfileId:"e2e",activeProfileName:"Ada",honeyBalance:24,streakDays:0});});
      const faults=[];
      page.on("pageerror",e=>faults.push(e.message));
      await page.goto(url+"/signup");
      await page.getByText("Google account, for grown ups",{exact:true}).first().click();
      assert.ok(await page.getByRole("button",{name:"Sign up with Google"}).isDisabled());
      await page.evaluate(async()=>{
        await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error("worker readiness timeout")),45000))]);
      });
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
      await context.setOffline(true);
      for(const path of ["/signin","/first-steps","/hive/studio","/lesson/r1","/learn"]){
        const response=await page.goto(url+path);
        assert.equal(response?.status(),200,path);
        assert.ok(response.fromServiceWorker(),path);
        await page.locator("main").first().waitFor({state:"visible"});
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path);
        if(path==="/signin") {
          await page.getByText("Google account, for grown ups",{exact:true}).first().click();
          assert.ok(await page.getByRole("button",{name:"Sign in with Google"}).isDisabled());
        }
        if(path==="/first-steps"){
          await page.getByRole("button",{name:/Football/}).first().click();
          await page.getByText("How many are there?",{exact:true}).first().waitFor();
          await page.getByRole("button",{name:"2",exact:true}).click();
          await page.getByRole("button",{name:"Next",exact:true}).waitFor();
          await page.reload();
          await page.getByRole("button",{name:/Football/}).first().click();
          await page.getByText("Find the rocket.",{exact:true}).waitFor();
          await page.getByRole("button",{name:"Stop for now"}).click();
          await page.getByRole("button",{name:/Dinosaur/}).first().click();
          await page.getByText("How many are there?",{exact:true}).first().waitFor();
        }
        if(path==="/hive/studio"){
          await page.getByRole("button",{name:/Acorn Cap/}).click();
          await page.getByRole("button",{name:"Cancel preview"}).click();
          await page.getByText("Nothing changed.",{exact:true}).waitFor();
        }
      }
      assert.deepEqual(faults,[]);
      await context.close();
      console.log("Offline browser flow passed",width);
    }
  }
} finally {
  await browser?.close();
  server.close();
}
