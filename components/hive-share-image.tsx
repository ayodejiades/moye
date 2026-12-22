"use client";

import { useState } from "react";
import { canRun3D } from "@/components/landing/can-run-3d";
import { petFlies, wornPictures } from "@/components/dressed-moyo";
import type { Look } from "@/lib/try-on";

/** A phone's own share sheet is where "Save image" lives, and a plain download is easy to lose there. */
async function hand(blob: Blob): Promise<"saved" | "idle"> {
  const file = new File([blob], "moyo-hive.png", { type: "image/png" });
  if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return "idle"; // The phone says what it did.
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "idle";
      // Any other refusal: download it instead.
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "saved";
}

/**
 * Save the hive as a picture (features.md B7): the room, Moyo, and whatever she has on, as the page shows them.
 * It is drawn on this device. Nothing is uploaded.
 */
export function HiveShareImage({ look, flat }: { look: Look; flat: boolean }) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");

  async function save() {
    setStatus("saving");
    try {
      setStatus(await hand(await renderHiveImage(look, flat)));
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="flex flex-col items-center gap-2 sm:items-end">
      <button type="button" data-demo="save-hive-picture" onClick={save} disabled={status === "saving"} className="btn-3d btn-3d-card text-base">
        {status === "saving" ? "Making picture" : "Save picture"}
      </button>
      <p aria-live="polite" className="text-base text-[var(--fg-muted)] empty:hidden">
        {status === "saved" && "Saved to your downloads."}
        {status === "failed" && "This browser would not save the picture."}
      </p>
    </div>
  );
}

const SIDE = 1080;
const STRIP = 140;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("the picture could not be drawn"));
    img.src = src;
  });
}

/** The same 3D hive the page shows, or the same photographs of it where 3D is off. */
async function drawHive(ctx: CanvasRenderingContext2D, look: Look, flat: boolean): Promise<void> {
  if (!flat && canRun3D()) {
    try {
      const { snapshot } = await import("@/components/hive/fitting-stage");
      ctx.drawImage(snapshot(look, SIDE), 0, 0);
      return;
    } catch {
      // The photographs below always work.
    }
  }
  const pet = look.equippedPet;
  const [room, decor, friend, ...moyo] = await Promise.all([
    loadImage("/scenes/hive.webp"),
    look.equippedDecor ? loadImage(`/shelf/${look.equippedDecor}.webp`) : null,
    pet ? loadImage(`/shelf/${pet}.webp`) : null,
    loadImage("/moyo/cheer.webp"),
    ...wornPictures(look, "cheer").map(({ src }) => loadImage(src)),
  ]);
  const edge = room.naturalHeight;
  ctx.drawImage(room, (room.naturalWidth - edge) / 2, 0, edge, edge, 0, 0, SIDE, SIDE);
  if (decor) fit(ctx, decor, 40, 740, 240, 240);
  for (const layer of moyo) if (layer) ctx.drawImage(layer, 210, 90, 660, 880);
  if (friend) fit(ctx, friend, 830, pet && petFlies(pet) ? 420 : 780, 210, 200);
}

/** A square of the hive over a strip with its name. No child's name: a saved picture gets passed around. */
async function renderHiveImage(look: Look, flat: boolean): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = SIDE;
  canvas.height = SIDE + STRIP;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas is not available");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await drawHive(ctx, look, flat);

  // Fonts used for the words must be ready, or the canvas silently draws a fallback.
  if (document.fonts?.ready) await document.fonts.ready;
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";
  ctx.textBaseline = "middle";
  ctx.font = `700 52px ${family}`;
  ctx.fillStyle = "#2A1B4D";
  ctx.fillText("Moyo's hive", 48, SIDE + STRIP / 2);
  ctx.textAlign = "right";
  ctx.fillStyle = "#5B3A9E";
  ctx.fillText("moye", SIDE - 48, SIDE + STRIP / 2);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("the picture could not be saved"))), "image/png"),
  );
}

/** Whole picture inside the box, standing on its bottom edge. */
function fit(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  ctx.drawImage(img, x + (w - img.naturalWidth * k) / 2, y + h - img.naturalHeight * k, img.naturalWidth * k, img.naturalHeight * k);
}
