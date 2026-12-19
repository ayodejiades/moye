"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AppHeader, HoneyCount } from "@/components/app-header";
import { MoyoMascot } from "@/components/moyo-mascot";
import { BookshelfIcon, CushionNookIcon, HoneycombLampIcon, HologramGlobeIcon } from "@/components/ui/svg-icons";
import { canRun3D } from "@/components/landing/can-run-3d";
import { frameGate, sceneQuality } from "@/lib/scene-budget";
import { useAccessibility } from "@/lib/accessibility-context";
import { HIVE_COSMETICS } from "@/lib/honey";
import { getMoyeState, useMoyeStore } from "@/lib/moye-store";
import { preview, quote, type Look } from "@/lib/try-on";
import type { studio } from "@/components/hive/fitting-stage";

const decor = {
  "decor-bookshelf": BookshelfIcon, "decor-cushion-pile": CushionNookIcon,
  "decor-honeycomb-lamp": HoneycombLampIcon, "decor-hologram-globe": HologramGlobeIcon
};
const button="btn-3d btn-3d-card min-h-14 px-3 py-2 text-base font-semibold";
const angles = [-.58,0,.58];
const names = ["Left","Front","Right"];

function Stage({ look }: { look: Look }) {
  const { reducedMotion } = useAccessibility();
  const ref=useRef<HTMLCanvasElement>(null);
  const snapshot=useRef({look,view:1});
  const frames=useRef<ReturnType<typeof frameGate>|null>(null);
  const [live,setLive]=useState(false);
  const [view,setView]=useState(1);
  const [flat,setFlat]=useState(false);
  const Decor=decor[look.equippedDecor as keyof typeof decor];
  useEffect(()=>{
    snapshot.current={look,view};
    frames.current?.invalidate();
  },[look,view]);
  useEffect(()=>{
    const canvas=ref.current;
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    const nav=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean}};
    const quality=sceneQuality(reducedMotion||media.matches,Boolean(nav.connection?.saveData),nav.deviceMemory,nav.hardwareConcurrency);
    if(!canvas || flat || quality==="picture" || !("ResizeObserver" in window) ||
        !("IntersectionObserver" in window) || !canRun3D()) return;
    let gone=false,visible=false,loading=false;
    let api:ReturnType<typeof studio>|undefined;
    const lost=()=>{if(!gone){setLive(false);setFlat(true);}};
    const scheduler=frameGate(cb=>requestAnimationFrame(cb),id=>cancelAnimationFrame(id),()=>{
      if(!api || gone || !visible || document.hidden)return;
      const latest=snapshot.current;
      try{api.draw(latest.look,angles[latest.view]);setLive(true);}
      catch{lost();}
    });
    scheduler.show(false);
    frames.current=scheduler;
    const reconcile=()=>{
      const allowed=visible && !document.hidden && !gone;
      scheduler.show(allowed);
      if(!allowed || loading || api)return;
      loading=true;
      import("@/components/hive/fitting-stage").then(({studio})=>{
        loading=false;
        if(gone || !visible || document.hidden)return;
        api=studio(canvas,quality);
        scheduler.invalidate();
      }).catch(lost);
    };
    const watch=new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;
      reconcile();
    });
    watch.observe(canvas);
    const resize=new ResizeObserver(scheduler.invalidate);
    resize.observe(canvas);
    document.addEventListener("visibilitychange",reconcile);
    canvas.addEventListener("webglcontextlost",lost);
    media.addEventListener("change",lost);
    return ()=>{
      gone=true;
      frames.current=null;
      scheduler.dispose();
      watch.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange",reconcile);
      canvas.removeEventListener("webglcontextlost",lost);
      media.removeEventListener("change",lost);
      api?.dispose();
    };
  },[flat,reducedMotion]);
  const show=live && !flat && !reducedMotion;
  return <>
    {/* Fixed art proportions keep the honey workshop behind the turntable. */}
    <div aria-hidden="true" className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[var(--plum-100)]"
      style={{backgroundImage:reducedMotion||show?"none":"url(/scenes/hive.webp)",backgroundSize:"cover"}}>
      {!show && <div className="absolute inset-0 flex items-center justify-center">
        <MoyoMascot size={152} pose="smile" hat={look.equippedHat} scarf={look.equippedScarf}
          glasses={look.equippedGlasses} pet={look.equippedPet} />
        {Decor && <span className="absolute bottom-4 left-2"><Decor size={48}/></span>}
      </div>}
      <canvas ref={ref} className={`absolute inset-0 h-full w-full ${show?"":"invisible"}`} />
    </div>
    {show ? <div className="grid grid-cols-3 gap-2" role="group" aria-label="View Moyo">
      {names.map((name,i)=><button key={name} type="button" aria-pressed={view===i}
        onClick={()=>setView(i)} className={button+(view===i?" selected":"")}>{name}</button>)}
    </div> : <p className="text-base">Picture view. You can still try everything.</p>}
    {show && <button className={button} type="button" onClick={()=>setFlat(true)}>Use picture view</button>}
  </>;
}

