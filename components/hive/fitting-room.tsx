"use client";

import { useEffect, useRef, useState } from "react";
import { canRun3D } from "@/components/landing/can-run-3d";
import { MoyoMascot } from "@/components/moyo-mascot";
import { BookshelfIcon, CushionNookIcon, HoneycombLampIcon, HologramGlobeIcon } from "@/components/ui/svg-icons";
import { useMoyoCheer } from "@/components/use-moyo-cheer";
import { useAccessibility } from "@/lib/accessibility-context";
import { frameGate, sceneQuality } from "@/lib/scene-budget";
import type { Look } from "@/lib/try-on";
import type { studio } from "@/components/hive/fitting-stage";

const DECOR = {
  "decor-bookshelf": BookshelfIcon,
  "decor-cushion-pile": CushionNookIcon,
  "decor-honeycomb-lamp": HoneycombLampIcon,
  "decor-hologram-globe": HologramGlobeIcon,
};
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
  const [live, setLive] = useState(false);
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

    let gone = false;
    let visible = false;
    let loading = false;
    let api: ReturnType<typeof studio> | undefined;
    const lost = () => {
      if (gone) return;
      setLive(false);
      giveUp.current();
    };
    const scheduler = frameGate(
      (cb) => requestAnimationFrame(cb),
      (id) => cancelAnimationFrame(id),
      () => {
        if (!api || gone || !visible || document.hidden) return;
        const now = latest.current;
        try {
          api.draw(now.look, ANGLES[now.view], now.cheering);
          setLive(true);
        } catch {
          lost();
        }
      },
    );
    scheduler.show(false);
    frames.current = scheduler;
    const reconcile = () => {
      const allowed = visible && !document.hidden && !gone;
      scheduler.show(allowed);
      if (!allowed || loading || api) return;
      loading = true;
      import("@/components/hive/fitting-stage")
        .then(({ studio }) => {
          loading = false;
          if (gone || !visible || document.hidden) return;
          api = studio(canvas, quality);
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
      gone = true;
      frames.current = null;
      scheduler.dispose();
      watch.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", reconcile);
      canvas.removeEventListener("webglcontextlost", lost);
      media.removeEventListener("change", lost);
      api?.dispose();
    };
  }, [flat, reducedMotion]);

  const show = live && !flat && !reducedMotion;
  const Decor = DECOR[look.equippedDecor as keyof typeof DECOR];
  return (
    <>
      <div
        className="hive-stage-frame relative w-full overflow-hidden rounded-3xl bg-[var(--plum-100)] bg-cover bg-center"
        style={{ backgroundImage: show ? "none" : "url(/scenes/hive.webp)" }}
      >
        <div aria-hidden="true">
          {!show && (
            <div className="absolute inset-0 flex items-end justify-center pb-4">
              <MoyoMascot
                size={184}
                pose={cheering ? "cheer" : "smile"}
                hat={look.equippedHat}
                scarf={look.equippedScarf}
                glasses={look.equippedGlasses}
                pet={look.equippedPet}
              />
              {Decor && (
                <span className="absolute bottom-4 left-4">
                  <Decor size={64} />
                </span>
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
        <p className="text-base text-[var(--fg-muted)]">Picture view. You can still try everything.</p>
      )}
    </>
  );
}
