import { Sora, Public_Sans } from "next/font/google";

/**
 * The preview's typefaces: Sora for headings, Public Sans for body.
 * Loaded with next/font/google (built-in self-hosting — the font
 * files are downloaded at build time and served with the site, so
 * the browser sends no request to Google). The `variable` classes
 * are applied on <html> in both root layouts; globals.css maps
 * them to --font-sans / --font-display. Non-Latin scripts (Urdu,
 * Hindi, Arabic) fall back to the system stack, as Sora and Public
 * Sans do not cover those glyphs.
 */
export const sora = Sora({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--font-sora",
});

export const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-public-sans",
});
