"use client";

import { useEffect, useRef, useState } from "react";
import { useAccessibility } from "@/lib/accessibility-context";
import { canRun3D } from "./can-run-3d";
import type { SceneHandle } from "@/components/landing/stage/base";

/** A scene is in exactly one of these. "drawn" is the flat picture, for devices that cannot run 3D. */
export type SceneStatus = "loading" | "live" | "drawn";

type Create<T> = (canvas: HTMLCanvasElement, onLost: () => void) => T;

/**
 * Runs a 3D scene in a canvas: loads it just before it scrolls into view, sizes it, pauses it
 * off screen, and follows Calm Motion. `load` must be defined outside the component.
 */
export function useScene<T extends SceneHandle>(load: () => Promise<Create<T>>) {
  const { reducedMotion } = useAccessibility();
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<T | null>(null);
  const [status, setStatus] = useState<SceneStatus>("loading");

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas || !("IntersectionObserver" in window)) return;
    if (!canRun3D()) return; // "loading" already shows the drawing.
    let gone = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        load()
          .then((create) => {
            if (gone) return;
            sceneRef.current = create(canvas, () => setStatus("drawn"));
            setStatus("live");
          })
          .catch(() => setStatus("drawn"));
      },
      { rootMargin: "500px" },
    );
    io.observe(box);
    return () => {
      gone = true;
      io.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [load]);

  useEffect(() => {
    const box = boxRef.current;
    const scene = sceneRef.current;
    if (!box || !scene || status !== "live") return;

    const ro = new ResizeObserver(() => scene.resize(box.clientWidth, box.clientHeight));
    ro.observe(box);

    let seen = true;
    const pause = () => scene.setActive(seen && !document.hidden);
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      pause();
    });
    io.observe(box);
    document.addEventListener("visibilitychange", pause);

    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const calm = () => scene.setCalm(reducedMotion || query.matches);
    calm();
    query.addEventListener("change", calm);
    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", pause);
      query.removeEventListener("change", calm);
    };
  }, [status, reducedMotion]);

  return { boxRef, canvasRef, sceneRef, status };
}
