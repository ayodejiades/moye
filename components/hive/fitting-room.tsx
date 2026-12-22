"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { canRun3D } from "@/components/landing/can-run-3d";
import { DressedMoyo } from "@/components/dressed-moyo";
import { useMoyoCheer } from "@/components/use-moyo-cheer";
import { useAccessibility } from "@/lib/accessibility-context";
import { frameGate, sceneQuality } from "@/lib/scene-budget";
import type { Look } from "@/lib/try-on";
import type { studio } from "@/components/hive/fitting-stage";

const ANGLES = [-0.58, 0, 0.58];
const VIEWS = ["Left", "Front", "Right"];

/**
 * Moyo on her turntable. It draws once when the outfit, the angle, the size or the cheer changes and is
 * still the rest of the time. Anything that stops 3D (no graphics chip, reduced motion, data saver, a lost
 * context, slow frames) shows a picture of the same outfit instead. The outfit lives in the page, not here.
 */
export function FittingRoom({ look, cheers, flat, onFlat }: { look: Look; cheers: number; flat: boolean; onFlat: () => void }) {
  const { reducedMotion } = useAccessibility();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState(1);
  /** What is on screen. It is only "3d" while a drawn canvas is really there. */
  const [shown, setShown] = useState<"picture" | "3d">("picture");
  const { cheering, cheer } = useMoyoCheer(cheers);
  const latest = useRef({ look, view, cheering });
  const frames = useRef<ReturnType<typeof frameGate> | null>(null);
  const giveUp = useRef(onFlat);

  useEffect(() => {
    giveUp.current = onFlat;
  }, [onFlat]);

  useEffect(() => {
    latest.current = { look, view, cheering };
    frames.current?.invalidate();
  }, [look, view, cheering]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const quality = sceneQuality(reducedMotion || media.matches, Boolean(nav.connection?.saveData), nav.deviceMemory, nav.hardwareConcurrency);
    if (!canvas || flat || quality === "picture" || !("ResizeObserver" in window) || !("IntersectionObserver" in window) || !canRun3D()) return;

    let visible = false;
    /** The 3D room is in exactly one of these. "gone" is final. */
    let room: { at: "waiting" | "loading" | "gone" } | { at: "ready"; api: ReturnType<typeof studio> } = { at: "waiting" };
    const inSight = () => visible && !document.hidden;
    const lost = () => {
      if (room.at === "gone") return;
      setShown("picture");
      giveUp.current();
    };
    const scheduler = frameGate(
      (cb) => requestAnimationFrame(cb),
      (id) => cancelAnimationFrame(id),
      () => {
        if (room.at !== "ready" || !inSight()) return;
        const now = latest.current;
        try {
          room.api.draw(now.look, ANGLES[now.view], now.cheering);
          setShown("3d");
        } catch {
          lost();
        }
      },
    );
    scheduler.show(false);
    frames.current = scheduler;
    const reconcile = () => {
      scheduler.show(inSight());
      if (!inSight() || room.at !== "waiting") return;
      room = { at: "loading" };
      import("@/components/hive/fitting-stage")
        .then(({ studio }) => {
          if (room.at !== "loading") return;
          // Scrolled away meanwhile: wait to be seen again.
          if (!inSight()) {
            room = { at: "waiting" };
            return;
          }
          room = { at: "ready", api: studio(canvas, quality) };
          scheduler.invalidate();
        })
        .catch(lost);
    };
    const watch = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      reconcile();
    });
    watch.observe(canvas);
    const resize = new ResizeObserver(scheduler.invalidate);
    resize.observe(canvas);
    document.addEventListener("visibilitychange", reconcile);
    canvas.addEventListener("webglcontextlost", lost);
    media.addEventListener("change", lost);
    return () => {
      if (room.at === "ready") room.api.dispose();
      room = { at: "gone" };
      setShown("picture");
      frames.current = null;
      scheduler.dispose();
      watch.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", reconcile);
      canvas.removeEventListener("webglcontextlost", lost);
      media.removeEventListener("change", lost);
    };
  }, [flat, reducedMotion]);

  const show = shown === "3d" && !flat && !reducedMotion;
  return (
    <>
      <div
        className="hive-stage-frame relative w-full overflow-hidden rounded-3xl bg-[var(--plum-100)] bg-cover bg-center"
        style={{ backgroundImage: show ? "none" : "url(/scenes/hive.webp)" }}
      >
        <div aria-hidden="true">
          {!show && (
            <div className="absolute inset-0 flex items-end justify-center pb-[4%]">
              {/* As big as she is in 3D, sitting on the rug. */}
              <span className="block h-[86%]">
                <DressedMoyo look={look} pose={cheering ? "cheer" : "smile"} />
              </span>
              {look.equippedDecor && (
                <Image data-cosmetic={look.equippedDecor} src={`/shelf/${look.equippedDecor}.webp`} alt="" width={320} height={320} unoptimized className="absolute bottom-[6%] left-[4%] h-[24%] w-auto" />
              )}
            </div>
          )}
          <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${show ? "" : "invisible"}`} />
        </div>
        <button type="button" aria-label="Cheer with Moyo" onClick={cheer} className="absolute inset-0 rounded-3xl" />
      </div>
      {show ? (
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="View Moyo">
          {VIEWS.map((name, i) => (
            <button key={name} type="button" aria-pressed={view === i} onClick={() => setView(i)} className={`btn-3d btn-3d-card text-base ${view === i ? "selected" : ""}`}>
              {name}
            </button>
          ))}
        </div>
      ) : (
        <p className="sr-only">Picture view</p>
      )}
    </>
  );
}
