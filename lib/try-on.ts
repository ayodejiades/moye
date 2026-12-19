import { HIVE_COSMETICS, type HiveCosmetic } from "./honey";
import type { Outfit } from "./outfit";

export type Look = Outfit & { equippedDecor: string | null };
export const slots = {
  hat: "equippedHat", scarf: "equippedScarf", glasses: "equippedGlasses",
  pet: "equippedPet", decor: "equippedDecor"
} as const;

export function preview(base: Look, item: HiveCosmetic | undefined): Look {
  const look: Look = {
    equippedHat: base.equippedHat, equippedScarf: base.equippedScarf,
    equippedGlasses: base.equippedGlasses, equippedPet: base.equippedPet,
    equippedDecor: base.equippedDecor
  };
  if (item) look[slots[item.category]] = item.id;
  return look;
}

type Wardrobe = Look & { currentProfileId: string; honeyBalance: number; ownedCosmetics: string[] };
export function quote(current: Wardrobe, id: string, profile: string) {
  const item = HIVE_COSMETICS.find(c => c.id === id);
  if (!item || current.currentProfileId !== profile ||
      !Number.isSafeInteger(current.honeyBalance) || current.honeyBalance < 0 ||
      !Number.isSafeInteger(item.cost) || item.cost < 0) return null;
  const owned = current.ownedCosmetics.includes(id);
  const cost = owned ? 0 : item.cost;
  const wearing = owned && current[slots[item.category]] === item.id;
  const after = current.honeyBalance - cost;
  return { item, cost, after, action: after < 0 ? "short" : wearing ? "remove" : owned ? "wear" : "buy" } as const;
}
