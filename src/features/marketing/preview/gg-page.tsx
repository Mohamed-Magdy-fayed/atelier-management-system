import { env } from "@/env/server";
import { LeadForm } from "../components/lead-form";
import { COPY } from "../content";
import { visibleRows } from "../pseo";
import { homeJsonLd } from "../pseo/seo";
import { hubPath, type PseoFamily } from "../pseo/types";
import { ggBody as body, ggHeadAr as head } from "../shell/gg-fonts";
import { Footer } from "../shell/gg-shell";
import { BookingDemo } from "./gg-extra";
import "../motion/motion.css";
import { MotionInit } from "../motion/motion-init";
import "./gg.css";

const c = COPY.ar;

/** Real wording of the confirmation the app sends (`whatsappReservation*` in i18n/ar.ts), demo data. */
const MESSAGE = [
  "أهلاً سلمى،",
  "",
  "تم تأكيد حجزك في أتيليه الزمالك. رقم الحجز: RES-ZML-20261117-019",
  "",
  "الفستان: Ivory Lace Cathedral Wedding Gown (ZML-D-001)",
  "الاستلام: ٢٥ نوفمبر ٢٠٢٦، ٦:٠٠ م",
  "الإرجاع: ٢٩ نوفمبر ٢٠٢٦، ٦:٠٠ م",
  "",
  "الإجمالي: ٢٬١٠٠ ج.م.",
  "المدفوع: ٧٥٠ ج.م.",
  "المتبقي: ١٬٣٥٠ ج.م.",
].join("\n");

/** Real app screens captured at phone width from the local app (demo data). */
const EDIT_BAND = [
  {
    src: "/preview/edit-dress.jpg",
    w: 960,
    h: 1200,
    alt: "فستان سهرة محتشم معلّق على شماعة في الأتيليه",
  },
  {
    src: "/preview/edit-embroidery.jpg",
    w: 1120,
    h: 746,
    alt: "شماعة فساتين سهرة محتشمة بألوان الأخضر والكحلي والبيج",
  },
  {
    src: "/preview/edit-gown.jpg",
    w: 960,
    h: 1200,
    alt: "تطريز يدوي بالخرز واللؤلؤ على قماش ساتان بيج",
  },
] as const;

/** Guides block: a card shows only once its page exists, so none can 404. */
const GUIDES: { href: string; family: PseoFamily; t: string; d: string }[] = [
  {
    href: hubPath("hulul"),
    family: "hulul",
    t: "حلول لمشاكل الأتيليه",
    d: "حجز مرتين، عربون، فستان اتأخر: إجابات خطوة بخطوة.",
  },
  {
    href: hubPath("namazig"),
    family: "namazig",
    t: "نماذج جاهزة",
    d: "عقد إيجار وإيصال عربون وقائمة فحص، تنسخها وتعدّل عليها.",
  },
  {
    href: hubPath("barnamag"),
    family: "barnamag",
    t: "عن برنامج الأتيليه",
    d: "إيه اللي بيعمله البرنامج، ولمين، وبكام.",
  },
];

const HERO_SCREENS = [
  "/preview/phone-reservations.jpg",
  "/preview/phone-dresses.jpg",
  "/preview/phone-dashboard.jpg",
];

const MARQUEE = [
  "قويسنا",
  "شبين الكوم",
  "رسايل واتساب",
  "العربون والمتبقي",
  "المرتجعات",
  "مخزون الفساتين",
  "عربي بالكامل",
  "فروع متعددة",
];

