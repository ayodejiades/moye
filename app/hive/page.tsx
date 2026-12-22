"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AppHeader, HoneyCount } from "@/components/app-header";
import { FittingRoom } from "@/components/hive/fitting-room";
import { HiveShareImage } from "@/components/hive-share-image";
import { NeedsLearner } from "@/components/needs-learner";
import { HIVE_COSMETICS, type HiveCosmetic } from "@/lib/honey";
import { useMoyeStore } from "@/lib/moye-store";
import { preview, quote } from "@/lib/try-on";
import { commitWardrobe } from "@/lib/wardrobe";
import { CheckIcon, HoneyDropIcon } from "@/components/ui/svg-icons";

const SHELVES = [
  { id: "hat", label: "Hats" },
  { id: "glasses", label: "Glasses" },
  { id: "scarf", label: "Scarves" },
  { id: "pet", label: "Friends" },
  { id: "decor", label: "Room" },
  { id: "mine", label: "Mine" },
] as const;
type Shelf = (typeof SHELVES)[number]["id"];

/** Looking at the shelves, perhaps with word of what just happened, or trying one thing on. Never both, never saved. */
type Counter = { at: "looking"; notice: string } | { at: "trying"; profile: string; id: string };

/** The choice bar floats over the page on a tall screen and sits in the page on a short one. */
function focusQuietly(node: HTMLElement | null, bar: HTMLElement | null) {
  node?.focus({ preventScroll: bar ? getComputedStyle(bar).position === "fixed" : false });
}

