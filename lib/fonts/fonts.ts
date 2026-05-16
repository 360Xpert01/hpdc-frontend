import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Cairo, Tajawal } from "next/font/google";

// English fonts (existing)
export const geistSans = GeistSans;
export const geistMono = GeistMono;

// Cairo — primary HPDC font, supports Latin + Arabic glyphs
export const cairoFont = Cairo({
  subsets: ["latin", "arabic"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

// Tajawal — Arabic-optimized fallback
export const tajawalFont = Tajawal({
  subsets: ["latin", "arabic"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
});

// Backwards-compat shim — arabicFont resolves to Cairo so any
// existing reference continues to compile without change.
export const arabicFont = cairoFont;
