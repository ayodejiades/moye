import Image from "next/image";
import type { Hat } from "./stage/moyo";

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
