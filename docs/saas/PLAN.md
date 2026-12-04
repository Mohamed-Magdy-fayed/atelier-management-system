# Gateling Atelier as a self-serve SaaS: tenancy, signup, Paymob billing, client migration

Status: **approved by Megz 2026-12-04, Phase 0 in progress.** Written 2026-12-03.
Builds on, and does not replace, [`docs/multi-tenant/PLAN.md`](../multi-tenant/PLAN.md) (31 steps, P0-P7) and
[`docs/self-serve/PLAN.md`](../self-serve/PLAN.md) (free tier, sandbox, manual payment). Where this
document disagrees with those two, **this one wins** and says so in §9.

> Review status: reviewed with `/autoplan` on 2026-12-03 (CEO, design, engineering, DX). §10 holds the
> review log, the decision audit trail, the open questions it raised and an honest list of what that run
> did **not** cover. The earlier hand-run review is kept in §10 for history. Edits the review made to
> this document are marked *(autoplan)*.
>
> **Approved 2026-12-04**, with the answers in the box below. UC1 is closed: the switch is logged in
> `gateling.com/docs/focus.md` (gateling.com PR #98).

---

## 0. The short version

1. **Do not turn the client's live database into the platform.** The existing multi-tenant plan
   backfills "tenant #1" inside production. Here, both Vercel projects build from `main` and
   `vercel-build` runs `drizzle-kit migrate`, so merging step 06+ would run tenancy migrations on the
   client's live database. Instead: **new platform deployment + new Neon database**; the client stays
   untouched on a frozen release branch until a rehearsed cutover (§6).
2. **Tenancy:** shared database, `tenantId` on every tenant-owned table, composite FKs, procedure
   ladder, isolation test. Exactly the multi-tenant plan, steps 01-31, with two changes (§9).
3. **Signup:** apex `/get-started`, one transaction, free tier from second one, **no card, ever, for
   free** (matches the marketing promise "start free with one branch, no card").
4. **Plans:** Free (1 branch, 30 dresses, 20 reservations/month) and Paid (500 EGP per branch per
   month). The free tier *is* the trial. No timed trial.
5. **Paymob, in two stages.** v1 sells **prepaid months** through Paymob's checkout (card, wallet,
   InstaPay-style methods), a verified webhook extends `paidUntil`. v2 adds **opt-in auto-renew** on a
   saved card. Reason: many Egyptian owners pay by wallet, and wallets cannot be auto-debited; and
   auto-renew needs Paymob to enable tokenization and the subscription feature on our account.
6. **Paymob live mode is enabled** (Megz, 2026-12-03), so the earlier "live account may be blocked by a
   missing legal entity" risk is closed. Still open: whether tokenization (auto-renew, v2) and the
   subscription module are enabled on the account, and which payment methods the live integration
   carries. Build and test in test mode; keep test and live keys apart (§5.4).

### Megz's answers, 2026-12-04 (these win over anything below that disagrees)

| Item | Answer | What it changes |
|---|---|---|
| UC1 reopen the killed line | Yes (decision card 2026-12-03) | Logged in `focus.md`, gateling.com PR #98 |
| UC2 14-day demand check first | **No gate.** Messaging ads will send people to the existing links (`/try`, `/start`, WhatsApp) while Phases 0-3 are built | Funnel events on those pages are still wanted so the ads can be judged; they are not a gate |
| D6 move the client | **No: the client stays on his own deployment.** | Phase 7 (cutover) is dropped. `client/alkasry` stays as his permanent branch; fixes are cherry-picked |
| Q5 success and stop numbers | **Do not stop; build it** | No stop criterion; revisit only if Megz asks |
| Q7 InstaPay | **Paymob does not carry InstaPay.** InstaPay and Vodafone Cash transfers are paid manually and plans are activated by hand | The manual-payment flow and a minimal platform console to mark an invoice paid are **in scope for v1**, next to Paymob checkout |
| Q8 archived branches | They do not count toward limits | Written into §4 |
| Q9 adviser review of terms/data law | Yes | Terms and privacy are drafted, reviewed, then published |
| Tokenization and subscription module on Paymob | **Yes, both enabled** | Billing v2 (auto-renew) is feasible without waiting on Paymob |
| Q2 VAT | **Not VAT-registered yet** | Receipts, not tax invoices; no VAT line. Revisit at the registration threshold |

---

## 1. What the code and infrastructure show

| # | Finding | Evidence | Consequence |
|---|---|---|---|
| F1 | Single-tenant today: a `branches` table exists, but users, settings, catalog, storage paths, cache keys are global; `role === "admin"` bypasses every branch check | `src/features/system/shared/staff-access.ts`, `src/drizzle/schemas/` | Real tenancy work (steps 06-19) is unavoidable and is where leaks happen. |
| F2 | Each client is its own Vercel project **and** its own database. `aalaa-atelier-management-system` serves `atelier-alkasry.gateling.com`; `atelier-management-system` serves `atelier.gateling.com`; `atelier-demos` serves prospect demos | Vercel projects list | Per-client deployment is the current "tenancy". It works and must not be disturbed. |
| F3 | Both the client project and the marketing project last deployed from `main` at the same moment | Vercel `latestDeployment` timestamps | Any PR merged to `main` redeploys the client's live site. |
| F4 | `vercel-build` = `drizzle-kit migrate && next build` | `package.json` | Merging a schema PR migrates every project's database that builds from `main`. **Pin the client first** (§6.1). |
| F5 | Pricing promise is already public: 500 EGP/branch/month, free tier 1 branch / 30 dresses / 20 reservations per month, "no card" | `src/features/marketing/content.ts` (`PRICE_EGP`, `FREE_TIER`) | Limits and price are decided; code constants already exist. |
| F6 | Auth: global `users` (email/phone unique), credentials, OAuth (Google), WebAuthn passkeys, custom session cookie, `proxy.ts` gate. Roles are `admin/employee/customer` on `users` | `src/drizzle/schemas/auth/`, `src/proxy.ts` | Multi-tenant plan §B (global identity + `tenant_memberships`) fits. Passkeys declared disposable there; true here too for the new DB. |
| F7 | Inngest, Upstash Redis, Firebase storage, WhatsApp (WAPILOT env vars), Resend/nodemailer already wired | `package.json`, `src/integrations/` | Renewal and reminder jobs go on Inngest. Rate limits on Upstash. WhatsApp config must move per tenant (step 27). |
| F8 | `payments` already means "a customer's rental payment" | `src/drizzle/schemas/system/payments-table.ts` | SaaS billing is namespaced `subscriptions`, `invoices`, `billing_events`. Never extend `payments`. |
| F9 | `proxy.ts` excludes `/api`, so tRPC and webhooks never see the subdomain rewrite | multi-tenant plan finding 2 | Billing webhook lives under `/api`, tenant resolved from the invoice, never from the host. |
| F10 | Marketing, sandbox (`/try`), and a lead capture to gateling.com already exist | `src/app/try`, self-serve plan W1/W2 | Signup CTA reuses them; discovery verdict (kill) is the reason to instrument the funnel (§10). |

