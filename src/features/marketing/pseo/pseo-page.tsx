import Link from "next/link";

import { env } from "@/env/server";
import { CopyBlock } from "../shell/copy-block";
import { GgShell, shortLabel } from "../shell/gg-shell";
import { ALL_ROWS, visibleRows } from "./index";
import { hubJsonLd, rowJsonLd } from "./seo";
import {
  FAMILY_META,
  hubPath,
  isEnglishFamily,
  type PseoFamily,
  type PseoRow,
  rowPath,
} from "./types";

const PRODUCT_PATH = "/ar/barnamag/atelier";

function waHref(slug: string, en: boolean) {
  const text = en
    ? `Hi, I'd like to know more about Gateling Atelier (from page: ${slug})`
    : `مرحباً، عايز أعرف أكتر عن البرنامج (من صفحة: ${slug})`;
  return `https://wa.me/${env.SALES_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

const ctaHref = (slug: string, en: boolean) =>
  `${en ? "/en" : "/"}?src=pseo&page=${encodeURIComponent(slug)}#start`;

const fmtDate = (iso: string, en: boolean) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(en ? "en-GB" : "ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

function Aside({
  slug,
  en,
  hasProduct,
}: {
  slug: string;
  en: boolean;
  hasProduct: boolean;
}) {
  return (
    <aside className="pg-aside" data-reveal>
      {en ? (
        <>
          <h2 className="gg-serif">Try it on your own dresses</h2>
          <p>
            500 EGP per branch per month (about $10), with a free plan for one
            branch. We set up the atelier and train your staff.
          </p>
        </>
      ) : (
        <>
          <h2 className="gg-serif">جرّب البرنامج على فساتينك</h2>
          <p>
            ٥٠٠ جنيه للفرع في الشهر (حوالي ١٠ دولار)، ونسخة مجانية لفرع واحد.
            بنجهّز الأتيليه ونعلّم الموظفين.
          </p>
        </>
      )}
      <a className="gg-pill o" href={ctaHref(slug, en)}>
        {en ? "Request a free trial" : "اطلب تجربة مجانية"}
      </a>
      <a
        className="gg-pill w"
        href={waHref(slug, en)}
        rel="noopener"
        target="_blank"
      >
        {en ? "Ask on WhatsApp" : "اسأل على واتساب"}
      </a>
      {hasProduct ? (
        <Link className="pg-more" href={PRODUCT_PATH}>
          برنامج اتيليه لتأجير الفساتين: اعرف أكتر
        </Link>
      ) : null}
    </aside>
  );
}

function Arrow({ en }: { en: boolean }) {
  return (
    <span aria-hidden="true" className="gg-arrow">
      {en ? "→" : "←"}
    </span>
  );
}

function Cards({
  rows,
  en,
  three = false,
}: {
  rows: PseoRow[];
  en: boolean;
  three?: boolean;
}) {
  return (
    <ul className={`pg-cards${three ? " three" : ""}`} data-reveal-group>
      {rows.map((r) => (
        <li key={`${r.family}/${r.slug}`}>
          <Link className="pg-card" href={rowPath(r)}>
            <b>{shortLabel(r.h1)}</b>
            <span>{r.description}</span>
            <i>
              {en ? "Read" : "اقرأ"} <Arrow en={en} />
            </i>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function PseoPage({ row }: { row: PseoRow }) {
  const meta = FAMILY_META[row.family];
  const en = isEnglishFamily(row.family);
  const related = row.related
    .map((r) => visibleRows(r.family).find((x) => x.slug === r.slug))
    .filter((x): x is PseoRow => Boolean(x))
    .slice(0, 6);
  const hasProduct =
    rowPath(row) !== PRODUCT_PATH &&
    visibleRows("barnamag").some((r) => rowPath(r) === PRODUCT_PATH);
  const cmpCols = row.comparisonCols;

  return (
    <GgShell jsonLd={rowJsonLd(row)} locale={en ? "en" : "ar"}>
      <main>
        {!row.published ? (
          <p className="gg-bannerlabel">
            <b>{en ? "Draft for review." : "مسودة للمراجعة."}</b>{" "}
            {en ? "Unpublished and not indexed." : "غير منشورة وغير مفهرسة."}
          </p>
        ) : null}
        <section className="gg-sec pg-head">
          <div className="gg-w">
            <ol
              aria-label="breadcrumb"
              className="pg-crumbs mo-in"
              style={{ "--d": 0 } as React.CSSProperties}
            >
              <li>
                <Link href={en ? "/en" : "/"}>{en ? "Home" : "الرئيسية"}</Link>
              </li>
              {en ? null : (
                <li>
                  <Link href={hubPath(row.family)}>{meta.crumb}</Link>
                </li>
              )}
              <li aria-current="page">{shortLabel(row.h1)}</li>
            </ol>
            <h1
              className="gg-serif pg-h1 mo-in"
              style={{ "--d": 1 } as React.CSSProperties}
            >
              {row.h1}
            </h1>
            <p
              className="pg-intro mo-in"
              style={{ "--d": 2 } as React.CSSProperties}
            >
              {row.intro}
            </p>
            <div
              className="gg-row mo-in"
              style={{ "--d": 3 } as React.CSSProperties}
            >
              <a className="gg-pill fill" href={ctaHref(row.slug, en)}>
                {en ? "Request a free trial" : "اطلب تجربة مجانية"}
              </a>
              <a
                className="gg-pill o"
                href={waHref(row.slug, en)}
                rel="noopener"
                target="_blank"
              >
                {en ? "Ask on WhatsApp" : "اسأل على واتساب"}
              </a>
            </div>
            <p
              className="pg-meta mo-in"
              style={{ "--d": 4 } as React.CSSProperties}
            >
              {en ? "Last updated" : "آخر تحديث"}:{" "}
              <time dateTime={row.updatedAt}>{fmtDate(row.updatedAt, en)}</time>
            </p>
          </div>
        </section>

        <div className="gg-w pg-layout">
          <article className="pg-article">
            {row.dataPoints?.length ? (
              <dl className="pg-data">
                {row.dataPoints.map((d) => (
                  <div key={d.label}>
                    <dt>{d.label}</dt>
                    <dd className="gg-serif">{d.value}</dd>
                    <small>المصدر: {d.source}</small>
                  </div>
                ))}
              </dl>
            ) : null}

            {row.sections.map((s) => (
              <section key={s.h2}>
                <h2 className="gg-serif" data-reveal>
                  {s.h2}
                </h2>
                {s.paragraphs?.map((t) => (
                  <p data-reveal key={t}>
                    {t}
                  </p>
                ))}
                {s.steps ? (
                  <ol className="pg-steps" data-reveal-group>
                    {s.steps.map((st, i) => (
                      <li key={st.title}>
                        <span aria-hidden="true" className="pg-step-n gg-serif">
                          {(i + 1).toLocaleString(en ? "en" : "ar-EG")}
                        </span>
                        <h3>{st.title}</h3>
                        <p>{st.body}</p>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </section>
            ))}

            {row.template ? (
              <section>
                <h2 className="gg-serif" data-reveal>
                  {row.template.heading}
                </h2>
                <div data-reveal>
                  <CopyBlock
                    copyLabel="انسخ النص"
                    doneLabel="تم النسخ ✓"
                    text={row.template.lines.join("\n")}
                  />
                </div>
                <p className="pg-note" style={{ marginTop: 14 }}>
                  {row.template.note}
                </p>
              </section>
            ) : null}

            {row.comparison?.length ? (
              <section>
                <h2 className="gg-serif" data-reveal>
                  {cmpCols?.heading ?? "بالإيد ولا بالبرنامج"}
                </h2>
                <div data-reveal>
                  <table className="pg-cmp">
                    <thead>
                      <tr>
                        <th scope="col">{en ? "Topic" : "الموضوع"}</th>
                        <th scope="col">{cmpCols?.left ?? "بالإيد"}</th>
                        <th scope="col">{cmpCols?.right ?? "بالبرنامج"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {row.comparison.map((c) => (
                        <tr key={c.aspect}>
                          <th scope="row">{c.aspect}</th>
                          <td data-label={cmpCols?.left ?? "بالإيد"}>
                            {c.manual}
                          </td>
                          <td data-label={cmpCols?.right ?? "بالبرنامج"}>
                            {c.system}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : null}
          </article>
          <Aside en={en} hasProduct={hasProduct} slug={row.slug} />
        </div>

        {row.faq.length ? (
          <section className="pg-faq">
            <div className="gg-w">
              <h2 className="gg-serif" data-reveal>
                {en ? "FAQ" : "أسئلة بتتسأل"}
              </h2>
              <div data-reveal>
                {row.faq.map((f) => (
                  <details key={f.q}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {related.length ? (
          <section
            className="pg-related"
            style={{ paddingTop: row.faq.length ? 0 : 56 }}
          >
            <div className="gg-w">
              <h2 className="gg-serif" data-reveal>
                {en ? "Read more" : "اقرأ كمان"}
              </h2>
              <Cards en={en} rows={related} />
              {en ? null : (
                <p style={{ marginTop: 18 }}>
                  <Link className="gg-link" href={hubPath(row.family)}>
                    كل {meta.crumb} <Arrow en={en} />
                  </Link>
                </p>
              )}
            </div>
          </section>
        ) : null}
      </main>
    </GgShell>
  );
}

export function PseoHub({ family }: { family: PseoFamily }) {
  const meta = FAMILY_META[family];
  const rows = visibleRows(family);
  const hasProduct = visibleRows("barnamag").some(
    (r) => rowPath(r) === PRODUCT_PATH,
  );
  return (
    <GgShell jsonLd={hubJsonLd(family, rows)}>
      <main>
        <section className="gg-sec pg-head">
          <div className="gg-w">
            <ol
              aria-label="breadcrumb"
              className="pg-crumbs mo-in"
              style={{ "--d": 0 } as React.CSSProperties}
            >
              <li>
                <Link href="/">الرئيسية</Link>
              </li>
              <li aria-current="page">{meta.crumb}</li>
            </ol>
            <h1
              className="gg-serif pg-h1 pg-hub-h1 mo-in"
              style={{ "--d": 1 } as React.CSSProperties}
            >
              {meta.hubTitle}
            </h1>
            <p
              className="pg-intro mo-in"
              style={{ "--d": 2 } as React.CSSProperties}
            >
              {meta.hubLead}
            </p>
          </div>
        </section>
        <div className="gg-w pg-hub">
          <Cards en={false} rows={rows} three />
        </div>
        <aside className="gg-w">
          <div className="pg-hub-cta" data-reveal>
            <h2 className="gg-serif">جرّب البرنامج على فساتينك</h2>
            <p>
              ٥٠٠ جنيه للفرع في الشهر (حوالي ١٠ دولار)، ونسخة مجانية لفرع واحد.
            </p>
            <div className="gg-row">
              <a className="gg-pill o" href={ctaHref(`hub-${family}`, false)}>
                اطلب تجربة مجانية
              </a>
              <a
                className="gg-pill w"
                href={waHref(`hub-${family}`, false)}
                rel="noopener"
                target="_blank"
              >
                اسأل على واتساب
              </a>
              {hasProduct ? (
                <Link className="gg-pill w" href={PRODUCT_PATH}>
                  برنامج اتيليه: اعرف أكتر
                </Link>
              ) : null}
            </div>
          </div>
        </aside>
      </main>
    </GgShell>
  );
}

export { ALL_ROWS };
