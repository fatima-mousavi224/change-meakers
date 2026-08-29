import { Vazirmatn } from "next/font/google";

/**
 * Modern sans Arabic/Persian font for Dari & Pashto UI text.
 * English keeps Plus Jakarta Sans; only apply when content is RTL.
 */
export const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-vazirmatn",
});

export const dariPashtoFontClassName = vazirmatn.className;
