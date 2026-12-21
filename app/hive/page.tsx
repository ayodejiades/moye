"use client";

import { useRef, useState, type ComponentType } from "react";
import { AppHeader, HoneyCount } from "@/components/app-header";
import { FittingRoom } from "@/components/hive/fitting-room";
import { HiveShareImage } from "@/components/hive-share-image";
import { NeedsLearner } from "@/components/needs-learner";
import { HIVE_COSMETICS, type HiveCosmetic } from "@/lib/honey";
import { useMoyeStore } from "@/lib/moye-store";
import { preview, quote } from "@/lib/try-on";
import { commitWardrobe } from "@/lib/wardrobe";
import {
  AcornHatIcon,
  AviatorGlassesIcon,
  BeanieIcon,
  BeeIcon,
  BookshelfIcon,
  CheckIcon,
  CushionNookIcon,
  ExplorerHatIcon,
  FireflyIcon,
  FlowerCrownIcon,
  GoldenScarfIcon,
  HologramGlobeIcon,
  HoneycombLampIcon,
  HoneyCrownIcon,
  HoneyDropIcon,
  LadybugIcon,
  LeafCowlIcon,
  ReadingGlassesIcon,
  ScarfIcon,
  SnailIcon,
  StarCapeIcon,
  StarGlassesIcon,
  SunglassesIcon,
  WizardHatIcon,
} from "@/components/ui/svg-icons";

const SHELVES = [
  { id: "hat", label: "Hats" },
  { id: "glasses", label: "Glasses" },
  { id: "scarf", label: "Scarves" },
  { id: "pet", label: "Friends" },
  { id: "decor", label: "Room" },
  { id: "mine", label: "Mine" },
] as const;
type Shelf = (typeof SHELVES)[number]["id"];

const ICONS: Record<string, ComponentType<{ size?: number }>> = {
  "hat-acorn": AcornHatIcon,
  "hat-honey-crown": HoneyCrownIcon,
  "hat-safari": ExplorerHatIcon,
  "hat-flower-wreath": FlowerCrownIcon,
  "hat-cozy-beanie": BeanieIcon,
  "hat-star-wizard": WizardHatIcon,
  "glasses-reading": ReadingGlassesIcon,
  "glasses-star": StarGlassesIcon,
  "glasses-sunglasses": SunglassesIcon,
  "glasses-aviator": AviatorGlassesIcon,
  "scarf-teal": ScarfIcon,
  "scarf-honey-stripe": GoldenScarfIcon,
  "scarf-star-cape": StarCapeIcon,
  "scarf-leaf-cowl": LeafCowlIcon,
  "pet-bee": BeeIcon,
  "pet-ladybug": LadybugIcon,
  "pet-firefly": FireflyIcon,
  "pet-snail": SnailIcon,
  "decor-honeycomb-lamp": HoneycombLampIcon,
  "decor-hologram-globe": HologramGlobeIcon,
  "decor-cushion-pile": CushionNookIcon,
  "decor-bookshelf": BookshelfIcon,
};

/** The choice bar floats over the page on a tall screen and sits in the page on a short one. */
function focusQuietly(node: HTMLElement | null, bar: HTMLElement | null) {
  node?.focus({ preventScroll: bar ? getComputedStyle(bar).position === "fixed" : false });
}

