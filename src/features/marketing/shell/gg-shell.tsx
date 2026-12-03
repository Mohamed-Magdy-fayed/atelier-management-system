import type { ReactNode } from "react";

import { env } from "@/env/server";
import { MotionInit } from "../motion/motion-init";
import "../motion/motion.css";
import { visibleRows } from "../pseo";
import { hubPath, rowPath } from "../pseo/types";
import "../preview/gg.css";
import "./pages.css";
import { ggBody, ggHeadAr, ggHeadEn } from "./gg-fonts";

export type ShellLocale = "ar" | "en";

/** Short link text for a page: the part of the H1 before the colon. */
export const shortLabel = (h1: string) => h1.split(":")[0]?.trim() ?? h1;

const waUrl = (text: string) =>
  `https://wa.me/${env.SALES_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

const T = {
  ar: {
    home: "/",
    other: { href: "/en", label: "English" },
    nav: [
      { href: "/#how", label: "كيف يشتغل" },
      { href: "/#features", label: "المميزات" },
      { href: "/ar/hulul", label: "حلول للأتيليه", family: "hulul" },
      { href: "/ar/namazig", label: "نماذج جاهزة", family: "namazig" },
      { href: "/#pricing", label: "الأسعار" },
    ],
    wa: "اسأل على واتساب",
    waText: "مرحباً، عايز أعرف أكتر عن البرنامج",
    cta: "اطلب تجربة مجانية",
    ctaHref: "/#start",
    footLine: "Gateling Atelier من Gateling Solutions",
    solutions: "Gateling Solutions",
    groups: {
      barnamag: "البرنامج",
      hulul: "حلول لمشاكل الأتيليه",
      namazig: "نماذج جاهزة",
    },
    all: "كل الصفحات",
    aria: "روابط الموقع",
  },
  en: {
    home: "/en",
    other: { href: "/", label: "العربية" },
    nav: [
      { href: "/en#how", label: "How it works" },
      { href: "/en#features", label: "Features" },
      { href: "/en#pricing", label: "Pricing" },
      { href: "/en#faq", label: "FAQ" },
    ],
    wa: "Ask on WhatsApp",
    waText: "Hi, I'd like to know more about Gateling Atelier",
    cta: "Request a free trial",
    ctaHref: "/en#start",
    footLine: "Gateling Atelier by Gateling Solutions",
    solutions: "Gateling Solutions",
    groups: {
      barnamag: "Software",
      hulul: "",
      namazig: "",
    },
    all: "All pages",
    aria: "Site links",
  },
} as const;

const GROUPS: ("barnamag" | "hulul" | "namazig")[] = [
  "barnamag",
  "hulul",
  "namazig",
];

export function Footer({ locale }: { locale: ShellLocale }) {
  const t = T[locale];
  const en = locale === "en";
  const software = visibleRows("software");
  return (
    <footer className="gg-foot">
      <div className="gg-w">
        <div className="pg-foot-grid">
          <div className="pg-foot-brand">
            <a className="gg-logo" href={t.home}>
              {/* biome-ignore lint/performance/noImgElement: tiny static brand mark */}
              <img
                alt=""
                height={26}
                src="/brand/gateling-mark.png"
                width={26}
              />
              Gateling Atelier
            </a>
            <p>{t.footLine}</p>
          </div>
          {en ? (
            <nav aria-label={t.aria} className="pg-foot-col">
              <b>{t.groups.barnamag}</b>
              {software.map((r) => (
                <a href={rowPath(r)} key={r.slug}>
                  {shortLabel(r.h1)}
                </a>
              ))}
              <a href="/en#pricing">Pricing</a>
              <a href="/en#start">Request a free trial</a>
            </nav>
          ) : (
            GROUPS.map((family) => {
              const rows = visibleRows(family);
              if (rows.length === 0) return null;
              const shown = family === "barnamag" ? rows : rows.slice(0, 6);
              return (
                <nav
                  aria-label={t.groups[family]}
                  className="pg-foot-col"
                  key={family}
                >
                  <b>{t.groups[family]}</b>
                  {shown.map((r) => (
                    <a href={rowPath(r)} key={r.slug}>
                      {shortLabel(r.h1)}
                    </a>
                  ))}
                  {rows.length > shown.length || family !== "barnamag" ? (
                    <a className="pg-foot-all" href={hubPath(family)}>
                      {t.all} ←
                    </a>
                  ) : null}
                </nav>
              );
            })
          )}
        </div>
        <div className="pg-foot-bottom">
          <span>
            <a href="https://gateling.com" rel="noopener">
              {t.solutions}
            </a>
          </span>
          <a
            href={t.other.href}
            hrefLang={en ? "ar" : "en"}
            lang={en ? "ar" : "en"}
          >
            {t.other.label}
          </a>
        </div>
      </div>
    </footer>
  );
}

/**
 * The header, footer and fonts shared by every content page, in the same
 * visual language as the homepage. `jsonLd` is emitted as structured data.
 */
export function GgShell({
  locale = "ar",
  jsonLd = [],
  children,
}: {
  locale?: ShellLocale;
  jsonLd?: object[];
  children: ReactNode;
}) {
  const t = T[locale];
  const en = locale === "en";
  const head = en ? ggHeadEn : ggHeadAr;
  return (
    <div
      className={`gg ${head.variable} ${ggBody.variable}`}
      dir={en ? "ltr" : "rtl"}
      lang={locale}
    >
      <MotionInit />
      {jsonLd.length > 0 ? (
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static, server-built JSON-LD
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      ) : null}
      <header className="gg-bar">
        <div className="gg-w">
          <a className="gg-logo" href={t.home}>
            {/* biome-ignore lint/performance/noImgElement: tiny static brand mark */}
            <img alt="" height={30} src="/brand/gateling-mark.png" width={30} />
            Gateling Atelier
          </a>
          <nav className="gg-nav">
            {t.nav.map((n) => {
              if ("family" in n && visibleRows(n.family).length === 0) {
                return null;
              }
              return (
                <a href={n.href} key={n.href}>
                  {n.label}
                </a>
              );
            })}
          </nav>
          <a
            className="gg-pill tint"
            href={waUrl(t.waText)}
            rel="noopener"
            target="_blank"
          >
            {t.wa}
          </a>
          <a className="gg-pill fill" href={t.ctaHref}>
            {t.cta}
          </a>
        </div>
      </header>
      {children}
      <Footer locale={locale} />
      <div className="pg-sticky">
        <a
          className="gg-pill o"
          href={waUrl(t.waText)}
          rel="noopener"
          target="_blank"
        >
          {t.wa}
        </a>
        <a className="gg-pill fill" href={t.ctaHref}>
          {t.cta}
        </a>
      </div>
    </div>
  );
}
