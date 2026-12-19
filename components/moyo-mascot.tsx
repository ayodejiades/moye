import { useId } from "react";

export type MoyoPose = "idle" | "cheer" | "think" | "sleepy" | "body-double" | "smile";

export interface MoyoMascotProps {
  pose?: MoyoPose;
  className?: string;
  size?: number;
  cosmetic?: string | null;
  hat?: string | null;
  glasses?: string | null;
  scarf?: string | null;
  pet?: string | null;
}

const sides = [-1, 1] as const;
const ink = "#2A1B4D";
const plum = "#402B70";
const cream = "#FFF8EA";

function Eyes({ pose }: { pose: MoyoPose }) {
  if (pose === "cheer" || pose === "sleepy") {
    return (
      <path
        d={pose === "cheer" ? "M35.5 45 Q40 36 44.5 45 M55.5 45 Q60 36 64.5 45" : "M35.5 44 Q40 49 44.5 44 M55.5 44 Q60 49 64.5 44"}
        fill="none" stroke={ink} strokeWidth={pose === "cheer" ? 2.8 : 2.2} strokeLinecap="round"
      />
    );
  }
  return (
    <g transform={pose === "think" ? "translate(1 -1)" : undefined}>
      {sides.map((s) => (
        <g key={s} transform={`translate(${50 + s * 10} 44)`}>
          <ellipse rx="4.9" ry="6" fill="#21133E" />
          <ellipse cy="2.7" rx="3.3" ry="2.2" fill="#7953BA" />
          <circle cx="1.4" cy="-2.2" r="1.8" fill="white" />
          <circle cx="-2" cy="1.8" r="0.85" fill="white" />
        </g>
      ))}
    </g>
  );
}

