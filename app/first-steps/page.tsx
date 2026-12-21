"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ComfortButton } from "@/components/comfort-button";
import { MoyoScene } from "@/components/moyo-scene";
import { MoyoStill } from "@/components/landing/moyo-still";
import { BeeIcon, DinosaurIcon, FootballIcon, RocketIcon } from "@/components/ui/svg-icons";
import { useAccessibility } from "@/lib/accessibility-context";
import { pictures, task, sessionSize, type Picture, type Snapshot } from "@/lib/first-pack";
import { localSession } from "@/lib/local-session";
import { localDay } from "@/lib/honey";

const art={Football:FootballIcon,Rocket:RocketIcon,Bee:BeeIcon,Dinosaur:DinosaurIcon};
function PictureLabel({name}:{name:string}) {
  const Icon=pictures.includes(name as Picture) ? art[name as Picture] : null;
  return <>{Icon && <span aria-hidden="true"><Icon size={48} /></span>}{name}</>;
}

export default function FirstSteps() {
  const [model,setModel]=useState<Snapshot|null>(null);
  const [mode,setMode]=useState<"open"|"pause"|"next"|"done"|"report">("open");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [silent,setSilent]=useState(false);
  const lock=useRef(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const {panelOpen,speechSpeed}=useAccessibility();
  const q=model ? task(model) : null;
  const back=()=>{window.speechSynthesis?.cancel();setModel(null);setMode("open");setError("");setSilent(false);};
  useEffect(()=>{
    function key(e:KeyboardEvent) {
      if (e.key==="Escape" && !panelOpen && !lock.current) back();
    }
    window.addEventListener("keydown",key);
    return ()=>{window.removeEventListener("keydown",key);window.speechSynthesis?.cancel();};
  },[panelOpen]);
  useEffect(()=>{heading.current?.focus();},[mode,model]);
  function hear(line:string) {
    const engine=window.speechSynthesis;
    const voice=engine?.getVoices().find(v=>v.localService && /^en\b/i.test(v.lang));
    if (!voice) {setSilent(true);return;}
    engine.cancel();
    const utterance=new SpeechSynthesisUtterance(line);
    utterance.voice=voice;
    utterance.rate=speechSpeed;
    utterance.onerror=event=>{if (!["interrupted","canceled"].includes(event.error)) setSilent(true);};
    engine.speak(utterance);
  }
  async function act(slot:Picture,choice?:string) {
    if (lock.current) return;
    lock.current=true;setBusy(true);setError("");window.speechSynthesis?.cancel();
    try {
      const result=await localSession(slot,choice && model ? {expected:model.sequence,choice,day:localDay()}:undefined);
      setModel(result);
      setMode(choice && !result.needsHelp ? (result.index%sessionSize===0 ? "done":"next") : "open");
    } catch {
      setError("I could not check your save. Close other tabs, check storage, then open your picture again.");
    } finally {lock.current=false;setBusy(false);}
  }
  const primary="btn-3d btn-3d-plum text-base w-full";
  const secondary="btn-3d btn-3d-card text-base min-w-14 min-h-14";
  return <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col gap-4 px-4 pb-8 text-center text-[var(--plum-900)]">
    <header className="flex min-h-16 flex-wrap items-center justify-between gap-2">
      {model ? <button className="min-h-14 font-semibold text-base" disabled={busy} onClick={back}>Stop for now</button>
        : <Link href="/" className="inline-flex min-h-14 items-center font-semibold text-base">Home</Link>}
      {model && mode==="open" && <button className={secondary} onClick={()=>{window.speechSynthesis?.cancel();setMode("pause");}}>Pause</button>}
      <ComfortButton quiet/>
    </header>
    {mode==="done" || mode==="pause" || !model ? (
      <div className="mx-auto w-48 max-w-full">
        <MoyoScene place={!model?"porch":mode==="done"?"night":"garden"}>
          <MoyoStill pose={!model?"smile":"sleepy"} className="h-full w-auto"/>
        </MoyoScene>
      </div>
    ) : <MoyoStill pose={mode==="next"?"cheer":"smile"} eager className="mx-auto h-24 w-[72px]" />}
    <h1 tabIndex={-1} ref={heading} className="outline-none text-3xl font-semibold leading-relaxed">
      {!model ? "Pick your picture" : mode==="pause" ? "Take a break" : mode==="report" ? "Practice on this device" :
        mode==="done" ? "Done for today" : mode==="next" ? "Nice thinking!" : q?.prompt}
    </h1>
    {error && <p role="alert">{error}</p>}
    {!model ? <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-4">{pictures.map(p=>
        <button className={secondary+" flex-col"} key={p} disabled={busy} onClick={()=>act(p)}><PictureLabel name={p}/></button>)}</div>
      <p>Practice pictures are shared on this device. Anyone here can open them.</p>
    </> : mode==="report" ? <>
      <p>{model.slot} has solved {model.independent} alone and {model.supported} with help on this device.</p>
      <p>Try this together. Put three objects on a table. Ask how many are there. Move them and count again.</p>
      <button className={primary} onClick={back}>Back to pictures</button>
    </> : mode==="done" ? <>
      <p>Rest anytime. Your picture will keep your place.</p>
      <button className={primary} onClick={back}>Back to pictures</button>
      <button className={secondary} onClick={()=>setMode("report")}>For grown ups</button>
    </> : mode!=="open" ? <button className={primary} onClick={()=>setMode("open")}>{mode==="pause"?"Resume":"Next"}</button> :
    q && <>
      <p>{model.slot} · {model.index%sessionSize+1} of {sessionSize}</p>
      {q.count>0 && <div className="mx-auto grid grid-cols-5 gap-2" role="img" aria-label={q.count+" balls"}>
        {Array.from({length:q.count},(_,i)=><FootballIcon key={i} size={40}/>)}</div>}
      <button className={secondary} onClick={()=>hear(q.prompt)}>Hear it</button>
      {silent && <p role="status">No local voice is ready. Ask someone to read with you.</p>}
      {model.needsHelp && <div role="status" className="grid justify-items-center gap-2 rounded-2xl bg-[var(--plum-100)] p-4">
        <p>Let us try together. Find this one.</p><PictureLabel name={q.correct}/></div>}
      <div className="grid grid-cols-2 gap-3">{q.choices.map(c=>
        <button className={secondary+" flex-col"} key={c} disabled={busy||!!error} onClick={()=>act(model.slot,c)}>
          <PictureLabel name={c}/></button>)}</div>
    </>}
  </main>;
}
