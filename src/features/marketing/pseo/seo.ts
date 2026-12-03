import type { Metadata, MetadataRoute } from "next";

import { env } from "@/env/server";
import { COPY, PRICE_EGP } from "../content";
import { publishedRows } from "./index";
import {
  FAMILY_META,
  hubPath,
  isEnglishFamily,
  type PseoFamily,
  type PseoRow,
  rowPath,
} from "./types";

export const siteUrl = () => env.BASE_URL.replace(/\/$/, "");

const abs = (path: string) => `${siteUrl()}${path}`;
const OG_IMAGE = "/preview/hero-atelier.jpg";
const BRAND = "Gateling Atelier";

/** The product page in each language. They point at each other with hreflang. */
const TWINS: { ar: string; en: string } = {
  ar: "/ar/barnamag/atelier",
  en: "/en/software/dress-rental-software",
};

/** Pages that describe the product itself, so they carry SoftwareApplication data. */
const isProductPage = (r: Pick<PseoRow, "family" | "slug">) =>
  rowPath(r) === TWINS.ar || rowPath(r) === TWINS.en;

const languagesFor = (path: string): Record<string, string> | undefined =>
  path === TWINS.ar || path === TWINS.en
    ? {
        ar: abs(TWINS.ar),
        en: abs(TWINS.en),
        "x-default": abs(TWINS.ar),
      }
    : undefined;

/** Titles stay short enough to show whole: the brand suffix is just "Gateling". */
const tidyTitle = (t: string) =>
  t.replace(/ \| Gateling Atelier$/, " | Gateling");

export function rowMetadata(row: PseoRow): Metadata {
  const en = isEnglishFamily(row.family);
  const path = rowPath(row);
  const title = tidyTitle(row.title);
  return {
    title: { absolute: title },
    description: row.description,
    alternates: { canonical: abs(path), languages: languagesFor(path) },
    openGraph: {
      title,
      description: row.description,
      url: abs(path),
      siteName: BRAND,
      locale: en ? "en_US" : "ar_EG",
      type: "article",
      modifiedTime: row.updatedAt,
      images: [{ url: abs(OG_IMAGE), width: 1376, height: 768 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: row.description,
      images: [abs(OG_IMAGE)],
    },
    robots: row.published
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

export function hubMetadata(
  family: PseoFamily,
  hasPublished: boolean,
): Metadata {
  const meta = FAMILY_META[family];
  const path = hubPath(family);
  const title = `${meta.hubTitle} | Gateling`;
  return {
    title: { absolute: title },
    description: meta.hubLead,
    alternates: { canonical: abs(path) },
    openGraph: {
      title,
      description: meta.hubLead,
      url: abs(path),
      siteName: BRAND,
      locale: "ar_EG",
      type: "website",
      images: [{ url: abs(OG_IMAGE), width: 1376, height: 768 }],
    },
    robots: hasPublished
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

const publisher = () => ({
  "@type": "Organization",
  "@id": "https://gateling.com/#org",
  name: "Gateling Solutions",
  url: "https://gateling.com",
  logo: abs("/brand/gateling-mark.png"),
});

const softwareApp = (en: boolean) => ({
  "@type": "SoftwareApplication",
  "@id": abs("/#software"),
  name: BRAND,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  inLanguage: en ? "en" : "ar",
  offers: [
    {
      "@type": "Offer",
      price: 0,
      priceCurrency: "EGP",
      name: en ? "Free, one branch" : "مجاني لفرع واحد",
    },
    {
      "@type": "Offer",
      price: PRICE_EGP,
      priceCurrency: "EGP",
      name: en ? "Per branch, per month" : "للفرع في الشهر",
    },
  ],
  publisher: publisher(),
});

export function rowJsonLd(row: PseoRow): object[] {
  const en = isEnglishFamily(row.family);
  const meta = FAMILY_META[row.family];
  const url = abs(rowPath(row));
  const homeUrl = abs(en ? "/en" : "/");
  const out: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: BRAND, item: homeUrl },
        ...(en
          ? []
          : [
              {
                "@type": "ListItem",
                position: 2,
                name: meta.crumb,
                item: abs(hubPath(row.family)),
              },
            ]),
        { "@type": "ListItem", position: en ? 2 : 3, name: row.h1, item: url },
      ],
    },
  ];

  if (isProductPage(row)) {
    out.push({
      "@context": "https://schema.org",
      ...softwareApp(en),
      url,
      description: row.description,
      dateModified: row.updatedAt,
    });
  } else {
    out.push({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: row.h1,
      description: row.description,
      inLanguage: en ? "en" : "ar",
      url,
      mainEntityOfPage: url,
      dateModified: row.updatedAt,
      datePublished: row.updatedAt,
      image: abs(OG_IMAGE),
      author: publisher(),
      publisher: publisher(),
    });
  }

  if (row.faq.length > 0) {
    out.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: row.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  const steps = row.sections.flatMap((s) => s.steps ?? []);
  if (row.family === "hulul" && steps.length > 0) {
    out.push({
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: row.h1,
      inLanguage: "ar",
      step: steps.map((s, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        name: s.title,
        text: s.body,
      })),
    });
  }
  return out;
}

export function hubJsonLd(family: PseoFamily, rows: PseoRow[]): object[] {
  const meta = FAMILY_META[family];
  const url = abs(hubPath(family));
  return [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: BRAND, item: abs("/") },
        { "@type": "ListItem", position: 2, name: meta.crumb, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: meta.hubTitle,
      description: meta.hubLead,
      url,
      inLanguage: "ar",
      publisher: publisher(),
      mainEntity: {
        "@type": "ItemList",
        itemListElement: rows.map((r, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: abs(rowPath(r)),
          name: r.h1,
        })),
      },
    },
  ];
}

/** Every published content page, plus the hubs that list them. */
export function contentSitemap(): MetadataRoute.Sitemap {
  const rows = publishedRows();
  const families = Array.from(new Set(rows.map((r) => r.family))).filter(
    (f) => !isEnglishFamily(f),
  );
  const latest = (f: PseoFamily) =>
    rows
      .filter((r) => r.family === f)
      .map((r) => r.updatedAt)
      .sort()
      .at(-1);
  return [
    ...families.map((f) => ({
      url: abs(hubPath(f)),
      lastModified: latest(f),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...rows.map((r) => ({
      url: abs(rowPath(r)),
      lastModified: r.updatedAt,
      changeFrequency: "monthly" as const,
      priority: isProductPage(r) || r.family === "barnamag" ? 0.9 : 0.6,
      alternates: languagesFor(rowPath(r))
        ? { languages: languagesFor(rowPath(r)) }
        : undefined,
    })),
  ];
}

/** Structured data for the two home pages: the product, its prices, and the visible FAQ. */
export function homeJsonLd(locale: "ar" | "en"): object[] {
  const c = COPY[locale];
  const en = locale === "en";
  const url = abs(en ? "/en" : "/");
  return [
    {
      "@context": "https://schema.org",
      ...softwareApp(en),
      url,
      description: c.meta.description,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: c.faq.items.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
}
