import Image from "next/image";
import type { Hat } from "./stage/moyin";

/**
 * A photograph of the 3D Moyin, so she looks the same where she cannot move: small corners, and
 * devices without 3D. Feet touch the bottom edge. Made by scripts/moyin-stills.mjs.
 * Decorative: whatever she says or does must also be in text beside her.
 */
export function MoyinStill({ pose, hat = "none", className = "", eager = false }: {
  pose: "smile" | "cheer" | "sleepy";
  hat?: Hat;
  className?: string;
  eager?: boolean;
}) {
  return (
    <Image
      src={`/moyin/${hat === "none" ? pose : `${pose}-${hat}`}.webp`}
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
