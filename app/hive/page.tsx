"use client";

import { useState, type ComponentType } from "react";
import { AppHeader, HoneyCount } from "@/components/app-header";
import { ChildMoyin } from "@/components/child-moyin";
import { HiveShareImage } from "@/components/hive-share-image";
import { MoyinMeadow } from "@/components/hive/moyin-meadow";
import { HIVE_COSMETICS, type HiveCosmetic } from "@/lib/honey";
import { useMoyeStore } from "@/lib/moye-store";
import { canShowIn3D, hatIn3D } from "@/lib/outfit";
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

const CATEGORIES = [
  { id: "all", label: "Everything" },
  { id: "hat", label: "Hats" },
  { id: "glasses", label: "Glasses" },
  { id: "scarf", label: "Scarves" },
  { id: "pet", label: "Friends" },
  { id: "decor", label: "Room" },
] as const;
type CategoryId = (typeof CATEGORIES)[number]["id"];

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

/** Where each piece of room decor stands in the picture. */
const DECOR_PLACE: Record<string, string> = {
  "decor-honeycomb-lamp": "bottom-3 left-4",
  "decor-cushion-pile": "bottom-3 left-4",
  "decor-hologram-globe": "top-3 right-4",
  "decor-bookshelf": "bottom-3 right-4",
};

export default function HivePage() {
  const { state, buyAndEquipCosmetic, toggleEquipCosmetic } = useMoyeStore();
  const [category, setCategory] = useState<CategoryId>("all");
  /** The tile waiting for a second tap, so honey is never spent by accident. */
  const [asking, setAsking] = useState<string | null>(null);
  const [cheers, setCheers] = useState(0);

  const worn = [state.equippedHat, state.equippedGlasses, state.equippedScarf, state.equippedPet, state.equippedDecor];
  const Decor = state.equippedDecor ? ICONS[state.equippedDecor] : null;

  function tap(item: HiveCosmetic) {
    if (state.ownedCosmetics.includes(item.id)) {
      setAsking(null);
      if (!worn.includes(item.id)) setCheers((n) => n + 1);
      toggleEquipCosmetic(item.id, item.category);
    } else if (state.honeyBalance < item.cost || asking !== item.id) {
      setAsking(item.id);
    } else {
      setAsking(null);
      setCheers((n) => n + 1);
      buyAndEquipCosmetic(item.id, item.cost, item.category);
    }
  }

  const asked = HIVE_COSMETICS.find((c) => c.id === asking);
  const items = category === "all" ? HIVE_COSMETICS : HIVE_COSMETICS.filter((c) => c.category === category);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader>
        <HoneyCount amount={state.honeyBalance} />
      </AppHeader>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 sm:px-6 py-6">
        <h1 className="sr-only">Moyin&apos;s hive</h1>

        {/* The sky colour of the meadow scene, so the canvas has no edge. */}
        <div className="relative h-[50vh] min-h-80 max-h-[480px] overflow-hidden rounded-3xl bg-[#DDF1F3]">
          {canShowIn3D(state) ? (
            <MoyinMeadow hat={hatIn3D(state.equippedHat)} cheers={cheers} />
          ) : (
            <span className="absolute inset-x-0 bottom-4 flex justify-center">
              <ChildMoyin pose="cheer" size={240} />
            </span>
          )}
          {Decor && (
            <span aria-hidden="true" className={`pointer-events-none absolute ${DECOR_PLACE[state.equippedDecor!]}`}>
              <Decor size={64} />
            </span>
          )}
        </div>

        <section aria-labelledby="shop-heading" className="flex flex-col gap-4">
          <h2 id="shop-heading" className="text-2xl font-bold">
            Dress up Moyin
          </h2>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={category === c.id}
                onClick={() => setCategory(c.id)}
                className={`btn-3d btn-3d-card btn-3d-header ${category === c.id ? "selected" : ""}`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-4 sm:grid-cols-4">
            {items.map((item) => {
              const owned = state.ownedCosmetics.includes(item.id);
              const on = worn.includes(item.id);
              const short = item.cost - state.honeyBalance;
              const Icon = ICONS[item.id] ?? HoneyDropIcon;
              return (
                <li key={item.id} className="flex">
                  <button
                    type="button"
                    data-demo={owned ? "owned" : item.id === "hat-cozy-beanie" ? "buy-hat" : undefined}
                    aria-pressed={owned ? on : undefined}
                    onClick={() => tap(item)}
                    className={`btn-3d btn-3d-card relative h-auto min-h-40 w-full flex-col gap-2 text-center text-base ${on ? "selected outline outline-4 -outline-offset-2 outline-[var(--plum-700)]" : ""}`}
                  >
                    {on && (
                      <span className="absolute right-2 top-2 text-[var(--plum-700)]">
                        <CheckIcon size={24} />
                      </span>
                    )}
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center">
                      <Icon size={64} />
                    </span>
                    <span className="max-w-full break-words leading-tight">{item.name}</span>
                    {owned ? (
                      <span className="text-base font-normal text-[var(--fg-muted)]">{on ? "Wearing" : "Yours"}</span>
                    ) : asking === item.id && short <= 0 ? (
                      <span className="text-base font-bold text-[var(--plum-700)]">Tap again to get it</span>
                    ) : (
                      <span className="text-base font-bold text-[var(--honey-700)]">
                        <span className="mr-1 inline-block align-middle">
                          <HoneyDropIcon size={16} />
                        </span>
                        {short > 0 ? `${short} more honey` : `${item.cost} honey`}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Says aloud what the tile says, for a child who cannot see it change. */}
          <p role="status" className="sr-only">
            {asked &&
              (state.honeyBalance < asked.cost
                ? `${asked.cost - state.honeyBalance} more honey for the ${asked.name}.`
                : `Tap again to get the ${asked.name}.`)}
          </p>
        </section>

        {/* Save the hive as a picture: drawn on this device, never uploaded (features.md B7) */}
        <section className="flex flex-col items-center gap-2 rounded-3xl bg-[var(--plum-100)] p-6 text-center">
          <h2 className="text-lg font-bold">Keep a picture</h2>
          <p className="text-base text-[var(--fg-muted)]">
            A picture of Moyin with the outfit they are wearing. Saved to this device only.
          </p>
          <HiveShareImage />
        </section>
      </main>
    </div>
  );
}
