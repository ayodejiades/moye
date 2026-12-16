"use client";

import { useEffect } from "react";
import { MoyinStill } from "@/components/landing/moyin-still";
import { useScene } from "@/components/landing/use-scene";

const loadScene = () => import("@/components/landing/stage/jar").then((m) => m.createJarScene);

/** Moyin asleep beside the jar. A full jar closes its lid and turns to night. */
export function DoneJar({ level }: { level: number }) {
  const { boxRef, canvasRef, sceneRef, status } = useScene(loadScene);

  useEffect(() => {
    if (status !== "live") return;
    sceneRef.current?.setLevel(level);
    if (level < 1) sceneRef.current?.setMood("asleep");
  }, [status, level, sceneRef]);

  return (
    <div ref={boxRef} aria-hidden="true" data-inview="false" className="relative h-96 w-full">
      <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${status === "live" ? "" : "invisible"}`} />
      {status !== "live" && (
        <span className="absolute inset-x-0 bottom-6 flex justify-center">
          <MoyinStill pose="sleepy" eager className="h-64 w-48" />
        </span>
      )}
    </div>
  );
}