/** The same face in full length and peeking views. The mask and stripe meet at the crown. */
function Face({ pose, blink }: { pose: MoyoPose; blink: boolean }) {
  return (
    <>
      {sides.map((s) => (
        <g key={s} transform={`translate(${50 + s * 26} 25)`}>
          <circle r="9.8" fill={ink} />
          <circle cy="-0.6" r="9" fill={plum} />
          <circle cy="0.5" r="6.4" fill="#DC779C" />
          <circle cy="1.7" r="5.8" fill="#F9ACC0" />
        </g>
      ))}
      <path d="M50 13C30 13 17 26 17 44S33 69 50 69 83 62 83 44 70 13 50 13" fill={ink} />
      <path d="M50 13C30 13 17 26 17 44S35 65 50 65 83 61 83 44 70 13 50 13" fill={plum} />
      <path d="M21 35Q27 15 50 15T79 35Q70 19 50 19T21 35" fill="#59418D" />
      <path
        d="M38 15Q50 11 62 15Q61 26 58 33C70 34 76 41 76 48 76 58 62 63 50 63S24 58 24 48C24 41 30 34 42 33Q39 26 38 15"
        fill={cream}
      />
      <path d="M44 13.5Q50 12.5 56 13.5C56 22 52.7 36 50 36S44 22 44 13.5" fill="#F5A524" />
      <path d="M46 15.5Q50 15 54 15.5L53.7 18.5Q50 18 46.3 18.5Z" fill="#FFD17B" />
      {sides.map((s) => <ellipse key={s} cx={50 + s * 18} cy="51" rx="5.5" ry="3.7" fill="#F7A3B3" />)}
      <g className={blink ? "moyo-eyes" : undefined}>
        <Eyes pose={pose} />
      </g>
      <ellipse cx="50" cy="55" rx="10.5" ry="7" fill="#F6E6D3" />
      <ellipse cx="50" cy="54" rx="10.5" ry="6.4" fill="#FFFDF7" />
      <path d="M45.8 50C45.8 46.5 54.2 46.5 54.2 50 54.2 54.5 45.8 54.5 45.8 50" fill={ink} />
      <ellipse cx="48.7" cy="49.1" rx="1.35" ry="0.65" fill="#B9A3E3" />
      <path
        d={pose === "cheer" ? "M43.5 54C44 59 49 59 50 55 51 59 56 59 56.5 54" : "M45.5 54.5C46 58 49 58 50 55 51 58 54 58 54.5 54.5"}
        stroke={ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none"
      />
    </>
  );
}

function Paw({ pads = false }: { pads?: boolean }) {
  return (
    <>
      <ellipse rx="8.3" ry="7.5" fill={ink} />
      <ellipse cy="-1" rx="8" ry="6.5" fill="#4D357F" />
      {pads && (
        <g fill="#F6A1BB">
          <ellipse cy="1.7" rx="3.8" ry="3" />
          <circle cx="-4" cy="-2.2" r="1.35" />
          <circle cy="-3.8" r="1.55" />
          <circle cx="4" cy="-2.2" r="1.35" />
        </g>
      )}
    </>
  );
}

function Arms({ pose }: { pose: MoyoPose }) {
  if (pose === "cheer") {
    return (
      <>
        {sides.map((s) => (
          <g key={s} transform={`translate(50 0) scale(${s} 1)`}>
            <path d="M19 70 Q30 66 36 56" stroke={ink} strokeWidth="13" fill="none" strokeLinecap="round" />
            <g transform="translate(36 55) rotate(24)"><Paw pads /></g>
          </g>
        ))}
      </>
    );
  }
  if (pose === "think") {
    return (
      <>
        <path d="M28 69 Q31 76 45 74 M71 69 Q70 74 63 63" stroke={ink} strokeWidth="12" strokeLinecap="round" fill="none" />
        <path d="M28 70 Q35 75 45 74 M70 69 L64 63" fill="none" stroke={plum} strokeWidth="9" strokeLinecap="round" />
        <g transform="translate(63 62) rotate(-20) scale(.86)"><Paw /></g>
      </>
    );
  }
  const resting = pose === "sleepy" || pose === "body-double";
  return (
    <>
      {sides.map((s) => (
        <g key={s} transform={`translate(50 0) scale(${s} 1)`}>
          <path d={resting ? "M22 68Q18 79 7 78" : "M24 67Q24 75 16 78"} stroke={ink} strokeWidth="12" fill="none" strokeLinecap="round" />
          <ellipse cx={resting ? 11 : 20} cy="73" rx="6.6" ry="10" transform={resting ? "rotate(65 11 73)" : "rotate(33 20 73)"} fill={plum} />
        </g>
      ))}
    </>
  );
}

const descriptions: Record<MoyoPose, string> = {
  idle: "sitting quietly",
  smile: "smiling",
  "body-double": "sitting beside you",
  think: "thinking with you",
  cheer: "cheering",
  sleepy: "resting",
};

export function MoyoMascot({
  pose = "idle",
  className = "",
  size = 120,
  cosmetic = null,
  hat = null,
  glasses = null,
  scarf = null,
  pet = null,
}: MoyoMascotProps) {
  const activeHat = hat ?? (cosmetic?.startsWith("hat-") ? cosmetic : null);
  const activeGlasses = glasses ?? (cosmetic?.startsWith("glasses-") ? cosmetic : null);
  const activeScarf = scarf ?? (cosmetic?.startsWith("scarf-") ? cosmetic : null);
  const activePet = pet ?? (cosmetic?.startsWith("pet-") ? cosmetic : null);
  const beside = pose === "body-double";
  const tilt = pose === "think" ? "rotate(8 50 55)" : pose === "sleepy" ? "rotate(-6 50 55)" : undefined;
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      data-pose={pose}
      aria-label={`Moyo the honey badger cub, ${descriptions[pose]}`}
    >
      <ellipse cx="50" cy="92" rx="35" ry="5.5" fill="#8264B2" opacity=".18" />
      <ellipse cx="50" cy="71" rx="27" ry="23" fill={ink} />
      <ellipse cx="50" cy="78" rx="19" ry="15" fill={plum} />
      <path d="M36 89C36 63 64 63 64 89Q50 96 36 89" fill={cream} />
      <g className={beside ? "moyo-head" : undefined}>
        <g transform={tilt}>
          <Face pose={pose} blink={beside} />
          <Glasses item={activeGlasses} />
          <Headwear activeHat={activeHat} />
        </g>
      </g>
      <Scarf activeScarf={activeScarf} />
      <Arms pose={pose} />
      {sides.map((s) => (
        <g key={s} transform={`translate(${50 + s * 14} 88) rotate(${s * 14}) scale(1.13 1.12)`}>
          <Paw pads />
        </g>
      ))}
      <Companion activePet={activePet} />
    </svg>
  );
}

export interface MoyoPeekingProps {
  className?: string;
  /** Set when Moyo looks over a wall or hill: hides the chin behind it. */
  overEdge?: boolean;
  width?: number | string;
  height?: number | string;
  pose?: "smile" | "cheer" | "think" | "sleepy";
  showPaws?: boolean;
}

