"use client";

import { useState } from "react";
import { useMoyeStore } from "@/lib/moye-store";
import type { Outfit } from "@/lib/outfit";
import { petFlies, wornPictures } from "@/components/dressed-moyo";
import { HoneyDropIcon } from "@/components/ui/svg-icons";

/**
 * Save the hive as a picture (features.md B7).
 *
 * The picture is put together from the same photographs of the 3D Moyo the app shows, in whatever
 * she is wearing, so what you save is what you see. It is
 * drawn on this device and handed to the browser as a download. Nothing is uploaded.
 */
export function HiveShareImage() {
  const { state } = useMoyeStore();
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");

  async function save() {
    setStatus("saving");
    try {
      const blob = await renderHiveImage(state);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "moyo-hive.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setStatus("saved");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        data-demo="save-hive-picture"
        onClick={save}
        disabled={status === "saving"}
        className="btn-3d btn-3d-card text-base gap-2"
      >
        <HoneyDropIcon size={16} />
        <span>{status === "saving" ? "Making picture" : "Save picture"}</span>
      </button>
      <p aria-live="polite" className="text-base -my-1 min-h-6 text-[var(--fg-muted)]">
        {status === "saved" && "Picture saved to this device."}
        {status === "failed" && "This browser would not save the picture. Everything else on this page still works."}
      </p>
    </div>
  );
}

type HiveState = Outfit & { honeyBalance: number; equippedDecor: string | null };

const SIZE = 640; // logical pixels, drawn at 2x for a sharp picture

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("the picture could not be drawn"));
    img.src = src;
  });
}

/** Draws the hive card: Moyo cheering in her outfit, her friend, the room piece and the honey. */
export async function renderHiveImage(state: HiveState): Promise<Blob> {
  const pet = state.equippedPet;
  const [decor, friend, ...moyo] = await Promise.all([
    state.equippedDecor ? loadImage(`/shelf/${state.equippedDecor}.webp`) : null,
    pet ? loadImage(`/shelf/${pet}.webp`) : null,
    loadImage("/moyo/cheer.webp"),
    ...wornPictures(state, "cheer").map(({ src }) => loadImage(src)),
  ]);

  // Fonts used for the words must be ready, or the canvas silently draws a fallback.
  if (document.fonts?.ready) await document.fonts.ready;
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";

  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = SIZE * scale;
  canvas.height = SIZE * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas is not available");
  ctx.scale(scale, scale);

  ctx.fillStyle = "#FBF8FF";
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, 24, 24, SIZE - 48, SIZE - 48, 32);
  ctx.fill();
  ctx.strokeStyle = "#D8CCE8";
  ctx.lineWidth = 4;
  roundRect(ctx, 24, 24, SIZE - 48, SIZE - 48, 32);
  ctx.stroke();

  if (decor) fit(ctx, decor, 60, 290, 130, 130);
  for (const layer of moyo) if (layer) ctx.drawImage(layer, 193, 74, 255, 340);
  if (friend) fit(ctx, friend, 446, pet && petFlies(pet) ? 190 : 320, 92, 92);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#2A1B4D";
  ctx.font = `700 36px ${family}`;
  // No child's name: a saved picture gets passed around.
  ctx.fillText("Moyo's hive", SIZE / 2, 470, SIZE - 120);

  ctx.fillStyle = "#594875";
  ctx.font = `500 26px ${family}`;
  ctx.fillText(`${state.honeyBalance} honey`, SIZE / 2, 520);

  ctx.fillStyle = "#5B3A9E";
  ctx.font = `700 22px ${family}`;
  ctx.fillText("moye", SIZE / 2, 580);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("the picture could not be saved"))), "image/png"),
  );
}

/** Whole picture inside the box, standing on its bottom edge. */
function fit(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  ctx.drawImage(img, x + (w - img.naturalWidth * k) / 2, y + h - img.naturalHeight * k, img.naturalWidth * k, img.naturalHeight * k);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
