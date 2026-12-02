import { Montserrat, Playfair_Display, Source_Serif_4 } from "next/font/google";

/**
 * BoostHer's typefaces, from its brand guidelines. Loaded only by the BoostHer
 * layout, so the rest of the site doesn't download them.
 * - Playfair Display: headings, with italic accent words.
 * - Source Serif 4: body text (the guide's Times New Roman, made for screens).
 * - Montserrat: small caps labels and buttons.
 */
export const playfair = Playfair_Display({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

export const sourceSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  axes: ["opsz"],
  variable: "--font-source-serif",
  display: "swap",
});

export const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
  variable: "--font-montserrat",
  display: "swap",
});

export const boostHerFonts = `${playfair.variable} ${sourceSerif.variable} ${montserrat.variable}`;
