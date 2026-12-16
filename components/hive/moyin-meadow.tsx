"use client";

import { useEffect, useRef } from "react";
import { useScene } from "@/components/landing/use-scene";
import { ChildMoyin } from "@/components/child-moyin";
import type { Hat3D } from "@/lib/outfit";

const loadScene = () => import("@/components/hive/stage").then((m) => m.createHiveScene);

/** Tap her and she cheers. `cheers` counts the times something new was put on. */
export function MoyinMeadow({ hat, cheers }: { hat: Hat3D; cheers: number }) {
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
    <button type="button" aria-label="Cheer with Moyin" onClick={() => sceneRef.current?.cheer()} className="absolute inset-0 rounded-3xl">
      <div ref={boxRef} aria-hidden="true" data-inview="false" className="absolute inset-0">
        <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${status === "live" ? "" : "invisible"}`} />
        {status !== "live" && (
          <span className="absolute inset-x-0 bottom-4 flex justify-center">
            <ChildMoyin pose="cheer" size={240} />
          </span>
        )}
      </div>
    </button>
  );
}