const AREAS = [
  {
    eyebrow: "الحجوزات",
    title: "حجز بيتم مرة واحدة، من غير تضارب.",
    lead: "اختاري الفستان والتاريخ، والبرنامج بيحميكي من الحجز المزدوج وبيحسب الباقي.",
    shot: "/preview/reservations.jpg",
    alt: "شاشة الحجوزات",
    tiles: [
      { i: "◷", t: "تقويم لكل فستان", d: "الأيام المحجوزة واضحة" },
      { i: "٪", t: "العربون والمتبقي", d: "بيتحسبوا لوحدهم" },
      { i: "↺", t: "المرتجعات", d: "مين يرجّع النهارده" },
    ],
  },
  {
    eyebrow: "المخزون",
    title: "كل فستان بحالته وسعره وتاريخه.",
    lead: "اعرفي أي فستان بيتأجّر أكتر وأي فستان محتاج مراجعة، من غير جرد بالورقة.",
    shot: "/preview/dresses.jpg",
    alt: "شاشة الفساتين",
    tiles: [
      { i: "◈", t: "كود وصور", d: "لكل فستان" },
      { i: "↗", t: "مرات التأجير", d: "الأكثر طلباً" },
      { i: "⌂", t: "كل الفروع", d: "مخزون واحد" },
    ],
  },
  {
    eyebrow: "العروسة",
    title: "العروسة تعرف كل حاجة، من غير مكالمة.",
    lead: "أول ما الحجز يتسجل، رسالة واتساب بالتفاصيل والمبالغ ومواعيد الاستلام والإرجاع.",
    shot: null,
    alt: "",
    tiles: [
      { i: "✉", t: "رسالة تأكيد", d: "بصيغة جاهزة" },
      { i: "⏰", t: "تذكير بالإرجاع", d: "قبل الميعاد" },
      { i: "ع", t: "بالعربي", d: "نص مناسب للعروسة" },
    ],
  },
];

const DIFF = [
  {
    t: "مبني لأتيليهات مصر",
    d: "عربي من الأول، بالجنيه، ورسايل واتساب بدل الإيميل.",
  },
  {
    t: "شغّال في أتيليه حقيقي",
    d: "اتجرّب في فرعين في قويسنا وشبين الكوم قبل ما نعرضه عليكي.",
  },
  {
    t: "شراكة مباشرة مع المؤسس",
    d: "بتكلمي اللي بيبني البرنامج، وطلبك بيدخل الخطة.",
  },
];

const BUILT = [
  { t: "فساتين زفاف", d: "حجز وبروفة واستلام وإرجاع" },
  { t: "فساتين سواريه", d: "تأجير بالليلة ومرتجعات سريعة" },
  { t: "خطوبة وكتب كتاب", d: "حجوزات مواسم الذروة" },
  { t: "فروع متعددة", d: "كل فرع بيشوف شغله" },
  { t: "أتيليه جديد", d: "ابدأي بفرع و٣٠ فستان مجاناً" },
];

const STEPS = [
  {
    n: "١",
    t: "سجّلي الحجز",
    d: "اختاري الفستان والتاريخ. لو محجوز، البرنامج يمنعك.",
  },
  {
    n: "٢",
    t: "العروسة تستلم رسالة",
    d: "الفستان والاستلام والإرجاع والمتبقي، على واتساب.",
  },
  { n: "٣", t: "سجّلي العربون", d: "كل دفعة تتسجل، والباقي يتحسب لوحده." },
  {
    n: "٤",
    t: "تابعي المرتجعات",
    d: "تعرفي مين لازم يرجّع النهارده وتسجّلي الاسترجاع بضغطة.",
  },
];

/**
 * The Arabic marketing landing. `preview` is only true on the internal
 * `/preview` route, where it adds the "not published" banner.
 */
