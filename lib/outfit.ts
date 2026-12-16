/** What Moyin is wearing, and whether the 3D Moyin (and her photographs) can show all of it. */
export interface Outfit {
  equippedHat: string | null;
  equippedGlasses: string | null;
  equippedScarf: string | null;
  equippedPet: string | null;
}

export const HATS_IN_3D = {
  "hat-flower-wreath": "flowers",
  "hat-star-wizard": "wizard",
  "hat-cozy-beanie": "beanie",
  "hat-honey-crown": "crown",
} as const;

export type Hat3D = "none" | (typeof HATS_IN_3D)[keyof typeof HATS_IN_3D];

export function hatIn3D(hat: string | null): Hat3D {
  return hat && hat in HATS_IN_3D ? HATS_IN_3D[hat as keyof typeof HATS_IN_3D] : "none";
}

/** False when she would appear without something the child chose. */
export function canShowIn3D(outfit: Outfit): boolean {
  const { equippedHat, equippedGlasses, equippedScarf, equippedPet } = outfit;
  return (!equippedHat || hatIn3D(equippedHat) !== "none") && !equippedGlasses && !equippedScarf && !equippedPet;
}
