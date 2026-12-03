import { Tajawal } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";

import "./marketing.css";

/** Self-hosted El Messiri, see the @font-face rules at the top of marketing.css. */
const DISPLAY_VARS = {
  "--font-mk-display": '"El Messiri Local"',
} as CSSProperties;

const body = Tajawal({
  subsets: ["arabic", "latin"],
  variable: "--font-mk-body",
  weight: ["400", "500", "700"],
});

/** Shared by every marketing route so fonts and tokens load the same way. */
export function MarketingFontShell({ children }: { children: ReactNode }) {
  return (
    <div className={body.variable} style={DISPLAY_VARS}>
      {children}
    </div>
  );
}
