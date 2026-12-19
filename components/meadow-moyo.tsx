import Image from "next/image";
import { MoyoStill } from "@/components/landing/moyo-still";

export function MeadowBackdrop() {
  return (
    <Image
      src="/moyo/meadow.webp"
      alt=""
      width={1400}
      height={640}
      unoptimized
      loading="eager"
      draggable={false}
      className="absolute inset-0 h-full w-full select-none object-cover object-bottom"
    />
  );
}

/**
 * Moyo standing in the landing page's meadow, in a window of its sky. A picture only,
 * above the question, so it is never behind a word or a field.
 */
export function MeadowMoyo({ pose }: { pose: "smile" | "cheer" }) {
  return (
    <div aria-hidden="true" data-pose={pose} className="relative aspect-[1400/600] w-full overflow-hidden rounded-3xl bg-[#DDF1F3]">
      <MeadowBackdrop />
      <MoyoStill pose={pose} eager className="absolute bottom-[6%] left-1/2 h-[82%] w-auto -translate-x-1/2" />
    </div>
  );
}
