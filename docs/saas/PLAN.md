# Gateling Atelier as a self-serve SaaS: tenancy, signup, Paymob billing, client migration

Status: **plan for approval, nothing built.** Written 2026-12-03.
Builds on, and does not replace, [`docs/multi-tenant/PLAN.md`](../multi-tenant/PLAN.md) (31 steps, P0-P7) and
[`docs/self-serve/PLAN.md`](../self-serve/PLAN.md) (free tier, sandbox, manual payment). Where this
document disagrees with those two, **this one wins** and says so in §9.

> Review status: the real `/autoplan` skill (gstack, on Megz's PC) was not reachable when this was
> written. §10 holds a hand-run product / design / engineering review. It gets re-run through the real
> skill once its files are readable, and any change is logged at the end of §10.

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
6. **Hard blocker to check first:** a *live* Paymob account needs a registered business. `docs/focus.md`
   says the legal entity waits for first income. Test mode lets us build everything; going live may not
   be possible until then (§8, question Q1).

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
`RESERVED_SLUGS` → create or reuse the global identity → tenant (`status=trial`, `plan=free`) → owner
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
3. Paymob calls `POST /api/billing/paymob/webhook`. Handler: read the raw body, verify HMAC with
   constant-time compare, find the invoice by `special_reference`, check amount, currency and `success`,
   **confirm with Paymob's Transaction Inquiry API server-to-server**, then in one transaction mark the
   invoice `paid`, extend `paidUntil`, write `billing_events`. Idempotent on the Paymob transaction id
   (unique index), so replays and out-of-order callbacks are harmless. The browser redirect only shows a
   status page and never grants anything.
4. Receipt by email and WhatsApp; reminder 7 and 2 days before expiry (Inngest, scheduled); 7-day grace.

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
- `subscriptions`: `tenantId` (unique), `status`, `billedBranches`, `paidUntil`, `autoRenew`,
  `paymobCardTokenEnc` (v2), timestamps.
- `invoices`: `tenantId`, number, `amountCents` (integer), `currency`, `periodStart`, `periodEnd`,
  `branches`, `status` (`pending|paid|failed|expired|refunded`), `provider` (`paymob|manual`),
  `specialReference` unique, `paymobOrderId`, `paymobTransactionId` unique nullable.
- `billing_events`: append-only log (raw payload hash, type, actor, invoice), the audit trail.
- `tenants.plan`, `tenants.status` driven only by billing code paths.

### 5.4 Security (mandatory `security` review before merge)
Webhook is unauthenticated by design, so: HMAC verify before any parsing side effects, constant-time
compare, body-size limit, replay safety via unique ids, server-to-server confirmation, amounts always
from our DB. Secrets (API key, secret key, HMAC secret, integration ids) in env, never in the repo, tenant
settings or logs. Card tokens encrypted at rest, only ever read by the renewal job. Billing mutations are
`tenantOwner` only; platform console is `platformProcedure` only. Test mode and live mode keys cannot mix
(guard at boot). Egypt: e-invoicing (ETA) and VAT treatment need an accountant's answer (Q2).

## 6. Moving Alaa El-Kasry's live client in

**Principle:** the live site, its database and its domain are never edited in place. We build beside it,
rehearse on copies, and switch only when it is boring.

### 6.1 Protect it now (before any schema PR merges to `main`)
- Create branch `client/alkasry` from today's `main`; set it as the **production branch** of the Vercel
  project `aalaa-atelier-management-system`. Verify the next `main` merge does **not** redeploy it.
- Take a restorable Neon snapshot of the client database; rehearse a restore once.
- Keep `main` free of client-specific code. Client bug fixes are cherry-picked onto `client/alkasry`.
- Same pinning decision for `atelier.gateling.com`: its project only needs the marketing + sandbox code,
  and its database must be checked for what it holds (Q3).

### 6.2 Platform environment
New Vercel project (or repurpose `atelier.gateling.com` once Q3 is answered) with a **new Neon project**,
its own env vars, Upstash namespace and Firebase prefix. Starts empty, so steps 07-08 of the multi-tenant
plan (backfill and constraint swap) run on an empty database and lose their danger.

### 6.3 Cutover (a planned 30-60 minute window, announced to the client)
1. Freeze: client site read-only banner, then stop writes.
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
6. Rehearse the whole cutover **at least three times** on a Neon branch restored from the client's data.
No cutover is scheduled until the client agrees to the window.

## 7. Phases and pull requests (each PR → `main`, squash-merge, gates per `standards/quality-gates.md`)

| Phase | Content | PRs | Gate |
|---|---|---|---|
| **0 Safety** | Pin client project to `client/alkasry`; snapshot + restore rehearsal; answer Q1-Q3; Paymob sandbox keys | 0 code PRs | Next `main` merge leaves the client untouched |
| **1 Tenancy core** | Multi-tenant steps 01-19 (migration safety, upload hole is done, rename, barrel cycle, tenancy tables, backfill, constraints, tenant-aware seeds, resolver, context, ladder, compiler sweep, authorization rewrite, one PR per router domain, isolation test) | ~25 | Step 19 isolation suite green and proven to fail when a predicate is removed |
| **2 Hosts and routing** | Steps 20-25: `/s/[subdomain]` move, proxy rewrite, OAuth handoff, cookies and WebAuthn RP ID, cache tags, wildcard domain | 6 | Two tenants on two subdomains in preview |
| **3 Integrations** | Steps 26-28: Firebase tenant prefixes, per-tenant WhatsApp config, Inngest/email identity | 3 | Second tenant sends with its own identity |
| **4 Signup** | Step 29-30 plus plan limits (`assertWithinPlan`), onboarding checklist, abuse controls | ~5 | A stranger can sign up, hit the free limits, see the upgrade sheet |
| **5 Billing v1** | `billing` schema, Paymob client (test mode), invoice + checkout, verified webhook, billing UI, reminders and grace jobs, minimal platform console with manual mark-paid | ~5 | Test-mode payment extends `paidUntil`; replayed and forged webhooks do nothing; security review passed |
| **6 Acceptance** | Step 31 (second real tenant, colliding keys) | 1 | Zero leakage, evidence committed |
| **7 Client cutover** | Import script, rehearsals, window, domain switch | 1-2 | §6.3 steps 1-6 |
| **8 Billing v2** | Saved card + auto-renew, dunning; Postgres RLS; platform console polish | later | Dated, not "someday" |

Rough size: phases 1-3 are the bulk (about 35 PRs, mostly mechanical); phases 4-5 about 10 PRs. In
Megz's "build weekend" rhythm this is a multi-week programme, so each phase ends in a shippable, safe
state and the plan can pause between them.

## 8. Decisions and questions for Megz

| # | Question | Recommendation |
|---|---|---|
| **D1** | Platform in a **new** deployment and database, client stays pinned until a rehearsed cutover (§0, §6) | Yes. The alternative (migrate the client's live DB in place) is faster but puts a paying client at risk on every merge. |
| **D2** | Tenant hostnames: `<slug>.atelier.gateling.com` (needs `atelier.gateling.com` delegated to Vercel DNS for the wildcard) or a separate root domain | `<slug>.atelier.gateling.com`, after checking where gateling.com DNS lives (Q4) |
| **D3** | Billing v1 = prepaid months via Paymob checkout, auto-renew in v2 | Yes (§0.5) |
| **D4** | Annual prepay discount (for example 12 months for 10) | Optional; default no discount until the first 3 payers |
| **D5** | The self-serve plan's gate ("3 paying managed shops before multi-tenant") | Overridden by your request; recorded in `docs/focus.md` |
| **Q1** | Do you have, or can you open, a **live** Paymob merchant account (needs a registered business)? Test mode is enough to build | If not live yet, ship manual InstaPay/Vodafone Cash flow first (already designed) |
| **Q2** | VAT and Egyptian e-invoicing for subscription receipts: ask your accountant | Receipts only in v1, flag in UI |
| **Q3** | What does the `atelier.gateling.com` project's database hold today (leads? demo data?) | I check the env var *names* only and report |
| **Q4** | Where is gateling.com DNS hosted (Vercel nameservers or elsewhere)? | Needed for wildcard certs |

## 9. Where this plan overrides the older two

- **Multi-tenant steps 07-08 and "Existing prod data: backfilled into tenant #1"** → the platform starts
  on an empty new database; the client arrives later by import (§6). Steps 07-08 stay (they build the
  constraints) but run on empty data.
- **Self-serve §5.3 "card-based self-billing stays deferred"** → Paymob is now in scope (§5), manual flow kept
  as fallback.
- The sequencing gate in self-serve §0 is dropped (D5).

## 10. Plan review (hand-run: product, design, engineering)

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

**Review log:** (empty, will list changes after the real `/autoplan` run)