/** One place to look at, try, buy, wear and put away Moyo's things. A tap only previews. */
function Hive() {
  const { state } = useMoyeStore();
  const [shelf, setShelf] = useState<Shelf>("hat");
  const [counter, setCounter] = useState<Counter>({ at: "looking", notice: "" });
  const [cheers, setCheers] = useState(0);
  const [flat, setFlat] = useState(false);
  const opener = useRef<HTMLButtonElement | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const barTitle = useRef<HTMLHeadingElement>(null);

  const offer = counter.at === "trying" ? quote(state, counter.id, counter.profile) : null;
  const look = preview(state, offer?.item);
  const wornNow: (string | null)[] = Object.values(preview(state, undefined));
  const items = shelf === "mine" ? HIVE_COSMETICS.filter((c) => state.ownedCosmetics.includes(c.id)) : HIVE_COSMETICS.filter((c) => c.category === shelf);

  function tryOn(item: HiveCosmetic, tile: HTMLButtonElement) {
    opener.current = tile;
    setCounter({ at: "trying", profile: state.currentProfileId, id: item.id });
    requestAnimationFrame(() => focusQuietly(barTitle.current, bar.current));
  }

  function close(message: string) {
    const fixed = bar.current;
    const preventScroll = fixed ? getComputedStyle(fixed).position === "fixed" : false;
    setCounter({ at: "looking", notice: message });
    requestAnimationFrame(() => opener.current?.focus({ preventScroll }));
  }

  function confirm() {
    if (counter.at !== "trying" || !offer || offer.action === "short") return;
    const result = commitWardrobe({ profileId: counter.profile, itemId: counter.id, action: offer.action, after: offer.after });
    if (result.status === "done") {
      if (result.action !== "remove") setCheers((n) => n + 1);
      close(`${result.action === "remove" ? "Put away" : "Now showing"} ${result.name}.`);
    } else if (result.status === "not-saved") {
      close("That did not save. No honey was used.");
    } else {
      close("Your hive changed. Choose the item again.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader>
        <HoneyCount amount={state.honeyBalance} />
      </AppHeader>

      <main className={`hive-page mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-4 sm:px-6 ${offer ? "hive-with-bar" : ""}`}>
        {/* The room stays put while the shelves scroll. Anything that must never slide under it goes after this grid. */}
        <div className="grid gap-x-10 gap-y-4 lg:grid-cols-2">
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-6 gap-y-1 lg:col-span-2">
          <h1 className="text-3xl font-bold">Moyo&apos;s hive</h1>
          {/* Up here it has room. On a wide screen no card moves when it comes and goes. */}
          <p role="status" className="text-lg font-semibold">
            {counter.at === "looking" ? counter.notice : ""}
          </p>
        </div>

        <section aria-label="Moyo" className="hive-stage flex min-w-0 flex-col gap-3 self-start">
          <FittingRoom look={look} cheers={cheers} flat={flat} onFlat={() => setFlat(true)} />
          <button type="button" aria-pressed={flat} onClick={() => setFlat(!flat)} className="min-h-11 text-base font-semibold text-[var(--plum-700)] hover:underline">
            {flat ? "Try the 3D view again" : "Use picture view"}
          </button>
        </section>

        {offer && (
          <div ref={bar} role="region" aria-label="Trying on" className="hive-bar">
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <h2 ref={barTitle} tabIndex={-1} className="text-lg font-bold outline-none">
                  {offer.item.name}
                </h2>
                <p className="text-base text-[var(--fg-muted)]">
                  {offer.action === "short"
                    ? `${offer.item.cost} honey. You need ${-offer.after} more. Trying it on is free.`
                    : offer.action === "buy"
                      ? `${offer.item.cost} honey. Trying it on is free.`
                      : "This one is yours."}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {offer.action !== "short" && (
                  <button type="button" data-demo="hive-confirm" onClick={confirm} className="btn-3d btn-3d-plum flex-1 text-base sm:flex-none">
                    {offer.action === "buy" ? `Use ${offer.cost} honey. Keep ${offer.after}` : offer.action === "wear" ? "Put on" : "Put away"}
                  </button>
                )}
                <button type="button" onClick={() => close("Nothing changed.")} className="btn-3d btn-3d-card flex-1 text-base sm:flex-none">
                  Cancel preview
                </button>
              </div>
            </div>
          </div>
        )}

        <section aria-labelledby="shelf-heading" className="flex min-w-0 flex-col gap-4">
          <h2 id="shelf-heading" className="sr-only">
            Choose something to try
          </h2>
          <div role="group" aria-label="Shelves" className="grid grid-cols-3 gap-3">
            {SHELVES.map((s) => (
              <button key={s.id} type="button" aria-pressed={shelf === s.id} onClick={() => setShelf(s.id)} className={`btn-3d btn-3d-card text-base ${shelf === s.id ? "selected" : ""}`}>
                {s.label}
              </button>
            ))}
          </div>
          {items.length === 0 ? (
            <p className="text-lg">Nothing here yet.</p>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
              {items.map((item) => {
                const owned = state.ownedCosmetics.includes(item.id);
                const on = wornNow.includes(item.id);
                const trying = offer?.item.id === item.id;
                return (
                  <li key={item.id} className="flex">
                    <button
                      type="button"
                      data-demo={owned ? "owned" : item.id === "hat-cozy-beanie" ? "buy-hat" : undefined}
                      aria-pressed={trying}
                      onClick={(e) => tryOn(item, e.currentTarget)}
                      className={`btn-3d btn-3d-card h-auto min-h-40 w-full flex-col justify-start! gap-2 text-center text-base ${trying ? "selected" : ""}`}
                    >
                      {on && (
                        <span className="absolute right-2 top-2 text-[var(--teal-700)]">
                          <CheckIcon size={24} />
                        </span>
                      )}
                      {/* A photograph of the very thing she puts on. scripts/place-stills.mjs shelf */}
                      <span className="flex h-20 w-20 shrink-0 items-center justify-center">
                        <Image src={`/shelf/${item.id}.webp`} alt="" width={160} height={160} unoptimized className="max-h-full w-auto max-w-full object-contain" />
                      </span>
                      <span className="max-w-full break-words leading-tight">{item.name}</span>
                      {owned ? (
                        <span className="mt-auto font-normal text-[var(--fg-muted)]">{on ? "Wearing" : "Yours"}</span>
                      ) : (
                        <span className="mt-auto inline-flex items-center gap-1 text-[var(--honey-700)]">
                          <HoneyDropIcon size={16} />
                          {item.cost} honey
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        </div>

        {/* Drawn on this device, never uploaded (features.md B7). It shows what is on screen, things being tried on too. */}
        <section aria-labelledby="picture-heading" className="flex flex-col items-center gap-4 rounded-3xl bg-[var(--plum-100)] p-4 text-center sm:flex-row sm:justify-between sm:px-6 sm:text-left">
          <div>
          <h2 id="picture-heading" className="text-xl font-bold">
            Keep a picture
          </h2>
          <p className="text-base text-[var(--fg-muted)]">Stays on this device.</p>
          </div>
          <HiveShareImage look={look} flat={flat} />
        </section>
      </main>
    </div>
  );
}

export default function HivePage() {
  return (
    <NeedsLearner>
      <Hive />
    </NeedsLearner>
  );
}