export function GlossStylePage({ preview = false }: { preview?: boolean }) {
  const waHref = `https://wa.me/${env.SALES_WHATSAPP_NUMBER}?text=${encodeURIComponent(c.hero.whatsapp)}`;
  return (
    <div className={`gg ${head.variable} ${body.variable}`} dir="rtl" lang="ar">
      <MotionInit />
      {preview ? null : (
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static, server-built JSON-LD
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(homeJsonLd("ar")).replace(/</g, "\\u003c"),
          }}
        />
      )}
      {preview ? (
        <div className="gg-bannerlabel">
          <b>معاينة داخلية، مش منشورة.</b> التصميم على نمط GlossGenius، أضيق،
          بالعربي.
        </div>
      ) : null}
      <header className="gg-bar">
        <div className="gg-w">
          <a className="gg-logo" href={preview ? "/preview" : "/"}>
            {/* biome-ignore lint/performance/noImgElement: tiny static brand mark */}
            <img alt="" height={30} src="/brand/gateling-mark.png" width={30} />
            Gateling Atelier
          </a>
          <nav className="gg-nav">
            <a href="#how">كيف يشتغل</a>
            <a href="#features">المميزات</a>
            <a href="/try">جرّب البرنامج</a>
            <a href="#pricing">الأسعار</a>
            <a href="#faq">أسئلة</a>
          </nav>
          <a className="gg-pill tint" href="#start">
            اسأل على واتساب
          </a>
          <a className="gg-pill fill" href="#start">
            {c.nav.cta}
          </a>
        </div>
      </header>

      <main>
        <div>
          <section className="gg-hero">
            <picture className="gg-hero-media">
              <source srcSet="/preview/hero-atelier.webp" type="image/webp" />
              <img
                alt=""
                decoding="async"
                fetchPriority="high"
                height={768}
                src="/preview/hero-atelier.jpg"
                width={1376}
              />
            </picture>
            <div className="gg-hero-phone" aria-hidden="true">
              <div className="gg-hphone">
                <div className="gg-hphone-screen">
                  {HERO_SCREENS.map((src, i) => (
                    // biome-ignore lint/performance/noImgElement: static review asset
                    <img alt="" className={`s${i}`} key={src} src={src} />
                  ))}
                </div>
              </div>
            </div>
            <div className="gg-w gg-hero-in">
              <div className="gg-hero-text">
                <div className="gg-trust">
                  <span>★ أول عميل شغّال فعلاً</span>
                  <span>★ فرعين في قويسنا وشبين الكوم</span>
                  <span>★ شراكة مباشرة مع المؤسس</span>
                </div>
                <h1 className="gg-serif">
                  مفيش فستان يتحجز مرتين. والباقي يمشي لوحده.
                </h1>
                <p>
                  الحجوزات والعربون والمرتجعات وكل فروعك على موبايلك، بدل الدفتر
                  والمكالمات.
                </p>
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
                <ul className="gg-checks">
                  <li>حجز واحد لكل فستان في اليوم، البرنامج بيمنع التكرار</li>
                  <li>العربون والمتبقي بيتحسبوا لوحدهم</li>
                  <li>رسايل واتساب جاهزة للعروسة</li>
                </ul>
                <div className="gg-note">
                  ابدأ مجاناً بفرع واحد. من غير كارت.
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Idea source: BuildOps (trust line + auto-scrolling logo bar). Honest version: real places and capabilities, no invented customers. */}
        <section aria-label="شغّال فين" className="gg-marq">
          <p className="gg-marq-t">شغّال فعلاً في</p>
          <div aria-hidden="true" className="gg-marq-track">
            {[0, 1].map((k) => (
              <ul key={k}>
                {MARQUEE.map((x) => (
                  <li key={`${k}-${x}`}>{x}</li>
                ))}
              </ul>
            ))}
          </div>
          <ul className="gg-sr">
            {MARQUEE.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>

        <section className="gg-sec gg-stats">
          <div className="gg-w">
            <h2 className="gg-h2 gg-serif" data-reveal>
              أرقام تقدر تتأكد منها.
            </h2>
            <div className="grid" data-reveal-group>
              <div>
                <div className="gg-num">
                  ٥٠٠<sup>ج.م</sup>
                </div>
                <p>للفرع في الشهر. حوالي ١٠ دولار.</p>
              </div>
              <div>
                <div className="gg-num">
                  ٣٠<sup>فستان</sup>
                </div>
                <p>مجاناً في أول فرع، من غير كارت.</p>
              </div>
              <div>
                <div className="gg-num">
                  ٧٠٪<sup>+</sup>
                </div>
                <p>
                  وقت إداري أقل، بتقدير صاحبة أول أتيليه شغّال بالنظام، بعد ما
                  استبدلت الورق بالنظام.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="gg-sec" id="how">
          <div className="gg-w">
            <p className="gg-eyebrow" data-reveal>
              كيف يشتغل
            </p>
            <h2 className="gg-h2 gg-serif" data-reveal>
              أربع خطوات، من الحجز لحد الإرجاع.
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

        {/* Idea source: Cal.com (inline chips inside a big statement) */}
        <section className="gg-sec gg-statement">
          <div className="gg-w">
            <p className="gg-serif gg-big" data-reveal>
              العروسة اختارت <span className="gg-chip c1">فستان</span> وحددت{" "}
              <span className="gg-chip c2">يوم</span> والباقي{" "}
              <span className="gg-chip c3">✓ علينا</span>
            </p>
          </div>
        </section>

        {/* Idea source: Linear and Raycast (bento grid of unequal tiles) */}
        <section className="gg-sec" style={{ paddingTop: 0 }}>
          <div className="gg-w">
            <p className="gg-eyebrow" data-reveal>
              في الداخل
            </p>
            <h2 className="gg-h2 gg-serif" data-reveal>
              حاجات صغيرة بتفرق كل يوم.
            </h2>
            <div className="gg-bento" data-reveal-group>
              <div className="bt big">
                <h3 className="gg-serif">مفيش حجز مزدوج</h3>
                <p>
                  لو الفستان محجوز في اليوم ده، البرنامج بيقولك قبل ما تأكدي.
                </p>
                <div className="bt-vis">
                  <span className="dot ok">١٢</span>
                  <span className="dot bk">١٣</span>
                  <span className="dot ok">١٤</span>
                  <span className="dot bk">١٥</span>
                  <span className="dot bk">١٦</span>
                  <span className="dot ok">١٧</span>
                </div>
              </div>
              <div className="bt tint">
                <h3 className="gg-serif">العربون والمتبقي</h3>
                <p>الإجمالي ٢٬١٠٠ ج.م، مدفوع ٧٥٠، متبقي ١٬٣٥٠. لوحدهم.</p>
              </div>
              <div className="bt dark">
                <h3 className="gg-serif">كل فروعك</h3>
                <p>قويسنا وشبين الكوم على نفس الشاشة، وكل فرع بيشوف شغله.</p>
              </div>
              <div className="bt">
                <h3 className="gg-serif">مرتجعات</h3>
                <p>مين لازم يرجّع النهارده، ومين اتأخر.</p>
              </div>
              <div className="bt">
                <h3 className="gg-serif">رسالة واتساب جاهزة</h3>
                <p>
                  بنفس صيغة رسالة التأكيد اللي البرنامج بيبعتها فعلاً للعروسة.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Idea source: BuildOps (one template per product area: eyebrow, outcome headline, feature tiles, screenshot, alternating sides) */}
        <section id="features">
          {AREAS.map((a, i) => (
            <div className="gg-sec gg-area" key={a.eyebrow}>
              <div className={`gg-w gg-area-in${i % 2 ? " flip" : ""}`}>
                <div className="gg-area-txt">
                  <p className="gg-eyebrow" data-reveal>
                    {a.eyebrow}
                  </p>
                  <h2 className="gg-h2 gg-serif" data-reveal>
                    {a.title}
                  </h2>
                  <p className="gg-sub">{a.lead}</p>
                  <ul className="gg-tiles" data-reveal-group>
                    {a.tiles.map((t) => (
                      <li key={t.t}>
                        <span aria-hidden="true">{t.i}</span>
                        <b>{t.t}</b>
                        <small>{t.d}</small>
                      </li>
                    ))}
                  </ul>
                  <a className="gg-link" href="/try">
                    جرّبي البرنامج
                    <span aria-hidden="true" className="gg-arrow">
                      ←
                    </span>
                  </a>
                </div>
                <div className="gg-area-vis">
                  {a.shot ? (
                    <div className="gg-shot" data-reveal>
                      {/* biome-ignore lint/performance/noImgElement: static review asset */}
                      <img alt={a.alt} src={a.shot} />
                    </div>
                  ) : (
                    <div className="gg-phone">
                      <div className="gg-phone-in">
                        <div className="gg-phone-top">أتيليه الزمالك</div>
                        <div className="gg-bub">{MESSAGE}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Idea source: BuildOps (what makes us different: three bold-headed columns) */}
        <section className="gg-sec gg-diff">
          <div className="gg-w">
            <h2 className="gg-h2 gg-serif" data-reveal>
              ليه Gateling مختلف.
            </h2>
            <div className="gg-diff-grid" data-reveal-group>
              {DIFF.map((d) => (
                <div key={d.t}>
                  <h3 className="gg-serif">{d.t}</h3>
                  <p>{d.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Idea source: BuildOps (built for the trades: one card per specialty) */}
        <section className="gg-sec gg-built">
          <div className="gg-w">
            <p className="gg-eyebrow" data-reveal>
              مصمّم لشغلك
            </p>
            <h2 className="gg-h2 gg-serif" data-reveal>
              لكل نوع أتيليه، اللي يناسبه.
            </h2>
            <div className="gg-built-grid" data-reveal-group>
              {BUILT.map((b) => (
                <a className="gg-built-card" href="#start" key={b.t}>
                  <b className="gg-serif">{b.t}</b>
                  <span>{b.d}</span>
                  <i aria-hidden="true" className="gg-arrow">
                    ←
                  </i>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Idea source: Cal.com (a working widget instead of a screenshot) */}
        <section className="gg-sec" style={{ paddingTop: 0 }}>
          <div className="gg-w">
            <p className="gg-eyebrow" data-reveal>
              جرّبي بنفسك
            </p>
            <h2 className="gg-h2 gg-serif" data-reveal>
              اضغطي على يوم، شوفي إيه اللي بيحصل.
            </h2>
            <BookingDemo />
          </div>
        </section>

        {/* Idea source: Aesop, SSENSE and Jacquemus (editorial image band, big type on quiet imagery) */}
        <section className="gg-edit">
          <div className="gg-edit-row">
            {EDIT_BAND.map((e) => (
              // biome-ignore lint/performance/noImgElement: static review asset
              <img
                alt={e.alt}
                decoding="async"
                height={e.h}
                key={e.src}
                loading="lazy"
                src={e.src}
                width={e.w}
              />
            ))}
          </div>
          <div className="gg-w">
            <p className="gg-serif gg-edit-t" data-reveal>
              الفستان هو النجم. الباقي مسؤوليتنا.
            </p>
          </div>
        </section>

        <section className="gg-sec">
          <div className="gg-w">
            <p className="gg-eyebrow" data-reveal>
              شغّال فعلاً في أتيليه
            </p>
            <h2 className="gg-h2 gg-serif" data-reveal>
              أول أتيليه شغّال بالنظام، فرعين: قويسنا وشبين الكوم.
            </h2>
            <div className="gg-story" data-reveal>
              <div className="txt">
                <blockquote className="gg-serif">
                  استبدلت الورق والمتابعة بالتليفون بالنظام، وقدّرت إن الوقت
                  الإداري قلّ حوالي ٧٠٪.
                </blockquote>
                <p style={{ color: "#d3c8bb", marginTop: 16 }}>
                  صاحبة أول أتيليه شغّال بالنظام
                </p>
                <p className="gg-note" style={{ marginTop: 8 }}>
                  الرقم تقدير صاحبة الأتيليه نفسها، مش قياس مستقل. نص الاقتباس
                  صياغة لتقديرها.
                </p>
              </div>
              <div className="pic">
                {/* biome-ignore lint/performance/noImgElement: static review asset */}
                <img
                  alt="مكتب استقبال في أتيليه شغّال، والبرنامج مفتوح على اللابتوب"
                  decoding="async"
                  height={790}
                  loading="lazy"
                  src="/preview/story-desk.jpg"
                  width={1185}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="gg-sec" id="pricing" style={{ paddingTop: 0 }}>
          <div className="gg-w">
            <h2 className="gg-h2 gg-serif" data-reveal>
              {c.pricing.title}
            </h2>
            <p className="gg-sub">{c.pricing.lead}</p>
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
          </div>
        </section>

        <section className="gg-close" id="start">
          <div className="gg-w">
            <h2 className="gg-serif">كفاية دفاتر. خلّي الأتيليه يشتغل لوحده.</h2>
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
                locale="ar"
                whatsappNumber={env.SALES_WHATSAPP_NUMBER}
              />
            </div>
          </div>
        </section>

        {GUIDES.some((g) => visibleRows(g.family).length > 0) ? (
          <section className="gg-sec" style={{ paddingTop: 0 }}>
            <div className="gg-w">
              <p className="gg-eyebrow" data-reveal>
                للأتيليه اللي لسه بتدوّر
              </p>
              <h2 className="gg-h2 gg-serif" data-reveal>
                اقرأي قبل ما تقرري.
              </h2>
              <ul
                className="pg-cards three"
                data-reveal-group
                style={{ marginTop: 32 }}
              >
                {GUIDES.filter((g) => visibleRows(g.family).length > 0).map(
                  (g) => (
                    <li key={g.href}>
                      <a className="pg-card" href={g.href}>
                        <b>{g.t}</b>
                        <span>{g.d}</span>
                        <i>
                          افتح <span className="gg-arrow">←</span>
                        </i>
                      </a>
                    </li>
                  ),
                )}
              </ul>
            </div>
          </section>
        ) : null}

        <section className="gg-faq" id="faq">
          <div className="gg-w">
            <h2
              className="gg-h2 gg-serif"
              data-reveal
              style={{ marginBottom: 20 }}
            >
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
      <Footer locale="ar" />
    </div>
  );
}
