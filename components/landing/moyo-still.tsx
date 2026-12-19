import Image from "next/image";
import type { Hat, Zone } from "./stage/moyo";

/** Hit regions in the original 600 by 800 frame. All hero hats share these anchors. */
export function stillZoneAt(x: number, y: number): Zone {
  const fromCentre = Math.abs(x - 300);
  if (fromCentre < 66 && Math.abs(y - 542) < 48) return "nose";
  if (fromCentre > 135 && y < 390) return "ear";
  if (y >= 710 && fromCentre > 35) return "foot";
  if (y >= 615) return "tummy";
  return "head";
}

/**
 * A photograph of the 3D Moyo, so she looks the same where she cannot move: small corners, and
 * devices without 3D. Feet touch the bottom edge. Made by scripts/moyo-stills.mjs.
 * Decorative: whatever she says or does must also be in text beside her.
 */
export function MoyoStill({ pose, hat = "none", className = "", eager = false }: {
  pose: "smile" | "cheer" | "sleepy";
  hat?: Hat;
  className?: string;
  eager?: boolean;
}) {
  return (
    <Image
      src={`/moyo/${hat === "none" ? pose : `${pose}-${hat}`}.webp`}
      alt=""
      width={600}
      height={800}
      unoptimized
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      className={`select-none object-cover object-bottom ${className}`}
    />
  );
}
