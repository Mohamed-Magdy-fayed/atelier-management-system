import type { MetadataRoute } from "next";

import { env } from "@/env/server";
import { contentSitemap } from "@/features/marketing/pseo/seo";

/**
 * The two home pages plus every published content page (drafts never appear).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = env.BASE_URL.replace(/\/$/, "");
  if (env.DEMO_MODE === "1" || env.MARKETING_SITE !== "1") return [];
  return [
    {
      url: `${base}/`,
      alternates: {
        languages: { ar: `${base}/`, en: `${base}/en` },
      },
    },
    {
      url: `${base}/en`,
      alternates: {
        languages: { ar: `${base}/`, en: `${base}/en` },
      },
    },
    // Published guides, templates and product pages, plus the hubs that list them.
    ...contentSitemap(),
  ];
}