---

## 2. Tenancy model

Adopted unchanged from multi-tenant plan §A-§K: **Tenant → Branch → data**, shared DB, `tenantId` on
nine tenant-owned tables, composite FKs `(tenantId, branchId)`, users stay global identities with
`tenant_memberships (tenantId, userId, role owner|admin|employee|customer)`, `users.platformRole` as the
only cross-tenant authority, procedure ladder (`public → authed → tenant member → staff → admin → platform`),
`tenant_access_audit`, and a generic cross-tenant isolation test that must be shown to **fail** when a
predicate is removed (step 19). RLS stays deferred (P7) but gets a date (§7).

Billing tables sit in a **fourth** schema folder, `src/drizzle/schemas/billing/`.

## 3. Signup and onboarding

**Where:** apex host (`/get-started`), separate from per-tenant sign-in. Arabic first, English twin.

**Form (one screen, then a short checklist):** business name (ar/en), subdomain slug with live
availability, owner email + password or Google, phone (WhatsApp, normalised by `src/lib/phone.ts`),
first branch name. Currency fixed to EGP, timezone `Africa/Cairo`, locale `ar`. No card field.

**One transaction** (multi-tenant plan §P, step 29): validate slug against the regex and
`RESERVED_SLUGS` → create or reuse the global identity → tenant (`status=active`, `plan=free`; *(autoplan)* the multi-tenant plan's `trial` status is unused, because §4 says the free tier is the trial and there is no timed trial) → owner
membership → branch `MAIN` + branch membership → default settings → warm the Redis host key → redirect
to `https://<slug>.<root>` with a one-time handoff so the session is created on the tenant host. Slug
race handled by catching the unique violation.

**First-run checklist inside the tenant:** branch details and opening hours, logo and brand colour,
add dresses (or import CSV through the existing import feature), invite staff, share the public catalog
link. Progress stored on `tenants` so the dashboard can nudge.

**Abuse controls (cheap, transparent):** BotID on the signup route, Upstash rate limit per IP and per
phone, one free tenant per normalised phone and per verified email, disposable-email blocklist, email
verification required before WhatsApp sending and before any paid action. Self-serve plan §6 covers the
rest.

## 4. Plans, limits, enforcement

| | Free | Paid |
|---|---|---|
| Price | 0 EGP | 500 EGP per branch per month (list price, constant `PRICE_EGP`) |
| Branches | 1 | n, billed per branch |
| Dresses | 30 | unlimited |
| Reservations | 20 per calendar month (tenant timezone) | unlimited |
| Over limit | never delete or lock: reads and edits stay, creates are blocked with an upgrade sheet | n/a |

Limits stay code constants (`FREE_TIER`). One helper, `assertWithinPlan(ctx, "dress"|"reservation"|"branch")`,
called from the create mutations; dedicated tRPC error code so the UI opens the upgrade sheet instead of a
403. Nothing in the browser can set `plan` or `paidUntil`.

*(autoplan)* **Every write path that creates a dress, reservation or branch must go through the helper,
not just the create mutations.** The import router (10 procedures, CSV import of dresses and customers),
seeds, Inngest jobs and any future bulk path would otherwise sidestep the free tier. Put the check in
one shared service function that the mutations and the import both call, and add a test per path that
fails when the call is removed. Counting is count-then-insert, so two concurrent creates can overshoot
by one or two; that is accepted for a soft limit and documented in the helper, not "fixed" with locks.
Whether an archived branch counts toward the billed or free branch limit is a pricing call, listed as Q8.

Lifecycle: `free → paid (paidUntil in future) → grace (7 days after paidUntil) → free limits (data kept)`.
Cancelling never deletes; a tenant inactive 12 months can be archived by policy later (not in scope).

## 5. Paymob billing

### 5.1 What Paymob gives us (docs read 2026-12-03)
- **Intention API** (`POST /v1/intention/`, `Authorization: Token <secret key>`): one checkout for card,
  wallets and other methods; returns a `client_secret`; we pass `special_reference` (our invoice id),
  `notification_url`, `redirection_url`. Amounts are in piasters (cents).
- **Transaction processed callback**: POST to our URL, verified with an **HMAC (SHA-512)** over a fixed
  ordered set of fields using the dashboard HMAC secret. Sent on success or decline.
- **Card tokens / MIT**: first payment is customer-initiated and saves the card; the token arrives in a
  separate callback with its own HMAC field order. Later charges are merchant-initiated through a **MOTO**
  integration. Tokenization must be enabled on the integration by Paymob.
- **Subscription module**: plans with fixed `amount_cents` and frequency (7, 15, 30, 60, 90, 180, 360
  days), retry days, reminder days, suspend/resume/cancel APIs, its own callback HMAC
  (`"<trigger_type>for<subscription_data.id>"`). **Available to selected merchants only**; Paymob has to
  enable it on the account.

### 5.2 Design

**v1: prepaid periods (no special Paymob enablement).**
1. Owner opens Billing → picks branches and months (1, 3, 12 with an optional annual discount, Q4).
2. Server creates an `invoices` row (`pending`, amount from server-side price, unique `specialReference`)
   and a Paymob intention; browser is sent to Paymob checkout.
3. Paymob calls `POST /api/billing/paymob/webhook`. *(autoplan, rewritten)* Handler: enforce a body-size
   limit, parse the JSON, compute the HMAC-SHA512 over the **documented ordered field values** (not over
   the raw body; Paymob's HMAC is a field-concatenation scheme, and the `hmac` arrives as a query
   parameter, so re-read the HMAC page for the exact field list when building) and compare in constant
   time. Only then find the invoice by `merchant_order_id` (our `special_reference`) and check amount,
   currency, `success=true`, `pending=false`, not voided and not refunded. In **one** transaction:
   `INSERT` the `billing_events` row keyed on the Paymob transaction id with `ON CONFLICT DO NOTHING`,
   and only if a row was inserted mark the invoice `paid` and grant the entitlement (§5.3). Replays,
   concurrent duplicates and out-of-order callbacks then change nothing. Return 200 fast; never call
   out to Paymob inside the handler. The earlier draft confirmed every callback with the Transaction
   Inquiry API; Paymob's docs say inquiry is for manual checks and as a **fallback when a callback is
   missed**, and it needs a separate API-key bearer token, so it belongs in the reconciliation job below,
   not in the hot path. The browser redirect only shows a status page and never grants anything.
   A payment that arrives after the invoice expired is still accepted (we have the money) and granted.
3b. **Reconciliation job** (Inngest, every 15 minutes): for invoices `pending` longer than 30 minutes,
   look up the transaction by `special_reference` through Transaction Inquiry and apply the same
   idempotent grant. Paymob sends a callback only on success or decline, so an abandoned checkout or a
   wallet that never confirms produces no callback at all; the same job expires invoices after 24 hours.
3c. **Refunds and voids** arrive as callbacks (`is_refunded`, `is_voided`). Handler marks the invoice
   `refunded`, writes the event, and **ends the matching entitlement**; it never deletes data.
4. Receipt by email and WhatsApp. Reminders at 7 and 2 days before expiry and the grace-to-free switch run
   from **one daily Inngest sweep** that reads current entitlements (idempotent, survives extensions and
   plan changes), not from per-tenant scheduled sleeps that go stale when a tenant pays early. 7-day grace.

**v2: opt-in auto-renew.** Customer ticks "renew automatically" on a card payment; the CIT saves the
token (callback verified, token stored encrypted, never the PAN). An Inngest renewal job charges the
token (MIT, MOTO integration) a few days before expiry, with retries on days 1/3/5 and a clear "payment
failed, update card" notice. Alternative: Paymob's subscription module if Paymob enables it; its fixed
per-plan amount makes per-branch quantity changes awkward (cancel and recreate), which is why our own
renewal loop is the recommendation. Both sit behind one `BillingProvider` interface so we can switch.

**Manual fallback (already designed in self-serve §5.3):** InstaPay or Vodafone Cash transfer with a
reference code, Megz marks paid in a minimal platform console. Keep it: it is the bridge until the
Paymob account is live.

### 5.3 Data (new `billing` schema, generated migrations only, never `db:push`)
- *(autoplan, replaces a single `subscriptions.paidUntil`)* `entitlements`: `tenantId`, `invoiceId`,
  `branchSlots`, `validFrom`, `validUntil`, `endedAt` nullable. A tenant's paid branch capacity right now
  is the sum of `branchSlots` over rows where `validFrom <= now < validUntil` and `endedAt` is null. Why:
  one `paidUntil` plus `billedBranches` cannot say what happens when an owner adds a branch halfway
  through a paid month, pays for 3 months and then 1 more branch, or gets a refund. With entitlement
  rows each purchase is its own slice, there is no proration, a refund ends exactly one slice, and
  `paidUntil` for display is just `max(validUntil)`. A purchase starts at `max(now, latest validUntil of
  the same tenant)` **at payment time**, not at invoice creation, so an invoice paid late cannot
  backdate itself. The free tier is the absence of a live entitlement; there is no row for it.
- `subscriptions` (v2 only): `tenantId` (unique), `autoRenew`, `paymobCardTokenEnc`, `status`,
  timestamps. Not built in v1.
- `invoices`: `tenantId`, number, `amountCents` (integer), `currency`, `months`, `branchSlots`,
  `status` (`pending|paid|failed|expired|refunded`), `provider` (`paymob|manual`),
  `specialReference` unique, `paymobOrderId`, `paymobTransactionId` unique nullable. Period dates live on
  the entitlement, not the invoice.
- `billing_events`: append-only log (raw payload hash, type, actor, invoice, Paymob transaction id with a
  unique index, which is what makes the webhook idempotent), the audit trail.
- `tenants.plan`, `tenants.status` driven only by billing code paths; `plan` is derived from live
  entitlements by the daily sweep, never set by hand.

### 5.4 Security (mandatory `security` review before merge)
Webhook is unauthenticated by design, so: HMAC verify before any side effect, constant-time
compare, body-size limit, replay safety via the unique transaction id, amounts and currency always taken
from our DB (never from the callback), reconciliation as the fallback for missed callbacks. *(autoplan)*
The platform console gives one account cross-tenant power and can mark invoices paid by hand: that
account needs a passkey (WebAuthn is already built), every action goes to `billing_events` and
`tenant_access_audit`, and "mark paid" needs a reason field. In v2, name where the card-token encryption
key lives and how it rotates before any token is stored. Secrets (API key, secret key, HMAC secret, integration ids) in env, never in the repo, tenant
settings or logs. Card tokens encrypted at rest, only ever read by the renewal job. Billing mutations are
`tenantOwner` only; platform console is `platformProcedure` only. Test mode and live mode keys cannot mix
(guard at boot). Egypt: e-invoicing (ETA) and VAT treatment need an accountant's answer (Q2).

### 5.5 Billing screens and states *(autoplan, from the design review)*

Arabic first, RTL, phone first (owners will pay from a phone). Money is formatted with Arabic-Indic or
Western digits according to the tenant locale setting, always with "ج.م" or "EGP" beside it; the amount
is a left-to-right island inside an RTL line.

| State | What the owner sees | Can create dresses / reservations |
|---|---|---|
| Free, under limits | Usage meters (dresses 12 of 30, reservations this month 8 of 20), "Upgrade" | yes |
| Free, at a limit | Upgrade sheet when the blocked create is attempted: price per branch, what stays usable | blocked for that kind only |
| Checkout started, not returned | Invoice "pending" with a **Continue payment** link while the intention is valid, and **Start again** after it expires | as before |
| Paid, wallet or kiosk still confirming | "We are waiting for your payment to confirm, usually a few minutes." Never "failed" | as before |
| Declined | Reason in plain words from Paymob's response, **Try again** and "pay by transfer" | as before |
| Paid | Receipt (email and WhatsApp, Arabic), entitlement dates | yes |
| 7 and 2 days before expiry | Banner with the date and a renew button | yes |
| Grace (7 days after expiry) | Banner "N days left before limits return" | yes |
| Lapsed | Free-tier rules; over-limit data stays readable and editable | blocked only above the free limits |

Billing mutations are owner-only; employees see the plan state read-only. Closing the checkout tab or a
browser crash at redirect time must leave a recoverable invoice, which is why the invoice page, not the
redirect, is the source of truth. The signup slug field suggests a transliterated slug from an Arabic
business name (Arabic text alone yields an empty ASCII slug), shows the final address `https://<slug>.<root>`
in a left-to-right island, and checks availability with a debounce.

## 6. Moving Alaa El-Kasry's live client in

**Principle:** the live site, its database and its domain are never edited in place. We build beside it,
rehearse on copies, and switch only when it is boring.

### 6.1 Protect it now (before any schema PR merges to `main`)
- Create branch `client/alkasry` from today's `main`; set it as the **production branch** of the Vercel
  project `aalaa-atelier-management-system`. Verify the next `main` merge does **not** redeploy it.
- Take a restorable Neon snapshot of the client database; rehearse a restore once.
- Keep `main` free of client-specific code. Client bug fixes are cherry-picked onto `client/alkasry`.
- *(autoplan)* **Pinning the production branch does not stop preview builds.** `vercel-build` runs
  `drizzle-kit migrate`, and every pushed branch or PR gets a Vercel preview build in any project linked
  to this repo. If that project's Preview environment holds the live `DATABASE_URL`, a schema PR migrates
  the client's database from a preview build, pinned or not. Before the first schema PR: for each Vercel
  project linked to this repo (client, `atelier.gateling.com`, `atelier-demos` and any other), check
  that the Preview environment points at a throwaway database or has previews turned off for that
  project (an Ignored Build Step), comparing variable *names and targets* only. Also confirm which
  branch Vercel treats as production: the repo still has a `production` branch last touched
  2026-11-18, and F3 says the live deployments follow `main`. Do not rely on F3 until that is checked.
- Same pinning decision for `atelier.gateling.com`: its project only needs the marketing + sandbox code,
  and its database must be checked for what it holds (Q3).

### 6.2 Platform environment
New Vercel project (or repurpose `atelier.gateling.com` once Q3 is answered) with a **new Neon project**,
its own env vars, Upstash namespace and Firebase prefix. Starts empty, so steps 07-08 of the multi-tenant
plan (backfill and constraint swap) run on an empty database and lose their danger.

### 6.3 Cutover (a planned 30-60 minute window, announced to the client)
0. *(autoplan)* **Preconditions that are not code:** the client has agreed to move onto a shared platform
   (not only to the window), including who hosts the data and what happens if Gateling stops; the
   client's own WhatsApp and email settings are re-entered into the tenant's settings through the
   settings UI (no secret value is copied through logs or this repo); and a staff passkey re-enrolment
   plan exists, because "passkeys are disposable" was true for an empty platform, not for the client's
   working staff.
1. Freeze: client site read-only banner, then stop writes. *(autoplan)* A banner does not stop writes.
   Read-only needs a mechanism that exists before the window: a switch on `client/alkasry` that makes
   mutations return a clear error, or a revoked write role on the database. Build and rehearse it first.
2. Run the import script (new, modelled on `scripts/migrations/`) from the client DB into a new tenant
   `alkasry` on the platform DB: every table, new `tenantId`, original ids preserved, original timestamps
   preserved, images re-pointed under the tenant's Firebase prefix (copy, not move). Idempotent and
   re-runnable.
3. Verify with row counts per table, sums of payments, reservation counts, a sample of customers and
   dresses side by side, and the client's own team checking one reservation end to end.
4. Re-point the `atelier-alkasry.gateling.com` domain to the platform as that tenant's custom domain
   (step 25 supports exactly one). Users re-create passkeys (passkeys are disposable).
5. **Rollback** is flipping the domain back to the old Vercel project; its database was never written to
   after the freeze, so nothing is lost. Keep the old project alive 30 days read-only.
   *(autoplan)* This is true only until the first real write lands on the platform. After that, flipping
   back silently drops the client's new reservations and payments. State the point of no return in the
   runbook (for example "rollback is allowed until the client's team has saved their first reservation
   on the new host; after that we fix forward"), and have the client's team do that first save last,
   during the window, so the decision is made on purpose and not by accident.
6. Rehearse the whole cutover **at least three times** on a Neon branch restored from the client's data.
No cutover is scheduled until the client agrees to the window.

## 7. Phases and pull requests (each PR → `main`, squash-merge; gates: `npm run typecheck`, `npm run lint`, `npm run build`, and from Phase 0 the test job below)

*(autoplan)* The old reference to `standards/quality-gates.md` pointed at a file that does not exist in
this repo; the gates above are what `package.json` actually provides.

| Phase | Content | PRs | Gate |
|---|---|---|---|
| **0 Safety** | Pin client project to `client/alkasry`; **audit every Vercel project linked to this repo and its Preview environment (§6.1)**; snapshot + restore rehearsal; answer UC1, UC2, Q1-Q4; Paymob sandbox keys. *(autoplan)* **Plus test foundations, because the repo has none:** no test runner in `package.json`, no `*.test.ts` files and no `.github/workflows`, so the isolation test, webhook tests and limit tests have nowhere to run. Add Vitest, a `test` script, and a GitHub Actions job (typecheck, lint, test, with a Postgres service container from the existing `docker-compose.yml` image). | 2-3 small PRs (CI + runner only, no schema) | Next `main` merge leaves the client untouched; a deliberately failing test turns CI red |
| **1 Tenancy core** | Multi-tenant steps 01-19 (migration safety, upload hole is done, rename, barrel cycle, tenancy tables, backfill, constraints, tenant-aware seeds, resolver, context, ladder, compiler sweep, authorization rewrite, one PR per router domain, isolation test). *(autoplan)* **Decision recorded here, replaces the open question before step 15:** steps 15-19 land on a long-lived `integration/tenancy` branch and merge to `main` only when step 19 is green. With no CI today, "red CI on main" would just mean a broken build deploying to the marketing project. | ~25 | Step 19 isolation suite green, in CI, and proven to fail when a predicate is removed |
| **2 Hosts and routing** | Steps 20-25: `/s/[subdomain]` move, proxy rewrite, OAuth handoff, cookies and WebAuthn RP ID, cache tags, wildcard domain | 6 | Two tenants on two subdomains in preview |
| **3 Integrations** | Steps 26-28: Firebase tenant prefixes, per-tenant WhatsApp config, Inngest/email identity | 3 | Second tenant sends with its own identity |
| **4 Signup** | Step 29-30 plus plan limits (`assertWithinPlan`, on every create path including import), onboarding checklist, abuse controls. *(autoplan)* Plus: terms of service and privacy policy pages (ar + en), a tenant data export (CSV/ZIP of its own rows), and a tenant deletion/closure path; see Q9 | ~7 | A stranger can sign up, hit the free limits (also through CSV import), see the upgrade sheet; an owner can export and close their account |
| **5 Billing v1** | `billing` schema (`entitlements`, `invoices`, `billing_events`), Paymob client (test mode), invoice + checkout, verified webhook, reconciliation job, refund/void handling, daily sweep, billing UI, minimal platform console with manual mark-paid. *(autoplan)* Every UI PR in Phases 4-5 runs `/ui-scan --plan` first and `/ui-scan` on touched files (RTL, i18n, states), as the global rules require. | ~7 | Test-mode payment grants an entitlement; forged, replayed, concurrent-duplicate, out-of-order, late and refunded callbacks behave as the §10 test table says; security review passed |
| **6 Acceptance** | Step 31 (second real tenant, colliding keys) | 1 | Zero leakage, evidence committed |
| **7 Client cutover** | Import script, rehearsals, window, domain switch | 1-2 | §6.3 steps 1-6 |
| **8 Billing v2** | Saved card + auto-renew, dunning; Postgres RLS; platform console polish | later | Dated, not "someday" |

Rough size: phases 1-3 are the bulk (about 35 PRs, mostly mechanical); phases 0, 4 and 5 about 15 more.
In Megz's "build weekend" rhythm this is a multi-week programme, so each phase ends in a shippable, safe
state and the plan can pause between them. *(autoplan)* Keep a `docs/saas/PROGRESS.md` tracker in the
same format as `docs/multi-tenant/PROGRESS.md` (Started / PR / Merged per step), and write phases 0, 4
and 5 as paste-ready step prompts like the multi-tenant plan does, so an AI session can pick up any step
cold. Phases 1-3 already have prompts.

### 7.1 Developer workflow *(autoplan, from the DX review)*

Target: a fresh clone reaches "two tenants on `a.localhost` and `b.localhost`, a sandbox payment granting
an entitlement" in under 30 minutes, for a person or an AI session. That needs, as Phase 0 and 5
deliverables:
- `.env.example` listing every new variable **by name only** (Paymob keys, HMAC secret, integration ids,
  root domain, encryption key), with a boot guard that refuses to start if test and live keys are mixed.
- `npm run seed:tenants` (multi-tenant step 05 and 09) creating the two-tenant profile.
- A script `scripts/paymob-fake-callback.mjs` that signs and POSTs a callback fixture to the local webhook
  (success, decline, pending, refund, replay), so billing is testable without a public tunnel. Paymob's own
  webhook testing tool covers the real format once, against a preview deployment.
- Chrome resolves `*.localhost` to loopback, so subdomain routing works locally without hosts-file edits;
  confirm the same for Firefox and Safari in the dev docs.
- One Playwright test for the happy path (signup, hit limit, pay in sandbox, limit lifted) behind the
  same CI job once Phase 5 lands.

## 8. Decisions and questions for Megz

| # | Question | Recommendation |
|---|---|---|
| **D1** | Platform in a **new** deployment and database, client stays pinned until a rehearsed cutover (§0, §6) | Yes. The alternative (migrate the client's live DB in place) is faster but puts a paying client at risk on every merge. |
| **D2** | Tenant hostnames: `<slug>.atelier.gateling.com` (needs `atelier.gateling.com` delegated to Vercel DNS for the wildcard) or a separate root domain | `<slug>.atelier.gateling.com`, after checking where gateling.com DNS lives (Q4) |
| **D3** | Billing v1 = prepaid months via Paymob checkout, auto-renew in v2 | Yes (§0.5) |
| **D4** | Annual prepay discount (for example 12 months for 10) | Optional; default no discount until the first 3 payers |
| **D5** | The self-serve plan's gate ("3 paying managed shops before multi-tenant") | Overridden by your request. *(autoplan correction)* The earlier draft said this was recorded in `docs/focus.md`. It is not: that file lives in the `gateling.com` repo, its last decision-log row is 2026-12-03 (ops panel) and Line B is still marked killed. See UC1. |
| **UC1** | **Reopening a killed line.** `gateling.com/docs/focus.md` says atelier SaaS was killed on 2026-11-28 and "reopen only if an atelier owner comes in through Line A asking for exactly this". Its track check says to stop and confirm before work on a killed line, then log the switch in its decision log. | Decide yes or no. If yes, a one-line switch with your reason goes into that decision log in the same change that approves this plan. Until then this plan stays "for approval". |
| **UC2** | **No demand evidence yet, 45-plus PRs of cost.** The kill verdict was "no owner wanted to buy". Free self-serve is a different bet, but the plan spends the whole of Phases 1-3 (about 35 PRs) before any stranger can sign up. The cheap demand test already exists (`/try` sandbox, `/start` questionnaire, WhatsApp link). | Keep your override, but add a soft gate: run the existing `/try` and `/start` with funnel events for 14 days during Phase 0 and look at the number before starting Phase 1. Alternative: keep the plan as written. Your call; this review does not change the sequencing. |
| **D6** | Is moving the client onto the platform (Phase 7) required, or may Alaa El-Kasry stay on his own deployment indefinitely? Moving earns no revenue and carries the highest risk; staying means `client/alkasry` drifts from `main` and every client fix is cherry-picked forever. | Treat Phase 7 as optional and decide after Phase 6. Do not promise the client a move. |
| **Q1** | ~~Do you have a live Paymob merchant account?~~ **Answered 2026-12-03: live mode is enabled.** Remaining: are tokenization (v2 auto-renew) and the subscription module enabled, and which methods does the live integration carry (card, wallet, kiosk)? | Check in the Paymob dashboard; none of it blocks v1. Manual transfer stays as a fallback only |
| **Q2** | VAT and Egyptian e-invoicing for subscription receipts: ask your accountant | Receipts only in v1, flag in UI |
| **Q3** | What does the `atelier.gateling.com` project's database hold today (leads? demo data?) | I check the env var *names* only and report |
| **Q4** | ~~Where is gateling.com DNS hosted?~~ **Answered 2026-12-03: hosted on Vercel.** Wildcard `*.atelier.gateling.com` is therefore possible with Vercel nameservers | D2 stands: `<slug>.atelier.gateling.com` |
| **Q5** | What does success look like, and when do you stop? Suggested placeholder, yours to change: stop and re-plan if fewer than N tenants have created a first reservation 60 days after signup opens, and name N. At 500 EGP per branch per month, 20 paying branches is 10,000 EGP a month before Paymob fees (fee rates not verified in this review). | You set the numbers; the plan records them in `docs/saas/PROGRESS.md` |
| **Q6** | The "about $10" label for 500 EGP: who updates it when the exchange rate moves? | Show EGP only on the pricing page; keep USD out of the product |
| **Q7** | Does Paymob (or any other Egyptian provider you hold) support InstaPay transfers, or only cards, wallets and kiosk? The plan says "InstaPay-style methods"; this review found nothing in Paymob's docs confirming InstaPay. | Treat InstaPay as the manual flow only until you confirm it in your Paymob dashboard |
| **Q8** | Does an archived branch count toward the free-tier branch limit and toward billed branches? | Archived does not count; data stays. Pricing call, so yours |
| **Q9** | Terms, privacy and data export: tenants hold their customers' names and phone numbers, which makes Gateling a processor of other businesses' personal data. Does your adviser or accountant want to review the terms and Egypt's personal data protection law (Law 151 of 2020) before signup opens? | Yes, before Phase 4 ships; draft the pages, don't publish unreviewed |

## 9. Where this plan overrides the older two

- **Multi-tenant steps 07-08 and "Existing prod data: backfilled into tenant #1"** → the platform starts
  on an empty new database; the client arrives later by import (§6). Steps 07-08 stay (they build the
  constraints) but run on empty data.
- **Self-serve §5.3 "card-based self-billing stays deferred"** → Paymob is now in scope (§5), manual flow kept
  as fallback.
- The sequencing gate in self-serve §0 is dropped (D5), **pending UC1 and UC2**.
- *(autoplan)* Self-serve §5.3's single `paidUntil` with one-month-per-branch-month extension is replaced by
  `entitlements` (§5.3 here).

## 10. Plan review

### 10.0 Earlier hand-run review (kept for history; superseded by 10.1)

**Product.** The kill verdict (14-28 Nov) says no owner wanted to buy a sales call. Self-serve is a
different bet (no call, free tier, an owner can try alone), but it is still a bet. So: (a) the free
tier and "no card" promise carry the funnel, billing waits behind signup; (b) instrument the funnel from
day one (signup started, tenant created, first dress added, first reservation, limit hit, upgrade
viewed, paid) in the existing ops dashboard so a quiet month is visible quickly; (c) a Paymob live
account is not on the critical path, because the manual flow can take the first payers. *Changed:*
billing v1 moved behind signup, manual flow kept, funnel events added.

**Design.** Arabic-first and RTL are non-negotiable for signup, the upgrade sheet and billing screens.
One-screen signup, no card field, slug availability shown live with a visible preview of the final
address; failure states for taken slug, wrong password on an existing email, payment declined, and
payment pending (wallets confirm minutes later: show "pending" rather than "failed"). The upgrade
sheet states the price per branch and what stays usable over the limit. *Changed:* pending-payment
state and "nothing is deleted" copy added.

**Engineering.** Biggest risks: P3 authorization refactor (leak = breach), migrations running on live
data at merge time (F3-F4), webhook forgery and replays, slug races, host-header trust. Mitigations are
in §2, §5.4 and §6.1: pin first, isolation test must fail when a predicate is removed, HMAC + server
confirmation + unique ids, catch unique violation, tenant from `Host` never from a header. P3 needs the
red-CI-or-integration-branch decision recorded in `docs/multi-tenant/PROGRESS.md` before step 15.
*Changed:* §6.1 added; empty platform DB removes the most dangerous migration.

---

### 10.1 Review log: `/autoplan` run of 2026-12-03

**How this run was done, stated plainly.** One reviewer (Claude), inline, in a worktree of branch
`claude/project-thread-r4njud`, working through the CEO, design, engineering and DX questions against the
plan, the repo and Paymob's public docs. **Not run:** the skill's separate native sub-agent voices, the
Codex outside voice (installed on this PC but skipped to keep the run short), the spec-review loop, and
the skill's snapshot and phase-close bookkeeping. Every finding below is therefore single-reviewer.
The tool's own scope check said UI scope was absent (no visual nouns matched) and developer scope was
present (matched on "webhook", "API"); I ran the design review anyway because the plan has signup and
billing screens, and ran DX in its narrow sense: how easily Megz or an AI session can build and test
this. Not re-verified: the Vercel project facts F2 and F3 (checking them means reading project
configuration that can contain secrets, so I did not), and Paymob fee rates and subscription-module
availability. Paymob statements were checked against its public docs as served on 2026-12-03 (pages dated
June to November 2026).

**Reality checks against the repo (all static reads of commit `fda96f4`).**

| Claim in the plan | Result |
|---|---|
| `vercel-build` = `drizzle-kit migrate && next build` (F4) | True, `package.json:9` |
| `PRICE_EGP` 500 and `FREE_TIER` 1 / 30 / 20 exist (F5) | True, `src/features/marketing/content.ts:15,19` |
| `proxy.ts` matcher excludes `/api` (F9) | True, `src/proxy.ts:126` |
| `role === "admin"` bypasses branch checks (F1) | True, `src/features/system/shared/staff-access.ts:28,54,74,100` |
| "Recorded in `docs/focus.md`" (D5) | **False.** File is in the `gateling.com` repo, no such entry, Line B still killed |
| "`standards/quality-gates.md`" (§7 heading) | **False.** No such file in either repo |
| CI and tests exist for the isolation test to run in | **False.** No `.github/workflows`, no test runner in `package.json`, no `*.test.*` files |
| Only the client project needs pinning | **Incomplete.** Preview builds of any branch run `vercel-build` too |
| Webhook should confirm with Transaction Inquiry on every callback | **Contradicts Paymob docs**: inquiry is for manual checks or a missed-callback fallback |

#### CEO review (strategy, scope)

- **Premise.** The plan solves a real thing for Megz (a product that sells itself without calls) but
  rests on an unproven premise: that a stranger will sign up and then pay. The only market evidence on
  file is the opposite, and the track page says to stop and confirm before touching a killed line.
  → **UC1** and **UC2** (§8). Both are User Challenges: they question the goal, so they were *not*
  applied; the plan only states them and refuses to call itself approved.
- **Tenancy model.** Shared database with `tenantId` is right for a 500 EGP product: a database per tenant
  would cost more to run than it earns. Examined, no change.
- **Alternatives.** The cheaper path (managed per-client installs, self-serve plan Phase A) is kept
  visible through UC2 rather than silently dropped.
- **Scope.** Phase 7 (client cutover) is high risk, earns nothing and may not be wanted → **D6** makes it
  optional. Missing launch scope added: terms and privacy pages, tenant data export and closure (Q9),
  success and stop criteria (Q5), tenant-level restore (see failure modes), support path.
- **Dream state.** Today: one hand-run deployment per client. 12 months: owners sign up alone, pay by
  wallet or card, Megz touches only the platform console. The plan moves there, but only after Phases 0-5
  (about 50 PRs); until then nothing ships to a stranger.
- **Not in scope (kept deferred):** RLS, Paymob subscription module, ETA e-invoicing, custom domains
  beyond tenant #1, annual discount, multi-currency, tenant archival after 12 idle months.

Error and rescue (selected rows; the full list is the test table below):

| Failure | Handled by | User sees |
|---|---|---|
| Callback never arrives (abandon, wallet timeout) | 15-minute reconciliation, 24 h expiry | "waiting", then "start again" |
| Callback arrives twice, at once | unique transaction id on `billing_events`, one transaction | one receipt |
| Callback forged | HMAC check first | nothing, 401 logged |
| Customer pays after invoice expired | accept and grant | paid |
| Refund or void | callback ends the entitlement | plan lapses to free rules, data kept |
| Paymob down at checkout | invoice stays `pending`, manual transfer offered | "pay by transfer" |
| One tenant asks to restore "yesterday" | **gap**: shared DB means Neon point-in-time restore affects everyone | see the gap note below |

**Gap logged, not solved here:** restoring a single tenant's data from a shared database needs a
restore-to-branch plus a per-tenant export or re-import tool. Add it to Phase 4's export work and
state the recovery promise in the terms. Owner: Phase 4.

#### Design review (signup, upgrade, billing screens)

Scored by what the plan specifies, 10 = shippable spec: information architecture 7, states 6 → 9 after
§5.5, RTL and Arabic 7 → 8, mobile 6 → 8, accessibility 5 (nothing said; now falls to the `/ui-scan` gate),
visual direction n/a (plan does not choose one; `/ui-scan --plan` per UI PR owns it).
Changed: full billing state table with the pending-wallet state, "continue payment" recovery, slug
transliteration for Arabic names, LTR islands for amounts and addresses, owner-only billing with
read-only for staff, `/ui-scan` wired into Phases 4-5. Open for the build: success and error copy in
Arabic needs a native reader.

#### Engineering review (architecture, tests, failure modes)

Findings and what happened to each:

| # | Finding | Severity | Action |
|---|---|---|---|
| E1 | Webhook called Transaction Inquiry per callback; Paymob says fallback only; adds latency and a failure mode | High | Rewritten §5.2 steps 3, 3b |
| E2 | "Read the raw body" HMAC wording is wrong for Paymob's field-concatenation scheme and disagrees with the plan's own §5.1 | High | Fixed §5.2 step 3; re-read the HMAC page when building |
| E3 | Idempotency described but not specified: check-then-update double-extends under concurrency | High | `ON CONFLICT DO NOTHING` on transaction id, same transaction as the grant |
| E4 | Single `paidUntil` + `billedBranches` cannot express mid-period branch changes, multi-month purchases, refunds | High | `entitlements` table, §5.3 |
| E5 | Period start taken at invoice creation lets a late payment backdate | Medium | Start at payment time from `max(now, latest validUntil)` |
| E6 | Preview builds can migrate a live database; pinning the production branch does not prevent it | **Critical** (if Preview env holds a live DB URL; unverified) | §6.1, Phase 0 gate |
| E7 | No CI, no test runner, so the step-19 isolation test and every webhook test have no home; "red CI on main" is meaningless | **Critical** to the plan's own safety story | Phase 0 test foundations, §7 |
| E8 | Free-tier limits bypassed by CSV import and other create paths | High | Shared service check on every path, §4 |
| E9 | `status=trial` vs "no timed trial" | Low | Fixed §3 |
| E10 | No handling of refunds/voids, abandoned checkouts, or wallet pending | High | §5.2 steps 3b, 3c |
| E11 | Per-tenant scheduled reminders go stale when tenant pays early | Medium | One daily idempotent sweep |
| E12 | "Read-only banner" does not stop writes at cutover; rollback silently loses data after first platform write | High | §6.3 steps 0, 1, 5 |
| E13 | Platform console is a single super-account with manual mark-paid | Medium | Passkey, audit, reason field, §5.4 |
| E14 | P3 branching decision left open | Medium | Decided: `integration/tenancy`, §7 |
| E15 | Two-tenant restore, observability and runbooks absent | Medium | Logged as gap above; see below |

Architecture, as the plan now stands:

```
signup (apex) ──► tenant tx ──► <slug>.root ──► tRPC ladder ──► shared Postgres (tenantId everywhere)
                                                        │
 owner ─► Billing ─► invoice(pending) ─► Paymob checkout ─► (card | wallet | kiosk)
                          ▲                                       │ notification_url
        15-min reconcile ─┤                         POST /api/billing/paymob/webhook
        (inquiry fallback)│                        HMAC ► idempotent tx ► entitlement + billing_events
                          └────── daily sweep: reminders, grace, plan = f(live entitlements) ◄─ Inngest
```

Test table the Phase 5 PRs must cover (each also a regression test that fails if the guard is removed):
forged HMAC; replay; two concurrent duplicates; out-of-order (decline after success, success after
expiry); amount or currency mismatch; unknown `special_reference`; refund then lapse; wallet pending then
success; reconciliation grants a missed callback; grant starts from `max(now, latest validUntil)`;
limit blocked on dress, reservation, branch **and CSV import**; plan returns to free rules after grace
with data intact; test and live keys mixed refuses to boot.

Observability to ship with Phase 5, not after: alerts on HMAC failures, pending invoices older than
1 hour, reconciliation mismatches, and a tenant whose callbacks stop; a runbook page for "customer paid
but not upgraded" (look up by `special_reference`, run reconciliation by hand, mark paid with a reason).
Surface it in the existing ops panel.

#### DX review (build and test experience)

Developer scope here means Megz and AI sessions building a 45-PR programme, not outside developers.
Initial 5/10: strong step prompts for Phases 1-3, none for 0, 4, 5; no tracker for this plan; no local way
to test a webhook; no test runner. After the changes (§7, §7.1): 8/10. Target time from fresh clone to two
tenants plus a sandbox payment: under 30 minutes. Remaining gap: the Paymob sandbox account and keys are
Megz's to create, and Paymob's wallet flow cannot be fully exercised in sandbox.

#### Cross-phase themes

1. **The plan's safety claims outran the repo.** A false "recorded in focus.md", a missing standards file,
   an assumed CI, an assumed Preview isolation. Check, then claim.
2. **Money paths need an exit that does not depend on the happy callback**: reconciliation, expiry, manual
   mark-paid. Raised by CEO, engineering and design independently.
3. **The live client is protected on one axis (production branch) and exposed on another (previews, writes
   after cutover).**

#### Decision audit trail

| # | Phase | Decision | Class | Principle | Rejected |
|---|---|---|---|---|---|
| 1 | CEO | Do not apply UC1/UC2; state them and mark plan not approved | User Challenge | Never auto-decide a change to the goal | Silently re-sequence or silently accept |
| 2 | CEO | Phase 7 optional (D6) | Taste | P3 pragmatic | Mandatory cutover |
| 3 | CEO | Keep shared-DB tenancy | Mechanical | P5 | DB per tenant |
| 4 | CEO | Add ToS/privacy/export/closure and success-criteria questions | Mechanical | P1 | Defer all to later |
| 5 | Design | Pending-wallet state, continue-payment link, slug transliteration, LTR islands | Mechanical | P1 | Leave to build time |
| 6 | Eng | Webhook HMAC-only + reconcile job instead of per-callback inquiry | Mechanical | P5, Paymob docs | Keep inquiry in hot path |
| 7 | Eng | `entitlements` instead of one `paidUntil` | Taste | P5 | Keep subscription row and prorate |
| 8 | Eng | Test foundations in Phase 0 | Mechanical | P1 | Assume CI exists |
| 9 | Eng | `integration/tenancy` branch for steps 15-19 | Taste | P3 | Red main |
| 10 | Eng | Archived-branch counting left as a question (Q8) | Money | Money and pricing go back to Megz | Decide it here |
| 11 | DX | Local fake-callback script and 30-minute target | Mechanical | P1 | Test only in preview |

#### Questions that came back for Megz

UC1 (reopen the killed line?), UC2 (14-day demand check before Phase 1?), D6 (is the client move
optional?), Q5 (success and stop numbers), Q7 (is InstaPay supported by your Paymob?), Q8 (archived
branches), Q9 (adviser review of terms and data law), plus the older Q2 and Q3 (Q1 and Q4 are now answered). Nothing here touched the live
client, Vercel, Neon or Paymob, and no secret value was read.
