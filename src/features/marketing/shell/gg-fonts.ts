import { Noto_Naskh_Arabic, Noto_Serif, Tajawal } from "next/font/google";

/** Shared by the homepage and every content page so type looks the same everywhere. */
export const ggHeadAr = Noto_Naskh_Arabic({
  subsets: ["arabic", "latin"],
  variable: "--font-gg-head",
  weight: ["500", "600", "700"],
});

export const ggBody = Tajawal({
  subsets: ["arabic", "latin"],
  variable: "--font-gg-body",
  weight: ["400", "500", "700", "800"],
});

/** English headings: a calm serif that sits next to Tajawal. */
export const ggHeadEn = Noto_Serif({
  subsets: ["latin"],
  variable: "--font-gg-head",
  weight: ["500", "600", "700"],
});
