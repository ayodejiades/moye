"use client";

import Link from "next/link";
import { useEffect, useReducer, useRef } from "react";
import { LandFoot } from "@/components/land-foot";
import { ComfortButton } from "@/components/comfort-button";
import { MoyoScene } from "@/components/moyo-scene";
import { MoyoStill } from "@/components/landing/moyo-still";
import Image from "next/image";
import { useAccessibility } from "@/lib/accessibility-context";
import { pictures, task, sessionSize, type Picture } from "@/lib/first-pack";
import { localSession } from "@/lib/local-session";
import { localDay } from "@/lib/honey";
import { FIRST_STEPS_START, nextFirstSteps } from "@/lib/first-steps-run";

const art={Football:"/counters/football.webp",Rocket:"/counters/rocket.webp",Bee:"/shelf/pet-bee.webp",Dinosaur:"/counters/dinosaur.webp"};
function PictureLabel({name}:{name:string}) {
  const src=pictures.includes(name as Picture) ? art[name as Picture] : null;
  return <>{src && <Image src={src} alt="" width={64} height={64} unoptimized className="h-16 w-16 object-contain"/>}{name}</>;
}

export default function FirstSteps() {
  const [{screen,save,silent},send]=useReducer(nextFirstSteps,FIRST_STEPS_START);
  const mode=screen.at;
  const model=screen.at==="pictures" ? null : screen.model;
  const busy=save==="busy";
  const lock=useRef(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const {panelOpen,speechSpeed}=useAccessibility();
  const q=model ? task(model) : null;
  const back=()=>{window.speechSynthesis?.cancel();send({type:"leave"});};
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
    if (!voice) {send({type:"no-voice"});return;}
    engine.cancel();
    const utterance=new SpeechSynthesisUtterance(line);
    utterance.voice=voice;
    utterance.rate=speechSpeed;
    utterance.onerror=event=>{if (!["interrupted","canceled"].includes(event.error)) send({type:"no-voice"});};
    engine.speak(utterance);
  }
  async function act(slot:Picture,choice?:string) {
    if (lock.current) return;
    lock.current=true;send({type:"saving"});window.speechSynthesis?.cancel();
    try {
      const result=await localSession(slot,choice && model ? {expected:model.sequence,choice,day:localDay()}:undefined);
      send(choice ? {type:"answered",model:result,lastInSession:result.index%sessionSize===0} : {type:"opened",model:result});
    } catch {
      send({type:"failed"});
    } finally {lock.current=false;}
  }
  const primary="btn-3d btn-3d-plum text-base w-full";
  const secondary="btn-3d btn-3d-card text-base min-w-14 min-h-14";
  return <div data-land="meadow" className="start-page flex min-h-screen flex-col items-center text-[var(--plum-900)]">
    <header className="flex min-h-16 w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4">
      {model ? <button className="min-h-14 font-semibold text-base" disabled={busy} onClick={back}>Stop for now</button>
        : <Link href="/" className="inline-flex min-h-14 items-center font-semibold text-base">Home</Link>}
      {mode==="open" && <button className={secondary} onClick={()=>{window.speechSynthesis?.cancel();send({type:"pause"});}}>Pause</button>}
      <ComfortButton quiet/>
    </header>
  <main className="relative z-10 w-full max-w-2xl px-4 pb-4"><div className="start-card flex w-full flex-col gap-4 rounded-3xl p-4 text-center sm:p-8">
    {mode==="done" || mode==="pause" || !model ? (
      <div className="mx-auto w-48 max-w-full">
        <MoyoScene place={!model?"porch":mode==="done"?"night":"garden"}>
          <MoyoStill pose={!model?"wave":"sleepy"} className="h-full w-auto"/>
        </MoyoScene>
      </div>
    ) : <MoyoStill pose={mode==="next"?"cheer":mode==="report"?"report":"think"} eager className="mx-auto h-28 w-28" />}
    <h1 tabIndex={-1} ref={heading} className="outline-none text-3xl font-semibold leading-relaxed">
      {!model ? "Pick your picture" : mode==="pause" ? "Take a break" : mode==="report" ? "Practice on this device" :
        mode==="done" ? "Done for today" : mode==="next" ? "Nice thinking!" : q?.prompt}
    </h1>
    {save==="failed" && <p role="alert">I could not check your save. Close other tabs, check storage, then open your picture again.</p>}
    {!model ? <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{pictures.map(p=>
        <button className={secondary+" flex-col"} key={p} disabled={busy} onClick={()=>act(p)}><PictureLabel name={p}/></button>)}</div>
      <p>Anyone on this device can open these.</p>
    </> : mode==="report" ? <>
      <p>{model.slot} has solved {model.independent} alone and {model.supported} with help on this device.</p>
      <p>Try this together. Put three objects on a table. Ask how many are there. Move them and count again.</p>
      <button className={primary} onClick={back}>Back to pictures</button>
    </> : mode==="done" ? <>
      <p>Rest anytime. Your picture will keep your place.</p>
      <button className={primary} onClick={back}>Back to pictures</button>
      <button className={secondary} onClick={()=>send({type:"report"})}>For grown ups</button>
    </> : mode!=="open" ? <button className={primary} onClick={()=>send({type:"carry-on"})}>{mode==="pause"?"Resume":"Next"}</button> :
    q && <>
      <p>{model.slot} · {model.index%sessionSize+1} of {sessionSize}</p>
      {q.count>0 && <div className="mx-auto grid grid-cols-5 gap-2" role="img" aria-label={q.count+" balls"}>
        {Array.from({length:q.count},(_,i)=><Image key={i} src="/counters/football.webp" alt="" width={44} height={44} unoptimized className="h-11 w-11 object-contain"/>)}</div>}
      <button className={secondary} onClick={()=>hear(q.prompt)}>Hear it</button>
      {silent && <p role="status">No local voice is ready. Ask someone to read with you.</p>}
      {model.needsHelp && <div role="status" className="grid justify-items-center gap-2 rounded-2xl bg-[var(--plum-100)] p-4">
        <p>Let us try together. Find this one.</p><PictureLabel name={q.correct}/></div>}
      <div className="grid grid-cols-2 gap-3">{q.choices.map(c=>
        <button className={secondary+" flex-col"} key={c} disabled={save!=="idle"} onClick={()=>act(model.slot,c)}>
          <PictureLabel name={c}/></button>)}</div>
    </>}
  </div></main>
  {!model && <LandFoot time="morning"/>}
  </div>;
}