export default function DressingRoom() {
  const {state,buyAndEquipCosmetic,toggleEquipCosmetic}=useMoyeStore();
  const [pending,setPending]=useState<{profile:string;id:string}|null>(null);
  const [notice,setNotice]=useState("");
  const locked=useRef(false);
  const opener=useRef<HTMLButtonElement|null>(null);
  const details=useRef<HTMLHeadingElement>(null);
  const q=pending && quote(state,pending.id,pending.profile);
  const look=preview(state,q?.item);
  const wearing=HIVE_COSMETICS.filter(item=>Object.values(look).includes(item.id)).map(i=>i.name);
  const finish=(message:string)=>{
    setPending(null);setNotice(message);
    requestAnimationFrame(()=>opener.current?.focus());
  };
  const confirm=()=>{
    if (!q || !pending || locked.current) return;
    const fresh=quote(getMoyeState(),pending.id,pending.profile);
    if (!fresh || fresh.action!==q.action || fresh.after!==q.after || fresh.cost!==q.cost) {
      finish("Your Hive changed. Choose the item again.");return;
    }
    if (fresh.action==="short") return;
    locked.current=true;
    const {id,category,name}=fresh.item;
    try {
      if (fresh.action==="buy") {
        if (!buyAndEquipCosmetic(id,fresh.cost,category)) {finish("Check your honey and try again.");return;}
      } else toggleEquipCosmetic(id,category);
      const saved=getMoyeState();
      if (saved.currentProfileId!==pending.profile || saved.honeyBalance!==fresh.after || !saved.ownedCosmetics.includes(id) ||
          (Object.values(preview(saved,undefined)).includes(id) === (fresh.action==="remove"))) {
        finish("I could not check your save. Reopen the Hive.");return;
      }
      finish((fresh.action==="remove"?"Put away ":"Now showing ")+name+". You have "+fresh.after+" honey.");
    } catch {finish("I could not check your save. Reopen the Hive.");}
  };
  return <div className="min-h-screen bg-[var(--paper)] text-[var(--plum-900)]">
    <AppHeader><HoneyCount amount={state.honeyBalance}/></AppHeader>
    <main className="mx-auto grid max-w-5xl gap-6 p-4 md:grid-cols-2">
      <section className="flex min-w-0 flex-col gap-3 md:sticky md:top-4 md:self-start">
        <h1 className="text-3xl font-bold">Try it on</h1>
        <h2 ref={details} tabIndex={-1} className="text-xl font-semibold">{q?.item.name ?? "Moyo’s outfit"}</h2>
        <Stage look={look}/>
        <div role="status" className="text-base">{notice || (q?"Preview. ":"")+(wearing.join(", ")||"Moyo in the workshop")}</div>
        {q && <>
          {q.action==="short" ? <p>{q.item.cost} honey. You need {-q.after} more.</p> :
            <button type="button" className="btn-3d btn-3d-plum min-h-14 text-base font-semibold" onClick={confirm}>
              {q.action==="buy"?`Use ${q.cost} honey. Keep ${q.after}`:q.action==="wear"?"Put on":"Put away"}
            </button>}
          <button type="button" className={button} onClick={()=>finish("Nothing changed.")}>Cancel preview</button>
        </>}
        <Link className={button} href="/hive">Back to Hive</Link>
      </section>
      <section aria-label="Choose an item" className="flex min-w-0 flex-col gap-4">
        {(["hat","glasses","scarf","pet","decor"] as const).map((cat,i)=>
          <div key={cat}>
            <h2 className="mb-2 text-xl font-semibold">{["Hats","Glasses","Scarves","Friends","Room"][i]}</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {HIVE_COSMETICS.filter(item=>item.category===cat).map(item=>
                <button key={item.id} type="button" aria-pressed={q?.item.id===item.id}
                  className={button+" h-auto flex-col "+(q?.item.id===item.id?"selected":"")}
                  onClick={e=>{
                    locked.current=false;opener.current=e.currentTarget;setNotice("");
                    setPending({profile:state.currentProfileId,id:item.id});
                    requestAnimationFrame(()=>{details.current?.focus();details.current?.scrollIntoView({block:"start"});});
                  }}>
                  {item.name}
                  <span>{state.ownedCosmetics.includes(item.id)?(Object.values(preview(state,undefined)).includes(item.id)?"Wearing":"Yours"):item.cost+" honey"}</span>
                </button>)}
            </div>
          </div>)}
      </section>
    </main>
  </div>;
}
