"use client";

import { useEffect, useRef } from "react";
import { useScene } from "@/components/landing/use-scene";
import { ChildMoyo } from "@/components/child-moyo";
import { MeadowBackdrop } from "@/components/meadow-moyo";
import { useMoyoCheer } from "@/components/use-moyo-cheer";
import type { Hat3D } from "@/lib/outfit";

const loadScene = () => import("@/components/hive/stage").then((m) => m.createHiveScene);

/** Tap her and she cheers. `cheers` counts the times something new was put on. */
export function MoyoMeadow({ hat, cheers }: { hat: Hat3D; cheers: number }) {
  const { boxRef, canvasRef, sceneRef, status } = useScene(loadScene);
  const dressed = useRef(false);
  const cheered = useRef(cheers);

  useEffect(() => {
    if (status !== "live") return;
    sceneRef.current?.setHat(hat, dressed.current);
    dressed.current = true;
  }, [status, hat, sceneRef]);

  useEffect(() => {
    if (cheered.current === cheers) return;
    cheered.current = cheers;
    sceneRef.current?.cheer();
  }, [cheers, sceneRef]);

  return (
    <div ref={boxRef} data-inview="false" className="absolute inset-0">
      <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 h-full w-full ${status === "live" ? "" : "invisible"}`} />
      {status === "live" ? (
        <button type="button" aria-label="Cheer with Moyo" onClick={() => sceneRef.current?.cheer()} className="absolute inset-0 rounded-3xl" />
      ) : (
        <StillMeadow cheers={cheers} />
      )}
    </div>
  );
}

/** Same scene and tap response for outfits without a model and devices without WebGL. */
export function StillMeadow({ cheers }: { cheers: number }) {
  const { cheering, cheer } = useMoyoCheer(cheers);

  return (
    <button type="button" aria-label="Cheer with Moyo" onClick={cheer} className="absolute inset-0 rounded-3xl">
      <MeadowBackdrop />
      <span className="absolute inset-x-0 bottom-[8%] flex justify-center">
        <ChildMoyo pose={cheering ? "cheer" : "smile"} size={240} />
      </span>
    </button>
  );
}