/** One place to look at, try, buy, wear and put away Moyo's things. A tap only previews. */
function Hive() {
  const { state } = useMoyeStore();
  const [shelf, setShelf] = useState<Shelf>("hat");
  /** The item being tried on, and whose hive it was when they tapped it. Never saved. */
  const [pending, setPending] = useState<{ profile: string; id: string } | null>(null);
  const [notice, setNotice] = useState("");
  const [cheers, setCheers] = useState(0);
  const [flat, setFlat] = useState(false);
  const opener = useRef<HTMLButtonElement | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const barTitle = useRef<HTMLHeadingElement>(null);

  const offer = pending && quote(state, pending.id, pending.profile);
  const look = preview(state, offer?.item);
  const wornNow: (string | null)[] = Object.values(preview(state, undefined));
  const items = shelf === "mine" ? HIVE_COSMETICS.filter((c) => state.ownedCosmetics.includes(c.id)) : HIVE_COSMETICS.filter((c) => c.category === shelf);

  function tryOn(item: HiveCosmetic, tile: HTMLButtonElement) {
    opener.current = tile;
    setNotice("");
    setPending({ profile: state.currentProfileId, id: item.id });
    requestAnimationFrame(() => focusQuietly(barTitle.current, bar.current));
  }

  function close(message: string) {
    const fixed = bar.current;
    const preventScroll = fixed ? getComputedStyle(fixed).position === "fixed" : false;
    setPending(null);
    setNotice(message);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll }));
  }

  function confirm() {
    if (!offer || !pending || offer.action === "short") return;
    const result = commitWardrobe({ profileId: pending.profile, itemId: pending.id, action: offer.action, after: offer.after });
    if (result.status === "done") {
      if (result.action !== "remove") setCheers((n) => n + 1);
      close(`${result.action === "remove" ? "Put away" : "Now showing"} ${result.name}. You have ${result.balance} honey.`);
    } else if (result.status === "not-saved") {
      close("This device could not save that, so nothing changed and no honey was used.");
    } else {
      close("Your hive changed. Choose the item again.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader>
        <HoneyCount amount={state.honeyBalance} />
      </AppHeader>

      <main className={`hive-page mx-auto grid w-full max-w-5xl gap-x-10 gap-y-4 px-4 py-4 sm:px-6 lg:grid-cols-2 ${offer ? "hive-with-bar" : ""}`}>
        <h1 className="text-3xl font-bold lg:col-span-2">Moyo&apos;s hive</h1>

        <section aria-label="Moyo" className="hive-stage flex min-w-0 flex-col gap-3 self-start">
          <FittingRoom look={look} cheers={cheers} flat={flat} onFlat={() => setFlat(true)} />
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
          <div role="group" aria-label="Shelves" className="grid grid-cols-3 gap-2">
            {SHELVES.map((s) => (
              <button key={s.id} type="button" aria-pressed={shelf === s.id} onClick={() => setShelf(s.id)} className={`btn-3d btn-3d-card text-base ${shelf === s.id ? "selected" : ""}`}>
                {s.label}
              </button>
            ))}
          </div>
          <p role="status" className="-my-2 min-h-6 text-base font-semibold">
            {notice}
          </p>

          {items.length === 0 ? (
            <p className="text-lg">Nothing here yet. Things you get with honey are kept on this shelf.</p>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
              {items.map((item) => {
                const owned = state.ownedCosmetics.includes(item.id);
                const on = wornNow.includes(item.id);
                const trying = offer?.item.id === item.id;
                const Icon = ICONS[item.id] ?? HoneyDropIcon;
                return (
                  <li key={item.id} className="flex">
                    <button
                      type="button"
                      data-demo={owned ? "owned" : item.id === "hat-cozy-beanie" ? "buy-hat" : undefined}
                      aria-pressed={trying}
                      onClick={(e) => tryOn(item, e.currentTarget)}
                      className={`btn-3d btn-3d-card h-auto min-h-40 w-full flex-col gap-2 text-center text-base ${trying ? "selected" : ""}`}
                    >
                      {on && (
                        <span className="absolute right-2 top-2 text-[var(--teal-700)]">
                          <CheckIcon size={24} />
                        </span>
                      )}
                      <span className="flex h-16 w-16 shrink-0 items-center justify-center">
                        <Icon size={64} />
                      </span>
                      <span className="max-w-full break-words leading-tight">{item.name}</span>
                      {owned ? (
                        <span className="font-normal text-[var(--fg-muted)]">{on ? "Wearing" : "Yours"}</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[var(--honey-700)]">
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

        {/* Drawn on this device, never uploaded (features.md B7). Shows what Moyo owns and wears, never a preview. */}
        <section aria-labelledby="picture-heading" className="flex flex-col items-center gap-2 rounded-3xl bg-[var(--plum-100)] p-4 text-center lg:col-span-2">
          <h2 id="picture-heading" className="text-xl font-bold">
            Keep a picture
          </h2>
          <p className="text-base text-[var(--fg-muted)]">Moyo in her own outfit, saved to this device only.</p>
          <HiveShareImage />
          <button type="button" aria-pressed={flat} onClick={() => setFlat(!flat)} className="min-h-11 text-base font-semibold text-[var(--plum-700)] hover:underline">
            {flat ? "Try the 3D view again" : "Use picture view"}
          </button>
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
