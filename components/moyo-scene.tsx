import Image from "next/image";
import type { ReactNode } from "react";
import type { roomIds } from "./places/worlds";

export type Place = (typeof roomIds)[number];

/** Rendered from Three geometry offline. Zero WebGL or animation on a lesson route. */
export function MoyoScene({ place, quiet = false, turned = false, children }: {
  place: Place;
  quiet?: boolean;
  turned?: boolean;
  children?: ReactNode;
}) {
  const alternate=["pitch","ridge","sky","library","lagoon"].includes(place);
  const suffix=turned && alternate?"-turn":"";
  return (
    <div aria-hidden="true" className="moyo-room pointer-events-none relative aspect-video w-full overflow-hidden rounded-2xl bg-[var(--plum-100)]">
      {!quiet && <Image unoptimized src={`/scenes/${place}${suffix}.webp`} alt="" width={640} height={360}
        className="place-still absolute inset-0 h-full w-full object-cover" />}
      {!quiet && !turned && alternate && <Image unoptimized src={`/scenes/${place}-turn.webp`} alt="" width={640} height={360}
        className="place-angle absolute inset-0 h-full w-full object-cover" />}
      {/* Align paws with the modelled contact shadow on the floor. */}
      <div className="absolute inset-x-0 bottom-[14%] flex h-[72%] items-end justify-center">
        {children}
      </div>
    </div>
  );
}
