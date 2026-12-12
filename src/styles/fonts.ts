import { Alata, Instrument_Sans } from "next/font/google";

/**
 * Two typefaces, both under the SIL Open Font License, downloaded by Next.js at
 * build time and served from our own domain (no font files in this repo).
 * - Alata: headings, the hero headline and big numbers. It has one weight (regular).
 * - Instrument Sans: body copy, interface text and small labels.
 */
export const alata = Alata({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-alata",
  display: "swap",
});

export const instrumentSans = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  axes: ["wdth"],
  variable: "--font-instrument",
  display: "swap",
});
