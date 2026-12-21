import Image from "next/image";
import { MoyoStill } from "@/components/landing/moyo-still";
import type { Outfit } from "@/lib/outfit";

/** The poses every hat, scarf and pair of glasses was photographed in (scripts/moyo-acts.mjs). */
export const DRESSED_POSES = ["smile", "cheer", "sleepy", "think", "wave", "read"] as const;
export type DressedPose = (typeof DRESSED_POSES)[number];

/** Pictures to lay over that pose, in order. Each is the same size as the pose and clear everywhere else. */
export const wornPictures = (look: Outfit, pose: DressedPose) =>
  [look.equippedScarf, look.equippedGlasses, look.equippedHat].filter((id) => id !== null).map((id) => ({ id, src: `/moyo/worn/${id}-${pose}.webp` }));

/** Bees and fireflies hover by her cheek. Snails and ladybirds stay on the ground. */
export const petFlies = (pet: string) => pet === "pet-bee" || pet === "pet-firefly";

/** Moyo in everything the child chose, in any pose, with no 3D running. Give it a height. Decorative. */
export function DressedMoyo({ look, pose, idle = false }: { look: Outfit; pose: DressedPose; idle?: boolean }) {
  const layer = "absolute inset-0 h-full w-full select-none";
  return (
    <span data-pose={pose} className={`relative block aspect-[3/4] h-full ${idle ? "moyo-head" : ""}`}>
      <MoyoStill pose={pose} eager className="h-full w-full" />
      {idle && <span className="moyo-eyes absolute inset-0"><MoyoStill pose="blink" eager className="h-full w-full" /></span>}
      {wornPictures(look, pose).map(({ id, src }) => (
        <Image key={id} data-cosmetic={id} src={src} alt="" width={450} height={600} unoptimized draggable={false} loading="eager" className={layer} />
      ))}
      {look.equippedPet && (
        <Image data-cosmetic={look.equippedPet} src={`/shelf/${look.equippedPet}.webp`} alt="" width={320} height={320} unoptimized draggable={false} loading="eager"
          className={`absolute -right-[16%] h-auto w-[32%] select-none ${petFlies(look.equippedPet) ? "bottom-[42%]" : "bottom-0"}`} />
      )}
    </span>
  );
}
