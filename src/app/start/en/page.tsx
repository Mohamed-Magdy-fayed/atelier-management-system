import { notFound } from "next/navigation";

import {
  marketingEnabled,
  marketingMetadata,
} from "@/features/marketing/page-factory";
import { GlossStylePageEn } from "@/features/marketing/preview/gg-page-en";

export const metadata = marketingMetadata("en");

/** `/en` on the marketing deployment (see the rewrite in next.config.ts). */
export default function Page() {
  if (!marketingEnabled()) notFound();
  return <GlossStylePageEn />;
}
