import Image from "next/image";
import { pictures, type Picture, type Show } from "@/lib/first-pack";

const SLOTS: Record<Picture, string> = { Football: "/counters/football.webp", Rocket: "/counters/rocket.webp", Bee: "/shelf/pet-bee.webp", Dinosaur: "/counters/dinosaur.webp" };
const fileOf = (name: string) => (pictures.includes(name as Picture) ? SLOTS[name as Picture] : name === "star" ? "/counters/star.webp" : name === "snail" ? "/shelf/pet-snail.webp" : `/words/${name}.webp`);

const Art = ({ src, className }: { src: string; className: string }) => <Image src={src} alt="" width={130} height={130} unoptimized draggable={false} className={`object-contain ${className}`} />;

/** One thing a child can name. "Sat" is shown by Moyo, who sat on a stool. */
export function WordPicture({ name, size = "h-20 w-20" }: { name: string; size?: string }) {
  if (name !== "sat") return <Art src={fileOf(name)} className={size} />;
  return (
    <span className={`relative inline-block ${size}`}>
      <Art src="/words/stool.webp" className="absolute inset-x-0 bottom-0 mx-auto h-1/2 w-3/4" />
      <Art src="/moyo/smile.webp" className="absolute inset-x-0 top-0 mx-auto h-2/3 w-2/3" />
    </span>
  );
}

/** The child's own picture, over and over, in rows of five. Those that went away are pale. Numbers show after a miss. */
function Row({ slot, count, gone = 0, from = 0, numbered }: { slot: Picture; count: number; gone?: number; from?: number; numbered: boolean }) {
  return (
    <span className="grid gap-1 rounded-2xl bg-[var(--plum-100)] p-2" style={{ gridTemplateColumns: `repeat(${Math.min(5, count)}, auto)` }}>
      {Array.from({ length: count }, (_, i) => {
        const away = i >= count - gone;
        return (
          <span key={i} data-thing={away ? "gone" : "here"} className={`relative h-11 w-11 sm:h-14 sm:w-14 ${away ? "opacity-30 grayscale" : ""}`}>
            <Art src={SLOTS[slot]} className="h-full w-full" />
            {numbered && !away && (
              <span className="absolute -bottom-1 right-0 flex h-6 min-w-6 items-center justify-center rounded-md bg-[var(--plum-900)] px-1 text-base font-bold leading-none text-white">{from + i + 1}</span>
            )}
          </span>
        );
      })}
    </span>
  );
}

const things = (n: number) => `${n} ${n === 1 ? "thing" : "things"}`;

/** What the question is about, drawn. */
export function QuestionPicture({ show, slot, helping }: { show: Show; slot: Picture; helping: boolean }) {
  switch (show.kind) {
    case "nothing":
      return null;
    case "word":
      return <p data-word className="text-6xl font-semibold leading-none">{show.word}</p>;
    case "picture":
      return <WordPicture name={show.word} size="h-28 w-28" />;
    case "count":
      return <div role="img" aria-label={things(show.count)} className="flex justify-center"><Row slot={slot} count={show.count} numbered={helping} /></div>;
    case "add":
      return (
        <div role="img" aria-label={`${things(show.from)}, and ${show.more} more`} className="flex flex-wrap items-center justify-center gap-3">
          <Row slot={slot} count={show.from} numbered={helping} />
          <Row slot={slot} count={show.more} from={show.from} numbered={helping} />
        </div>
      );
    case "take":
      return <div role="img" aria-label={`${things(show.from)}, ${show.gone} gone away`} className="flex justify-center"><Row slot={slot} count={show.from} gone={show.gone} numbered={helping} /></div>;
  }
}