/** A close up behind the edge of a card. The paws stay planted when Moyo breathes. */
export function MoyoPeeking({
  className = "",
  width,
  height,
  pose = "smile",
  showPaws = true,
  overEdge = false,
}: MoyoPeekingProps) {
  const clip = useId();
  return (
    <div
      className={`relative inline-flex items-center justify-center aspect-[72/52] ${className}`}
      style={width || height ? { width, height } : undefined}
      role="img"
      aria-label="Moyo the honey badger cub peeking over the edge"
    >
      <svg viewBox="14 16 72 52" className="w-full h-full overflow-visible" aria-hidden="true">
        {overEdge && <clipPath id={clip}><rect width="100" height="62" /></clipPath>}
        <g clipPath={overEdge ? `url(#${clip})` : undefined}>
          <g className="moyo-head">
            <Face pose={pose} blink={pose === "smile" || pose === "think"} />
          </g>
        </g>
        {showPaws && (
          <g className={`moyo-paws ${pose === "cheer" ? "moyo-paws-up" : ""}`}>
            {sides.map((s) => (
              <g key={s} transform={`translate(${50 + s * 18} 62) scale(.94 .78)`}><Paw pads /></g>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}

/** Centre each lens on the eye, leaving both catchlights clear. */
function Glasses({ item }: { item: string | null }) {
  if (!item) return null;
  const star = item === "glasses-star";
  const shades = item === "glasses-sunglasses";
  const aviator = item === "glasses-aviator";
  if (!star && !shades && !aviator && item !== "glasses-reading") return null;
  const rim = star ? "#7449BB" : shades ? ink : aviator ? "#C9750C" : "#A45021";
  return (
    <g data-cosmetic={item} fill="none" stroke={rim} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d="M20 40L32 43M48 43Q50 41 52 43M68 43L80 40" />
      {aviator && <path d="M31 35H69" />}
      {shades && <path d="M30 38H70" strokeWidth="2.7" />}
      {sides.map((s) => (
        <g key={s} transform={`translate(${50 + s * 10} 44) scale(${s} 1)`}>
          {star ? (
            <path d="M0 -10L4 -6 10 -5 7 1 7 9 0 6 -5.5 8 -6 1 -9 -5 -4 -6Z" />
          ) : shades || aviator ? (
            <>
              <path d="M-7.5 -6H9Q9 7 1 7T-7.5 -6Z" fill={shades ? "#F5A524" : "none"} />
              <path d="M5 -2L3 1" stroke="white" strokeWidth="1.3" />
            </>
          ) : (
            <circle r="8.4" />
          )}
        </g>
      ))}
    </g>
  );
}

function Headwear({ activeHat }: { activeHat: string | null }) {
  if (!activeHat) return null;
  return (
    <>
      {activeHat === "hat-acorn" && (
        <g data-cosmetic="hat-acorn" transform="translate(0 1.5)">
          {/* Grounding drop shadow cast on forehead */}
          <path
            d="M 26 26 Q 50 31.5 74 26 Q 50 35 26 26 Z"
            fill="#150C28"
            opacity="0.32"
          />

          {/* Woody stem */}
          <path
            d="M 48.2 8 C 47.2 3.8 49.5 1.5 53.2 0.8 C 54.2 1.2 53.5 3.5 51.5 8 Z"
            fill="#542E11"
          />
          <circle cx="53.2" cy="1" r="1" fill="#78421A" />

          {/* Forest leaf sprig */}
          <path
            d="M 52.5 3 C 56.5 1.5 59.5 2.8 60 4.2 C 58 5.4 54.8 5 52 3.8 Z"
            fill="#4E8F3C"
          />
          <path
            d="M 52.5 3.2 Q 56.5 3.6 59.5 4.1"
            stroke="#2E5C20"
            strokeWidth="0.5"
            fill="none"
            strokeLinecap="round"
          />

          {/* Cap dome */}
          <path
            d="M 27.5 23.5 C 26 11.5 36 6.5 50 6.5 C 64 6.5 74 11.5 72.5 23.5 C 64 27.5 36 27.5 27.5 23.5 Z"
            fill="#8F5426"
            stroke="#522C0F"
            strokeWidth="0.8"
          />

          {/* Top highlight / volume curve */}
          <path
            d="M 31 19 C 32 11.5 39 8 50 8 C 58 8 64.5 10.5 66.5 16 C 58 13.5 41 14.5 31 19 Z"
            fill="#B3723B"
            opacity="0.75"
          />

          {/* Acorn cupule scales (Row 1) */}
          <path
            d="M 43 11.5 Q 46.5 9 50 11.5 Q 53.5 9 57 11.5"
            stroke="#5C300F"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 44 12.3 Q 46.5 10.3 49 12.3 M 51 12.3 Q 53.5 10.3 56 12.3"
            stroke="#C6894F"
            strokeWidth="0.75"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />

          {/* Acorn cupule scales (Row 2) */}
          <path
            d="M 36 16.5 Q 40.5 13.5 45 16.5 Q 50 13 55 16.5 Q 59.5 13.5 64 16.5"
            stroke="#5C300F"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 37.5 17.3 Q 40.5 14.8 43.5 17.3 M 46.5 17.3 Q 50 14.3 53.5 17.3 M 56.5 17.3 Q 59.5 14.8 62.5 17.3"
            stroke="#C6894F"
            strokeWidth="0.75"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />

          {/* Acorn cupule scales (Row 3) */}
          <path
            d="M 31 21.5 Q 35.5 18.5 40 21.5 Q 45 18 50 21.5 Q 55 18 60 21.5 Q 64.5 18.5 69 21.5"
            stroke="#5C300F"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 32.5 22.3 Q 35.5 19.8 38.5 22.3 M 41.5 22.3 Q 45 19.3 48.5 22.3 M 51.5 22.3 Q 55 19.3 58.5 22.3 M 61.5 22.3 Q 64.5 19.8 67.5 22.3"
            stroke="#C6894F"
            strokeWidth="0.75"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />

          {/* Cap lower rim lip */}
          <path
            d="M 26.5 22.5 Q 50 26.5 73.5 22.5 C 75.2 24.5 74.2 27.2 72 28.2 Q 50 32.2 28 28.2 C 25.8 27.2 24.8 24.5 26.5 22.5 Z"
            fill="#754117"
            stroke="#482309"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />

          {/* Rim notch texture */}
          <path
            d="M 32 24.2 L 32 26.5 M 37.5 25.2 L 37.5 27.5 M 43.5 26 L 43.5 28.3 M 50 26.3 L 50 28.6 M 56.5 26 L 56.5 28.3 M 62.5 25.2 L 62.5 27.5 M 68 24.2 L 68 26.5"
            stroke="#482309"
            strokeWidth="0.85"
            strokeLinecap="round"
          />

          {/* Rim bevel highlight */}
          <path
            d="M 28.5 23.5 Q 50 27.3 71.5 23.5"
            stroke="#B8763C"
            strokeWidth="0.85"
            strokeLinecap="round"
            fill="none"
            opacity="0.85"
          />
        </g>
      )}

      {activeHat === "hat-honey-crown" && (
        <g data-cosmetic="hat-honey-crown">
          {/* Grounding drop shadow */}
          <path d="M 31 24 Q 50 28 69 24 Q 50 32 31 24 Z" fill="#150C28" opacity="0.3" />
          <path
            d="M 31 23 Q 50 27 69 23 L 68 14 L 60 18 L 50 10 L 40 18 L 32 14 Z"
            fill="#F5A524"
            stroke="#B45309"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <path
            d="M 33 22 Q 50 25.5 67 22 L 66 16 L 60 19 L 50 12 L 40 19 L 34 16 Z"
            fill="#FBBF24"
            opacity="0.85"
          />
          <circle cx="32" cy="14" r="1.8" fill="#F59E0B" stroke="#92400E" strokeWidth="0.5" />
          <circle cx="50" cy="10" r="2.4" fill="#F59E0B" stroke="#92400E" strokeWidth="0.5" />
          <circle cx="68" cy="14" r="1.8" fill="#F59E0B" stroke="#92400E" strokeWidth="0.5" />
          <circle cx="31.4" cy="13.4" r="0.6" fill="#FFF" />
          <circle cx="49.2" cy="9.2" r="0.8" fill="#FFF" />
          <circle cx="67.4" cy="13.4" r="0.6" fill="#FFF" />
          <path
            d="M 33 23 Q 50 26.5 67 23"
            stroke="#D97706"
            strokeWidth="1.8"
            fill="none"
          />
        </g>
      )}

      {activeHat === "hat-safari" && (
        <g data-cosmetic="hat-safari">
          {/* Grounding drop shadow */}
          <path d="M 22 28 Q 50 34 78 28 Q 50 36 22 28 Z" fill="#150C28" opacity="0.3" />
          {/* Rounded Crown Dome */}
          <path d="M 32 24 C 32 10 40 6 50 6 C 60 6 68 10 68 24 Z" fill="#D4B07B" stroke="#8D6E3F" strokeWidth="0.9" />
          {/* Top Ventilation Ridge */}
          <path d="M 50 6 L 50 14" stroke="#8D6E3F" strokeWidth="1" strokeLinecap="round" />
          {/* Brown Leather Band */}
          <path d="M 32 23 Q 50 27 68 23" stroke="#542E11" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          {/* Brass Buckle */}
          <rect x="48" y="21.5" width="4" height="3" rx="0.5" fill="#F5A524" stroke="#8D6E3F" strokeWidth="0.4" />
          {/* Wide Protective Brim */}
          <path d="M 20 25 Q 50 31 80 25 C 82 28 80 30.5 76 31.5 Q 50 35 24 31.5 C 20 30.5 18 28 20 25 Z" fill="#BF9B63" stroke="#8D6E3F" strokeWidth="0.9" />
        </g>
      )}

      {activeHat === "hat-flower-wreath" && (
        <g data-cosmetic="hat-flower-wreath">
          {/* Woven Vine Arch */}
          <path d="M 26 26 Q 50 16 74 26" stroke="#2E7D32" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M 27 26.5 Q 50 18 73 26.5" stroke="#4CAF50" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          {/* Leaves */}
          <ellipse cx="34" cy="21" rx="2.5" ry="1.2" fill="#4CAF50" transform="rotate(-25 34 21)" />
          <ellipse cx="66" cy="21" rx="2.5" ry="1.2" fill="#4CAF50" transform="rotate(25 66 21)" />
          <ellipse cx="43" cy="18" rx="2.5" ry="1.2" fill="#4CAF50" transform="rotate(-15 43 18)" />
          <ellipse cx="57" cy="18" rx="2.5" ry="1.2" fill="#4CAF50" transform="rotate(15 57 18)" />
          {/* Flowers */}
          <circle cx="30" cy="24" r="3" fill="#E88AA6" />
          <circle cx="30" cy="24" r="1.2" fill="#FFFDF7" />
          <circle cx="40" cy="18" r="3.2" fill="#9D72FF" />
          <circle cx="40" cy="18" r="1.3" fill="#FFFDF7" />
          <circle cx="50" cy="16" r="3.8" fill="#F5A524" />
          <circle cx="50" cy="16" r="1.5" fill="#FFFDF7" />
          <circle cx="60" cy="18" r="3.2" fill="#9D72FF" />
          <circle cx="60" cy="18" r="1.3" fill="#FFFDF7" />
          <circle cx="70" cy="24" r="3" fill="#E88AA6" />
          <circle cx="70" cy="24" r="1.2" fill="#FFFDF7" />
        </g>
      )}

      {activeHat === "hat-cozy-beanie" && (
        <g data-cosmetic="hat-cozy-beanie" transform="translate(0 1)">
          {/* Shadow */}
          <path d="M 28 26 Q 50 31 72 26 Q 50 34 28 26 Z" fill="#150C28" opacity="0.3" />
          {/* Fluffy Pom Pom */}
          <circle cx="50" cy="6" r="5" fill="#F5A524" stroke="#B36B00" strokeWidth="0.8" />
          <circle cx="48" cy="5" r="1.5" fill="#FFE8B5" />
          {/* Beanie Knit Dome */}
          <path d="M 30 25 C 30 11 38 8 50 8 C 62 8 70 11 70 25 Z" fill="#7C5CC4" stroke="#2A1B4D" strokeWidth="0.9" />
          {/* Knit rib vertical ridges */}
          <path d="M 43 10 Q 42 18 41 24 M 50 8 V 24 M 57 10 Q 58 18 59 24" stroke="#5B3A9E" strokeWidth="0.8" strokeLinecap="round" />
          {/* Folded Rib Cuff */}
          <path d="M 28 24 Q 50 28 72 24 C 73.5 26.5 72.5 29 70 29.5 Q 50 33 30 29.5 C 27.5 29 26.5 26.5 28 24 Z" fill="#5B3A9E" stroke="#2A1B4D" strokeWidth="0.9" />
          {/* Cuff rib ticks */}
          <path d="M 35 25.5 L 35 29 M 42 26 L 42 30 M 50 26.5 L 50 30.5 M 58 26 L 58 30 M 65 25.5 L 65 29" stroke="#7C5CC4" strokeWidth="0.8" strokeLinecap="round" />
        </g>
      )}

      {activeHat === "hat-star-wizard" && (
        <g data-cosmetic="hat-star-wizard" transform="translate(0 1)">
          {/* Shadow */}
          <path d="M 24 26 Q 50 32 76 26 Q 50 35 24 26 Z" fill="#150C28" opacity="0.3" />
          {/* Wide brim */}
          <ellipse cx="50" cy="27" rx="24" ry="5" fill="#1E163B" stroke="#F5A524" strokeWidth="0.9" />
          {/* Pointed Conical Cap */}
          <path d="M 30 26 L 56 1 Q 52 14 68 25 Z" fill="#2A1B4D" stroke="#1E163B" strokeWidth="0.9" />
          {/* Gold Ribbon Band */}
          <path d="M 31 26 Q 50 29 69 25" stroke="#F5A524" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* Gold Stars */}
          <polygon points="50,11 51,13.5 53.5,13.5 51.5,15 52.2,17.5 50,16 47.8,17.5 48.5,15 46.5,13.5 49,13.5" fill="#FBBF24" />
          <circle cx="43" cy="20" r="1.1" fill="#FFFDF7" />
          <circle cx="58" cy="18" r="1.1" fill="#FFFDF7" />
          <circle cx="53" cy="22" r="0.8" fill="#FBBF24" />
        </g>
      )}
    </>
  );
}

function Scarf({ activeScarf }: { activeScarf: string | null }) {
  if (!activeScarf) return null;
  return (
    <>
      {activeScarf === "scarf-teal" && (
        <g data-cosmetic="scarf-teal">
          {/* Soft drop shadow under scarf onto chest */}
          <path
            d="M 28 66 Q 50 74 72 66 Q 50 78 28 66 Z"
            fill="#150C28"
            opacity="0.25"
          />

          {/* Back hanging tail of the scarf */}
          <path
            d="M 44 66 C 44 71 43 76 42 80 C 46 81 49 80.5 50 78 C 50.5 74 51 69 51 66 Z"
            fill="#0F766E"
            stroke="#042F2E"
            strokeWidth="0.8"
          />

          {/* Front hanging tail of the scarf */}
          <path
            d="M 50 65 C 52 70 54 76 55 82 C 50.5 83.2 46.5 82.5 45.5 78.5 C 46.5 74 48 69 50 65 Z"
            fill="#14B8A6"
            stroke="#042F2E"
            strokeWidth="0.8"
          />
          {/* Front tail knit ribbing / stripes */}
          <path
            d="M 48 71 L 52.5 72 M 47 75 L 53.5 76.5 M 46.5 79 L 54.5 80.5"
            stroke="#0F766E"
            strokeWidth="0.8"
            strokeLinecap="round"
          />
          {/* Front tail fringe tassels */}
          <path
            d="M 47 82.5 L 46.5 85.5 M 49.5 82.8 L 49.5 86 M 52 82.8 L 52.5 86 M 54.5 82.2 L 55.5 85.2"
            stroke="#0F766E"
            strokeWidth="0.9"
            strokeLinecap="round"
          />

          {/* Scarf main collar wrap around the neck */}
          <path
            d="M 28 60 Q 50 67 72 60 C 74.5 63 74 67.5 70 69.5 Q 50 75 30 69.5 C 26 67.5 25.5 63 28 60 Z"
            fill="#14B8A6"
            stroke="#042F2E"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />

          {/* Scarf collar knit ribbing vertical ticks */}
          <path
            d="M 33 62 L 34 67 M 39 63.5 L 40 68.5 M 45 64.5 L 46 70 M 55 64.5 L 55 70 M 61 63.5 L 60 68.5 M 67 62 L 66 67"
            stroke="#0F766E"
            strokeWidth="0.85"
            strokeLinecap="round"
          />

          {/* Scarf collar top fold bevel highlight */}
          <path
            d="M 29.5 61 Q 50 67.5 70.5 61"
            stroke="#5EEAD4"
            strokeWidth="1.1"
            strokeLinecap="round"
            fill="none"
            opacity="0.9"
          />

          {/* Scarf cozy knot */}
          <ellipse
            cx="50"
            cy="66"
            rx="4.5"
            ry="3.2"
            fill="#0F766E"
            stroke="#042F2E"
            strokeWidth="0.8"
          />
          <ellipse
            cx="50"
            cy="65.5"
            rx="3.5"
            ry="2.2"
            fill="#14B8A6"
          />
        </g>
      )}

      {activeScarf === "scarf-honey-stripe" && (
        <g data-cosmetic="scarf-honey-stripe">
          {/* Soft drop shadow */}
          <path d="M 28 66 Q 50 74 72 66 Q 50 78 28 66 Z" fill="#150C28" opacity="0.25" />
          {/* Hanging tail */}
          <path d="M 48 65 C 50 70 52 76 53 82 C 48.5 83.2 44.5 82.5 43.5 78.5 C 44.5 74 46 69 48 65 Z" fill="#F5A524" stroke="#B36B00" strokeWidth="0.8" />
          {/* Cream stripes on tail */}
          <path d="M 45 71 L 50.5 72 M 44 75 L 51.5 76.5 M 43.5 79 L 52.5 80.5" stroke="#FFFDF7" strokeWidth="1.2" strokeLinecap="round" />
          {/* Tassels */}
          <path d="M 44 82.5 L 43.5 85.5 M 47 82.8 L 47 86 M 50 82.8 L 50.5 86" stroke="#B36B00" strokeWidth="0.9" strokeLinecap="round" />
          {/* Collar Wrap */}
          <path d="M 28 60 Q 50 67 72 60 C 74.5 63 74 67.5 70 69.5 Q 50 75 30 69.5 C 26 67.5 25.5 63 28 60 Z" fill="#F5A524" stroke="#B36B00" strokeWidth="0.9" />
          {/* Cream stripe across collar */}
          <path d="M 29.5 63 Q 50 69 70.5 63" stroke="#FFFDF7" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          {/* Knot */}
          <ellipse cx="48" cy="66" rx="4.5" ry="3.2" fill="#B36B00" />
          <ellipse cx="48" cy="65.5" rx="3.5" ry="2.2" fill="#F5A524" />
        </g>
      )}

      {activeScarf === "scarf-star-cape" && (
        <g data-cosmetic="scarf-star-cape">
          {/* Cape Shoulders & Back Flow */}
          <path d="M 24 58 C 20 66 18 78 18 84 C 28 87 40 86 50 85 C 60 86 72 87 82 84 C 82 78 80 66 76 58 C 66 63 34 63 24 58 Z" fill="#3E2769" stroke="#2A1B4D" strokeWidth="0.9" />
          {/* Golden Trim Border */}
          <path d="M 19 83 C 34 86 66 86 81 83" stroke="#F5A524" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          {/* Golden Star Clasp at neck */}
          <polygon points="50,60 51.2,63 54.5,63 51.8,65 52.8,68 50,66.2 47.2,68 48.2,65 45.5,63 48.8,63" fill="#F5A524" stroke="#B36B00" strokeWidth="0.4" />
          {/* Twinkle stars */}
          <circle cx="28" cy="72" r="0.9" fill="#FFFDF7" />
          <circle cx="72" cy="72" r="0.9" fill="#FFFDF7" />
          <circle cx="50" cy="76" r="0.8" fill="#FBBF24" />
        </g>
      )}

      {activeScarf === "scarf-leaf-cowl" && (
        <g data-cosmetic="scarf-leaf-cowl">
          {/* Drop shadow */}
          <path d="M 28 66 Q 50 74 72 66 Q 50 78 28 66 Z" fill="#150C28" opacity="0.25" />
          {/* Green Cowl */}
          <path d="M 28 60 Q 50 67 72 60 C 74.5 63 74 67.5 70 69.5 Q 50 75 30 69.5 C 26 67.5 25.5 63 28 60 Z" fill="#2E7D32" stroke="#1B5E20" strokeWidth="0.9" />
          <path d="M 29.5 61 Q 50 67.5 70.5 61" stroke="#81C784" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.9" />
          {/* Clover Leaves Pin */}
          <circle cx="48" cy="65.5" r="2.2" fill="#81C784" stroke="#1B5E20" strokeWidth="0.4" />
          <circle cx="52" cy="65.5" r="2.2" fill="#81C784" stroke="#1B5E20" strokeWidth="0.4" />
          <circle cx="50" cy="63.5" r="2.2" fill="#81C784" stroke="#1B5E20" strokeWidth="0.4" />
          <path d="M 50 66 L 50 69" stroke="#1B5E20" strokeWidth="0.8" strokeLinecap="round" />
        </g>
      )}
    </>
  );
}

function Companion({ activePet }: { activePet: string | null }) {
  if (!activePet) return null;
  return (
    <>
      {activePet === "pet-bee" && (
        <g data-cosmetic="pet-bee" transform="translate(5 -3)">
          <path
            d="M 80 28 Q 85 22 83 17"
            stroke="#F5A524"
            strokeWidth="1"
            strokeDasharray="1.5 1.5"
            fill="none"
            opacity="0.7"
          />
          <ellipse cx="80" cy="15" rx="3.5" ry="2" fill="#E0F2FE" opacity="0.8" stroke="#7DD3FC" strokeWidth="0.5" transform="rotate(-25 80 15)" />
          <ellipse cx="83" cy="14" rx="3.5" ry="2" fill="#E0F2FE" opacity="0.8" stroke="#7DD3FC" strokeWidth="0.5" transform="rotate(25 83 14)" />
          <ellipse cx="82" cy="18" rx="4.5" ry="3.5" fill="#FBBF24" stroke="#2A1B4D" strokeWidth="0.6" />
          <path d="M 81 15 L 81 21 M 83.5 15 L 83.5 21" stroke="#2A1B4D" strokeWidth="1" strokeLinecap="round" />
          <circle cx="85" cy="17.5" r="0.6" fill="#2A1B4D" />
          <path d="M 77.5 18 L 76.5 18" stroke="#2A1B4D" strokeWidth="0.8" strokeLinecap="round" />
        </g>
      )}

      {activePet === "pet-ladybug" && (
        <g data-cosmetic="pet-ladybug" transform="translate(-4 0)">
          {/* Perched near Moyo's left ear */}
          <circle cx="20" cy="24" r="2" fill="#2A1B4D" />
          <path d="M 19 22 Q 18 20 17 20 M 21 22 Q 22 20 23 20" stroke="#2A1B4D" strokeWidth="0.6" strokeLinecap="round" />
          {/* Red Body */}
          <circle cx="20" cy="28" r="4.5" fill="#EF4444" stroke="#991B1B" strokeWidth="0.7" />
          <path d="M 20 23.5 L 20 32.5" stroke="#2A1B4D" strokeWidth="0.7" />
          {/* Spots */}
          <circle cx="18" cy="26.5" r="0.9" fill="#2A1B4D" />
          <circle cx="22" cy="26.5" r="0.9" fill="#2A1B4D" />
          <circle cx="18.5" cy="29.5" r="0.8" fill="#2A1B4D" />
          <circle cx="21.5" cy="29.5" r="0.8" fill="#2A1B4D" />
          <circle cx="18" cy="25" r="0.4" fill="#FFF" />
        </g>
      )}

      {activePet === "pet-firefly" && (
        <g data-cosmetic="pet-firefly" transform="translate(6 -4)">
          {/* Flight Trail */}
          <path d="M 78 28 Q 84 22 81 16" stroke="#F5A524" strokeWidth="0.8" strokeDasharray="1.2 1.2" fill="none" opacity="0.7" />
          {/* Glowing Halo */}
          <circle cx="81" cy="17" r="7" fill="#FEF08A" opacity="0.4" />
          <circle cx="81" cy="17" r="4.5" fill="#FDE047" opacity="0.6" />
          {/* Wings */}
          <ellipse cx="78" cy="13" rx="2.8" ry="1.6" fill="#E0F2FE" opacity="0.85" stroke="#7DD3FC" strokeWidth="0.4" transform="rotate(-30 78 13)" />
          <ellipse cx="84" cy="13" rx="2.8" ry="1.6" fill="#E0F2FE" opacity="0.85" stroke="#7DD3FC" strokeWidth="0.4" transform="rotate(30 84 13)" />
          {/* Body */}
          <circle cx="81" cy="13.5" r="1.5" fill="#2A1B4D" />
          <ellipse cx="81" cy="17" rx="2.5" ry="3.2" fill="#F59E0B" stroke="#B45309" strokeWidth="0.5" />
          <circle cx="81" cy="17.5" r="1.2" fill="#FFFBEB" />
        </g>
      )}

      {activePet === "pet-snail" && (
        <g data-cosmetic="pet-snail" transform="translate(3 1)">
          {/* Snail resting on ground near right foot */}
          <path d="M 74 89 C 74 89 77 91 85 91 C 87 91 88.5 89.5 87.5 88 C 86.5 86.5 85 86.5 84 87.5" stroke="#2BB7A3" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M 86 87 L 87 84 M 87.5 87 L 88.5 84.5" stroke="#2BB7A3" strokeWidth="0.8" strokeLinecap="round" />
          <circle cx="87" cy="83.5" r="0.7" fill="#12786B" />
          <circle cx="88.5" cy="84" r="0.7" fill="#12786B" />
          {/* Spiral Shell */}
          <circle cx="79" cy="85" r="4.8" fill="#F5A524" stroke="#B36B00" strokeWidth="0.9" />
          <path d="M 79 81.5 C 81 81.5 82.5 83 82.5 85 C 82.5 87 81 88.5 79 88.5 C 77.5 88.5 76.5 87.2 76.5 85.8 C 76.5 84.5 77.5 83.8 78.5 83.8" stroke="#B36B00" strokeWidth="0.8" strokeLinecap="round" fill="none" />
        </g>
      )}
    </>
  );
}
