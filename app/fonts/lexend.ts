import localFont from "next/font/local";

/**
 * Lexend, kept here so a build never depends on Google answering. Three files, as Google splits them:
 * plain letters load first, and the others only on a page that needs them (₦, ẹ, ọ, ṣ). globals.css joins them.
 */
const lexendLatin = localFont({ src: "./lexend-latin.woff2", weight: "100 900", variable: "--font-lexend-latin" });

const lexendExtended = localFont({
  src: "./lexend-extended.woff2",
  weight: "100 900",
  variable: "--font-lexend-extended",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

const lexendAccents = localFont({
  src: "./lexend-accents.woff2",
  weight: "100 900",
  variable: "--font-lexend-accents",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB" }],
});

export const lexend = `${lexendLatin.variable} ${lexendExtended.variable} ${lexendAccents.variable}`;
