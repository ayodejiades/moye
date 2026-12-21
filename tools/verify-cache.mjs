/** From the root of a trusted Moye candidate after a static build.
 * Tests the generated service worker with a synthetic Cache API and fake origin.
 * No internet or real browser is used. */
import { readFileSync, existsSync } from "node:fs";
import { strict as assert } from "node:assert";
import { runInNewContext } from "node:vm";
import { resolve, sep } from "node:path";

const out = resolve("out");
const script = readFileSync(resolve(out,"sw.js"),"utf8");
const version = JSON.parse(script.match(/^const CACHE = (.*);$/m)[1]);
const packs = JSON.parse(script.match(/^const PACKS = (.*);$/m)[1]);
const files = [...packs.core.files, ...packs.voice.files, ...packs.scenery.files];
assert.ok(packs.scenery.files.length===20 && packs.scenery.files.every(f=>/^\/lands\/(dinosaurs|space)-/.test(f)));
assert.ok(version.startsWith("moye-static-"));
assert.ok(files.length && new Set(files).size===files.length);
assert.ok(!packs.core.files.some(f=>f.startsWith("/voice/")&&f.endsWith(".mp3")));
const routes = ["/","/start","/signin","/signup","/learn","/lesson","/lesson/r1","/first-steps","/hive/studio","/grownups","/proof","/privacy","/offline"];
for(const p of routes) assert.ok(files.includes(p),"Not precached "+p);
assert.ok(!files.some(p=>/^\/(?:api\/|account-return|\.env|_worker\.js)/.test(p)));
const origin="https://moye.invalid";
const events={};
const stores=new Map([["other-app",new Map()],["moye-static-old",new Map()]]);
const caches={
  keys:async()=>[...stores.keys()],
  delete:async k=>stores.delete(k),
  open:async k=>{
    if(!stores.has(k)) stores.set(k,new Map());
    const map=stores.get(k);
    return {put:async(p,r)=>map.set(p,r.clone()),match:async p=>map.get(p)?.clone()};
  }
};
let fail="",online=true,bytes=0;
async function fetch(path) {
  if(!online) throw Error("Offline");
  if(path===fail) return new Response("server error",{status:503});
  assert.ok(path.startsWith("/") && !path.includes(".."));
  let file=resolve(out,"."+path);
  if(file===out) file=resolve(out,"index.html");
  if(existsSync(file+".html")) file+=".html";
  assert.ok(file.startsWith(out+sep));
  const body=readFileSync(file);
  bytes+=body.length;
  const types={".js":"text/javascript",".css":"text/css",".webp":"image/webp",".png":"image/png",".mp3":"audio/mpeg",".woff2":"font/woff2",".json":"application/json",".webmanifest":"application/manifest+json",".txt":"text/plain",".html":"text/html",".ico":"image/x-icon",".svg":"image/svg+xml",".otf":"font/otf",".map":"application/json"};
  const ext=file.slice(file.lastIndexOf("."));
  return new Response(body,{headers:{"Content-Type":types[ext]??"application/octet-stream"}});
}
const self={location:{origin},clients:{claim:async()=>{}},addEventListener:(n,f)=>events[n]=f};
runInNewContext(script,{caches,self,fetch,URL,Response,Request,console});
const run=type=>new Promise((resolve,reject)=>events[type]({waitUntil:promise=>promise.then(resolve,reject)}));
function query(path,headers={},method="GET"){
  let promise;
  const request=new Request(new URL(path,origin),{headers,method});
  events.fetch({request,respondWith:p=>{promise=p;}});
  return promise;
}
fail=packs.core.files.at(-1);
await assert.rejects(run("install"));
assert.ok(!stores.has(version)&&stores.has("moye-static-old"));
fail="";bytes=0;
await run("install");
assert.equal(stores.get(version).size,packs.core.files.length);
await run("activate");
assert.ok(stores.has("other-app")&&!stores.has("moye-static-old"));
online=false;
for(const path of [...routes.filter(p=>packs.core.files.includes(p)),"/lesson?level=r1","/start?mode=profiles"]) {
  const response=await query(path);
  assert.ok(response?.ok,path);
  assert.match(await response.text(),/<html/i,path);
}
for(const p of ["/api/health","https://other.invalid/","/missing","/account-return?code=example"])
  assert.equal(query(p),undefined);
assert.equal(query("/lesson",{RSC:"1"}),undefined);
assert.equal(query("/start",{},"POST"),undefined);
console.log("Cache simulation passed",{version,files:files.length,core:packs.core.files.length,coreBytes:packs.core.bytes,voice:packs.voice.files.length,voiceBytes:packs.voice.bytes,installedBytes:bytes});
