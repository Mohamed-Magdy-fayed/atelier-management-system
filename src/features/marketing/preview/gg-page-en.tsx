import { env } from "@/env/server";
import { LeadForm } from "../components/lead-form";
import { COPY } from "../content";
import { visibleRows } from "../pseo";
import { homeJsonLd } from "../pseo/seo";
import { rowPath } from "../pseo/types";
import { GgShell, shortLabel } from "../shell/gg-shell";

const c = COPY.en;

const STEPS = [
  {
    n: "1",
    t: "Record the booking",
    d: "Pick the dress and the date. If it is taken, the system stops you.",
  },
  {
    n: "2",
    t: "The bride gets a message",
    d: "Dress, pickup, return and balance, on WhatsApp.",
  },
  {
    n: "3",
    t: "Log the deposit",
    d: "Every payment is recorded and the balance works itself out.",
  },
  {
    n: "4",
    t: "Track returns",
    d: "See who must return today and mark it in one tap.",
  },
];

/** The English landing, in the same design as the Arabic homepage. */
export function GlossStylePageEn() {
  const waHref = `https://wa.me/${env.SALES_WHATSAPP_NUMBER}?text=${encodeURIComponent(c.hero.whatsapp)}`;
  const guides = visibleRows("software");
  return (
    <GgShell jsonLd={homeJsonLd("en")} locale="en">
      <main className="gg-en">
        <section className="gg-hero">
          <picture className="gg-hero-media">
            <source srcSet="/preview/hero-atelier.webp" type="image/webp" />
            {/* biome-ignore lint/performance/noImgElement: hero photo, sized by CSS */}
            <img
              alt=""
              decoding="async"
              fetchPriority="high"
              height={768}
              src="/preview/hero-atelier.jpg"
              width={1376}
            />
          </picture>
          <div className="gg-w gg-hero-in">
            <div className="gg-hero-text">
              <div className="gg-trust">
                <span>★ First live atelier</span>
                <span>★ Two branches, Quesna and Shibin El Kom</span>
                <span>★ Built directly with the founder</span>
              </div>
              <h1 className="gg-serif">
                No dress booked twice. The rest runs itself.
              </h1>
              <p>{c.hero.lead}</p>
              <div className="gg-row">
                <a className="gg-pill w" href="#start">
                  {c.hero.primary}
                </a>
                <a
                  className="gg-pill o"
                  href={waHref}
                  rel="noopener"
                  target="_blank"
                >
                  {c.hero.whatsapp}
                </a>
              </div>
              <div className="gg-note">{c.hero.note}</div>
            </div>
          </div>
        </section>

        <section className="gg-sec gg-stats">
          <div className="gg-w">
            <h2 className="gg-h2 gg-serif" data-reveal>
              Numbers you can check.
            </h2>
            <div className="grid" data-reveal-group>
              <div>
                <div className="gg-num">
                  500<sup>EGP</sup>
                </div>
                <p>Per branch per month. About $10.</p>
              </div>
              <div>
                <div className="gg-num">
                  30<sup>dresses</sup>
                </div>
                <p>Free in the first branch, no card.</p>
              </div>
              <div>
                <div className="gg-num">
                  70%<sup>+</sup>
                </div>
                <p>{c.proof.detail}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="gg-sec" id="how" style={{ paddingTop: 0 }}>
          <div className="gg-w">
            <p className="gg-eyebrow" data-reveal>
              How it works
            </p>
            <h2 className="gg-h2 gg-serif" data-reveal>
              Four steps, from booking to return.
            </h2>
            <div className="gg-steps" data-reveal-group>
              {STEPS.map((s) => (
                <div className="gg-step" key={s.n}>
                  <b className="gg-serif">{s.n}</b>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="gg-sec gg-diff">
          <div className="gg-w">
            <h2 className="gg-h2 gg-serif" data-reveal>
              {c.pains.title}
            </h2>
            <div className="gg-diff-grid" data-reveal-group>
              {c.pains.items.map((p) => (
                <div key={p.title}>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="gg-sec" id="features">
          <div className="gg-w">
            <p className="gg-eyebrow" data-reveal>
              Inside
            </p>
            <h2 className="gg-h2 gg-serif" data-reveal>
              {c.features.title}
            </h2>
            <p className="gg-sub" data-reveal>
              {c.features.lead}
            </p>
            <ul
              className="pg-cards three"
              data-reveal-group
              style={{ marginTop: 36 }}
            >
              {c.features.items.map((f) => (
                <li key={f.title}>
                  <div className="pg-card">
                    <b>{f.title}</b>
                    <span>{f.body}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="gg-sec" id="pricing" style={{ paddingTop: 0 }}>
          <div className="gg-w">
            <h2 className="gg-h2 gg-serif" data-reveal>
              {c.pricing.title}
            </h2>
            <p className="gg-sub" data-reveal>
              {c.pricing.lead}
            </p>
            <div className="gg-price" data-reveal-group>
              <div>
                <h3
                  className="gg-serif"
                  style={{ margin: 0, fontSize: "1.5rem" }}
                >
                  {c.pricing.freeName}
                </h3>
                <b>{c.pricing.freePrice}</b>
                <ul>
                  {c.pricing.freeItems.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
              <div className="d">
                <h3
                  className="gg-serif"
                  style={{ margin: 0, fontSize: "1.5rem" }}
                >
                  {c.pricing.paidName}
                </h3>
                <b>
                  {c.pricing.paidPrice}{" "}
                  <small style={{ fontSize: "1rem" }}>
                    {c.pricing.paidPer}
                  </small>
                </b>
                <span style={{ opacity: 0.7, fontSize: ".9rem" }}>
                  {c.pricing.paidApprox}
                </span>
                <ul>
                  {c.pricing.paidItems.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="gg-sub" style={{ marginTop: 18 }}>
              {c.pricing.discounts}
            </p>
          </div>
        </section>

        <section className="gg-close" id="start">
          <div className="gg-w">
            <h2 className="gg-serif">
              Enough notebooks. Let the atelier run itself.
            </h2>
            <div className="gg-form-box" data-reveal>
              <h3
                className="gg-serif"
                style={{ margin: "0 0 6px", fontSize: "1.5rem" }}
              >
                {c.form.title}
              </h3>
              <p style={{ margin: "0 0 20px", color: "var(--mut)" }}>
                {c.form.lead}
              </p>
              <LeadForm
                copy={c.form}
                locale="en"
                whatsappNumber={env.SALES_WHATSAPP_NUMBER}
              />
            </div>
          </div>
        </section>

        {guides.length > 0 ? (
          <section className="gg-sec" style={{ paddingTop: 0 }}>
            <div className="gg-w">
              <h2 className="gg-h2 gg-serif" data-reveal>
                Read more
              </h2>
              <ul
                className="pg-cards"
                data-reveal-group
                style={{ marginTop: 28 }}
              >
                {guides.map((r) => (
                  <li key={r.slug}>
                    <a className="pg-card" href={rowPath(r)}>
                      <b>{shortLabel(r.h1)}</b>
                      <span>{r.description}</span>
                      <i>
                        Read <span className="gg-arrow">→</span>
                      </i>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <section className="gg-faq" id="faq">
          <div className="gg-w">
            <h2 className="gg-h2 gg-serif" style={{ marginBottom: 20 }}>
              {c.faq.title}
            </h2>
            {c.faq.items.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </GgShell>
  );
}
