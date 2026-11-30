import { Amiri, IBM_Plex_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";

/** Interface face: drawn for Arabic, real weights, quiet Latin partner. */
export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-arabic",
  display: "swap",
});

/** Figures, counts and meta sit in a mono face, so columns line up. */
export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

/** Reading face for questions, explanations and quoted philosophy. */
export const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});
