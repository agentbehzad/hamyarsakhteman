import type { MetadataRoute } from "next";
import { BRAND, COLORS } from "@/design/tokens";

/** PWA manifest — TARAZ theme pulled from the token single source
 *  (no hardcoded hex; sync gate keeps tokens.ts ↔ globals.css equal).
 *  Icons are SVG-only in-repo (D-009): raster PNG variants are generated
 *  at deploy time; Chromium-based browsers accept SVG "any"/"maskable". */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "همیارساختمان | ساختن، با همیار مطمئن",
    short_name: "همیارساختمان",
    description:
      "دایرکتوری خدمات ساختمانی و بازار مصالح — متخصصان تأییدشده، درخواست واقعی، استعلام مصالح.",
    lang: "fa",
    dir: "rtl",
    start_url: "/",
    display: "standalone",
    background_color: COLORS.light.background,
    theme_color: BRAND.themeColor,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
