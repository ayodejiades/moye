/**
 * The only way honey is spent and outfits change.
 *
 * The price, the slot and the ownership all come from the catalogue and the saved record inside this
 * one call. A screen says which item and what the child agreed to ("buy" leaving 9). If the saved
 * record no longer matches that, nothing is written and the child is asked again. One storage write
 * holds the balance, the ownership and the outfit, so no part of a purchase can happen alone.
 */
import { getMoyeState, persistMoyeState } from "./moye-store";
import { quote, slots } from "./try-on";

export type WardrobeAction = "buy" | "wear" | "remove";

export type WardrobeOutcome =
  | { status: "done"; action: WardrobeAction; name: string; balance: number }
  /** The record moved since the quote: another tab, another learner, or a second tap. Nothing changed. */
  | { status: "changed" }
  | { status: "short"; need: number }
  | { status: "not-saved" };

export function commitWardrobe(intent: { profileId: string; itemId: string; action: WardrobeAction; after: number }): WardrobeOutcome {
  const current = getMoyeState();
  const fresh = quote(current, intent.itemId, intent.profileId);
  if (!fresh) return { status: "changed" };
  if (fresh.action === "short") return { status: "short", need: -fresh.after };
  if (fresh.action !== intent.action || fresh.after !== intent.after) return { status: "changed" };
  const slot = slots[fresh.item.category];
  const { ok, held } = persistMoyeState({
    honeyBalance: fresh.after,
    ownedCosmetics: fresh.action === "buy" ? [...current.ownedCosmetics, fresh.item.id] : current.ownedCosmetics,
    [slot]: fresh.action === "remove" ? null : fresh.item.id,
  });
  if (!ok && !held) return { status: "not-saved" };
  return { status: "done", action: fresh.action, name: fresh.item.name, balance: fresh.after };
}
