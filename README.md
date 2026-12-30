# Heart & Hammer Handyman Services — Portland, OR

A bespoke marketing + instant-estimate website for Heart & Hammer Handyman Services, a locally owned handyman business in Portland, Oregon. Built with Next.js 15 (App Router), TypeScript strict mode, Tailwind CSS (utility-only with custom design tokens), Framer Motion + Lenis, and `@floating-ui/react`.

The site does four jobs well:

1. **Builds trust** — honest copy, real Portland reference points, clear pricing, and a warm, crafted visual identity inspired by Apple product pages and Pacific Northwest weather.
2. **Quotes fast** — a 4-step instant estimator that produces an itemized, 20–30% below-Oregon-median estimate and e-mails it to both the customer and the owner.
3. **Books itself** — a Pacific-time calendar with 30-minute slots, conflict detection, and `.ics` confirmations.
4. **Rank locally** — per-service landing pages, structured data, sitemap, dynamic OG images, and GA4 conversion events.

---

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in what you have — everything works without keys
npm run dev                  # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |

Deploy anywhere that runs Next.js 15 Node server routes (Vercel recommended). API routes use `runtime = "nodejs"` because leads and bookings are persisted to the local filesystem — see **[Data storage](#data-storage)** for serverless notes.

---

## Design system

### Principles

- **Apple-launch minimalism, PNW mood.** Oversized editorial type, generous negative space, then Douglas fir teal and glowing ember accents that feel like a porch light in the rain. Alternating dark (`ink`) and light (`mist`) sections keep long pages legible.
- **No generic card grids.** Services are editorial rows with an index numeral, sticky intro columns, a pinned scroll story, an asymmetric calculator teaser, and a horizontal scroll-snap gallery rail.
- **Motion serves orientation.** Scroll-linked storytelling, mask-and-lift reveals, and tap feedback make state changes legible. Everything animates `transform` and `opacity` only (GPU-friendly), and every animation has a reduced-motion path.
- **Honest by default.** "This is an estimate. Final price is confirmed after review." appears wherever a price does. Placeholder credentials, photos, and sample testimonials are visibly labelled.

### Color tokens (`app/globals.css` → `:root`, mapped in `tailwind.config.js`)

| Token | Hex | Role |
| --- | --- | --- |
| `fir` / `fir-deep` | `#0B3D2E` / `#072A20` | Douglas Fir — footer, deep glows, dark gradients |
| `teal` / `teal-deep` | `#0E5A63` / `#093F46` | Cascadia Teal — atmospheric highlights |
| `midnight` | `#0A1F3C` | Midnight Willamette — cool depth in gradients |
| `ember` / `ember-bright` / `ember-deep` | `#E2672B` / `#F2864B` / `#B84A18` | Forged Copper / Ember — primary CTA, focus rings, accents. Ember buttons use near-black `text-ink` for WCAG AA contrast. `ember-deep` is the accessible accent on light mist backgrounds. |
| `mist` / `mist-dim` | `#F4F1EA` / `#E6E1D6` | Mist — light sections, primary text on dark |
| `ink` / `ink-soft` | `#121614` / `#1A201D` | Charcoal / Ink — dark sections, text on light |
| `stone` / `stone-dark` | `#B0AA9E` / `#525853` | Secondary text, dividers |

Palette colors are CSS variables stored as RGB triplets so Tailwind opacity modifiers work (`bg-mist/10`, `border-ink/15`). The opacity scale is extended in `tailwind.config.js` for the values used across the UI.

Surfaces: `.section-dark` / `.section-light` (the latter scopes headings to ink), `.card-dark` / `.card-light`, `.rim-card` (copper border rim light + hover lift), `.grain` (inline SVG noise overlay) and a fixed grain layer, `.glow-ember` / `.glow-teal` radial glows, `.deco-lines` blueprint lines. Grain and glows are decorative and hidden from assistive tech.

### Type scale

- **Display — Fraunces** (variable, roman + italic; italic ember used as an accent word), tight tracking, `0.9` line-height.
- **UI/body — Inter** (variable).
- Loaded through `next/font/google` with `display: "swap"` and exposed as `--font-display` / `--font-sans`.

| Tailwind token | Size |
| --- | --- |
| `text-display` | `clamp(2.9rem, 8.4vw, 8.25rem)` — hero only |
| `text-display-lg` | `clamp(2.35rem, 5.8vw, 5.4rem)` — page H1s |
| `text-display-md` | `clamp(1.9rem, 3.9vw, 3.6rem)` — section H2s |
| `text-display-sm` | `clamp(1.4rem, 2.2vw, 2.05rem)` — sub-sections |
| `text-eyebrow` | `0.72rem`, `0.2em` tracking, uppercase |
| `text-body-lg` / `text-body` / `text-small` / `text-micro` | `clamp(1.05–1.22rem)` / `1rem` / `0.875rem` / `0.75rem` |
| `text-numeral` | `clamp(4.5rem, 15vw, 14rem)` — oversized editorial numerals |

Radii: `rounded-pill`, `rounded-card` (1.5rem), `rounded-arch`, `rounded-soft`. Shadows: `shadow-glow`, `shadow-glow-sm`, `shadow-lift`, `shadow-inset`. Easing: `--ease-expo` (`cubic-bezier(0.16, 1, 0.3, 1)`).

### Motion principles

1. **Four macro animations**
   - **Hero reveal** — split-word mask lift over a slow-zooming, parallaxing background photo, with a heart+hammer mark that pulses like a heartbeat.
   - **Pinned scroll story** — "Problem → Fix → Done" sticky panel on desktop: the heading builds word-by-word, the right-hand frame cross-fades with parallax through before → during → after photos, and the Start → Done slider tracks scroll progress (stacked fallback on mobile / reduced motion).
   - **Before/after gallery reveal** — draggable comparison sliders with a copper heart-and-hammer handle, plus a scroll-snap rail with per-card parallax.
   - **Quote count-up** — the estimate price rises out of a mask while counting up, then the savings chip springs in and the comparison bars scale.
2. **Micro interactions** — magnetic buttons, underline wipes, icon morphs (accordion + → ×), focus glows on inputs, animated progress segments, hover lift with copper rim light, and spring-in Floating UI tooltips/popovers with arrows.
3. **Floating UI everywhere a layer floats** — price tooltips (service rows, quote line items), time-slot popover in the calendar, service combobox with search, gallery info popovers, and the mobile nav dialog. All use `offset` + `flip` + `shift` + `arrow` (plus `size` where relevant).
4. **Reduced motion** — `prefers-reduced-motion` disables Lenis smooth scrolling, the loader, pointer ripples, pinned story, parallax, and CSS animations; Framer Motion falls back to opacity-only transitions or static layouts. Content is never hidden behind animation.
5. **Native cursor with click micro-feedback** — the OS cursor is left alone. On fine pointers, clicking an interactive element emits a quiet copper ripple at the press point (~450 ms), disabled for reduced-motion users.

### Accessibility

- Single `<h1>` per page, logical headings, skip link, visible ember `:focus-visible` rings, labelled form fields and error messages tied with `aria-describedby`/`aria-invalid`.
- Sliders use `role="slider"` with `aria-valuenow` / keyboard arrows / Home / End; the calendar and combobox are fully keyboard operable.
- Appointments are announced in Pacific Time; dates in emails and `.ics` are converted to UTC correctly.
- JSON-LD deliberately omits `Review` / `AggregateRating` until real reviews exist.

---

## Pages & features

| Route | Highlights |
| --- | --- |
| `/` | Hero (split-text reveal, slow zoom, parallax), trust strip with count-up stats, 8 featured services (seasonal badges, Floating UI price tooltips), pinned "Problem → Fix → Done" story, calculator teaser with animated sample bars, gallery preview, testimonials, about teaser, final CTA |
| `/services` | 6 categories, all 17 services, category anchor chips, FAQ accordion, catalog + FAQ JSON-LD |
| `/services/[slug]` | 17 statically generated landing pages: scope, what's included, typical jobs, Portland pricing snapshot, service FAQs, related services, Service + FAQ + Breadcrumb JSON-LD, CTA straight into `/estimate?service=<slug>` |
| `/estimate` | Full 4-step flow with a sticky **Live estimate / Why Heart & Hammer** sidebar at ≥1200px: scope (multi-select matched services + combobox) → per-service job details → email gate → combined quote reveal + booking calendar. Deep links: `?service=<slug>` prefills, `?ref=HH-XXXXXX` reloads a saved quote and jumps to booking (used by the link in customer emails) |
| `/gallery` | 12 before/after projects, category pills with animated indicator, draggable comparison sliders, Floating UI details popovers, fullscreen lightbox (keyboard, swipe, Esc, arrows), horizontal scroll-snap rail with parallax |
| `/about` | Aaron's story, four values, four-step process, service-area neighborhoods, credentials |
| `/contact` | Validated contact form (Zod), honeypot, success state, direct phone/email cards, `?service=<slug>` prefill |
| `404` / `error` / `loading` | Branded states with recovery links |
| `/opengraph-image`, `/twitter-image` | Dynamic 1200×630 social cards via `next/og` |
| `/sitemap.xml`, `/robots.txt`, `/icon.svg` | Generated from `config/site.ts` and `data/pricing.json` |

### Estimate flow details

- **Step 1 — Scope (multi-select):** plain-English description field matched deterministically against all 17 services (`lib/service-match.ts`). Every matched service is added at once as a toggleable "Included" card; services can also be added/removed from the centred Floating UI service dialog (search by name or symptom, grouped by category, focus-trapped) or the popular-job shortcuts. A "In this estimate · N services" summary lists removable chips with **one visit · one trip fee**, and the **Continue with N services** CTA advances to details. If nothing matches, the helper suggests naming the part.
- **Step 2 — Details (per service, in sequence):** renders each selected service in order ("Service 1 of N", "Service 2 of N"…) with its own quantity stepper and unit hints, followed by shared radio cards for materials / condition / access / urgency, optional description (600 chars, prefilled from the plain-English field), and optional photo resized client-side on a canvas to ≤ ~2 MB JPEG and sent with the lead + owner email.
- **Step 3 — Email gate:** summary of every service + quantity (combined Oregon median for multi-service jobs), validated email (required), optional name/phone, required consent checkbox, hidden `honeypot` field. Submission is validated again with the shared Zod schema (`items: [{service, quantity}]`; the legacy single `{service, quantity}` payload is still accepted) and posted to `POST /api/quote`.
- **Step 4 — Quote reveal:** mask-and-lift count-up total, savings chip, struck Oregon median bar vs. scaled Heart & Hammer bar, a "Services in this visit" breakdown when multiple services are included, tooltipped line items (labor, materials, trip/minimum — one trip fee per visit, or $0 with a struck standard fee when the trip fee is waived), rationale bullets, disclaimers, delivery status.
- **Live estimate sidebar (≥1200px):** sticky right-hand column showing matched/selected services with "from" prices, combined Oregon median and Heart & Hammer starting total, plus trust points (20–30% below median, itemized, no account, Sun–Fri hours, locally owned). Updates live as the description changes and hides on the quote reveal screen. When the trip fee is waived, the starting total and copy reflect the waiver.
  - If e-mail delivery fails or Resend isn't configured, the quote is still saved and the UI says **"We saved your quote."** with a **Retry sending email** button (`POST /api/quote/[reference]`).
- **Booking panel:** calendar loads one month at a time from `GET /api/availability?month=YYYY-MM&minutes=N`; available days open a Floating UI slot popover listing bookable start–end ranges. Confirming posts to `POST /api/book`, which rejects double-bookings and returns a friendly conflict message (the calendar refreshes). Success shows a restrained confirmation with date, time, references, and `.ics` note.

---

## Pricing engine

All benchmarks live in [`data/pricing.json`](data/pricing.json) with a typed `PricingRow` shape in `data/services.ts` (`median`, `medianLow`, `medianHigh`, `unit` {label, short, min, max, step, default}, `baseHours`, `hoursPerExtraUnit`, `minHours`, `materials`, `scopeNote`) plus `meta` (`laborRate`, `tripFee`, `tripFeeWaived`, `minimumHours`, `updated`, `region`).

### Waiving the trip fee

Set `meta.tripFeeWaived` to `true` in `data/pricing.json` to run a free/waived trip-fee promotion (default `false`; rebuild to apply, since pricing is part of the statically rendered pages).

- The configured `meta.tripFee` is removed **once per visit** from the quote total. The trip line item shows **$0** with a struck-through standard fee and a "Waived" chip (customer/owner emails show the same).
- Service prices are still computed first into the normal 20–30% below-median band; the waiver is applied on top. `quote.tripFee` records `{ standard, charged, waived, waivedAmount }`, and per-service `quote.items[].price` is allocated proportionally so item prices, line items and the total all reconcile exactly.
- `assertDiscountBand` checks the pre-waiver subtotal (`price + waivedAmount`) so the base pricing promise stays verified; the effective savings chip and rationale show the extra waiver savings and explain it explicitly.
- Starting "from" prices (`fromPrice` / `tierFromPrice`, sidebar, service cards, JSON-LD `lowPrice`) and the estimator, quote, email and marketing copy switch to waiver-aware wording automatically via `config/pricing.ts` (`tripFeeStandard`, `tripFeeWaived`, `tripFeeCharged`). Stored quotes created before the toggle remain valid (missing `tripFee` is treated as standard).

`lib/quote.ts` (server-only) computes the authoritative estimate deterministically:

1. **Hours** from quantity × condition/access multipliers, rounded up to 0.25 h with a per-service minimum.
2. **Oregon median** for the same scope — quantity-scaled benchmark plus condition, access, and urgency multipliers minus customer-supplied materials, floored at \$80 and rounded to \$5.
3. **Discount `d`** from complexity: simpler jobs land near **0.30**, larger/complex jobs near **0.20** — always inside `[0.20, 0.30]`, enforced again by `assertDiscountBand`.
4. **Heart & Hammer price** = `round(median × (1 − d))`, clamped to `[ceil(median×0.7), floor(median×0.8)]`.
5. **Multi-service jobs:** each service is priced independently into `quote.items[]` within its own `[0.20, 0.30]` band; totals sum prices/medians/hours, and **one** trip fee is charged for the visit (labor absorbs the difference). `service`/`inputs`/`scopeNote` retain the first service for backward compatibility with stored leads.
6. **Trip-fee waiver (optional):** if `meta.tripFeeWaived` is `true`, the single trip fee is subtracted from the total and the trip line shows $0 (waived). Service prices before the waiver remain in the 20–30% band; effective prices/savings are allocated proportionally so `items`, `lineItems` and `price` still sum exactly. See [Waiving the trip fee](#waiving-the-trip-fee).
7. **Line items** (labor, materials, trip/minimum fee) are allocated so they sum **exactly** to the price.
8. **Duration** (for booking) = combined billable hours rounded up to 30 minutes, clamped 30–300 minutes, so a multi-service visit books one contiguous slot.

Disclaimers are generated with the engine; the first is always: *"This is an estimate. Final price is confirmed after review."*

Validation: every API request is parsed with Zod (`lib/schemas.ts`). Rate limits (`lib/rate-limit.ts`, in-memory per IP): quote 10 / 10 min, quote resend 6 / 10 min, booking 12 / 10 min, contact 5 / 10 min, availability 120 / min.

### About Freebuff (`lib/quote.ts`)

The request mentioned [codebuffai/freebuff](https://github.com/codebuffai/freebuff) having an SDK. After checking: [`@codebuff/sdk`](https://www.npmjs.com/package/@codebuff/sdk) is **a coding-agent orchestration SDK** (it runs AI coding agents, authenticated with `CODEBUFF_API_KEY`) — it is not a pricing API or a general LLM completion API, so it cannot and should not price handyman jobs (and a pricing site should not ship a coding-agent key or depend on an agent runtime to answer a quote request).

What shipped instead:

- The deterministic engine above is **always authoritative** for every number. It needs no external service and cannot hallucinate prices.
- `lib/quote.ts` includes a small typed **Freebuff adapter** (`freebuffNarrative`). If you have an OpenAI-compatible chat endpoint and want Freebuff's models to write the two plain-English rationale bullets, set `FREEBUFF_API_KEY`, `FREEBUFF_API_URL` (chat-completions URL), and optionally `FREEBUFF_MODEL`. It sends the already-computed numbers, expects two short bullets back, validates them, and falls back silently to the deterministic rationale on any error or timeout (6 s). `generatedBy` on the quote records `"freebuff-adapter"` or `"deterministic-engine"`.
- If you later want real Freebuff SDK usage, the natural place is an internal tool (e.g. a script that drafts service-page copy for review), not the customer quote path. See the [codebuffai/freebuff README](https://github.com/codebuffai/freebuff) for its actual API.

---

## Email (Resend)

Transactional email is sent through Resend's REST API with `fetch` — no extra package, no client-side keys. `lib/email.ts` sends:

- **Quote request** → customer (itemized quote + "Book this visit" link to `/estimate?ref=HH-XXXXXX#book`) and owner (full details, photo attached, reply-to set to the customer).
- **Booking confirmation** → customer + owner, each with a RFC 5545 `.ics` attachment (`lib/ics.ts`, 18-hour reminder alarm).
- **Contact message** → owner (`replyTo` = customer).

Behavior when keys are missing or Resend errors: each message is retried with short backoff (0 / 0.5 / 1.4 s), then the payload is written to **`.data/outbox/*.json`** (never lost) and the API returns `"queued"`. The UI then shows "We saved your quote." / a saved-booking message rather than claiming an email was sent.

**To change the destination inbox:** set `OWNER_EMAIL` in `.env.local` (defaults to `aaronaroberson@gmail.com` in `config/site.ts`). For production sending, verify your domain in Resend and set `EMAIL_FROM="Heart & Hammer <quotes@yourdomain.com>"` (the default `onboarding@resend.dev` only delivers to your own Resend account email).

---

## Booking rules

Defined in `config/site.ts` → `bookingConfig` and enforced in `lib/booking.ts`:

- **Sun–Fri, 10:00 AM–6:00 PM Pacific** (`America/Los_Angeles`), 30-minute slot starts. Closed Saturdays.
- A slot is bookable only if the job's `durationMinutes` (30–300 min, rounded up to 30) finishes by 6:00 PM — a 90-minute job's last start is 4:30 PM, and the 300-minute maximum's last start is 1:00 PM.
- Past dates, today's slots sooner than 90 minutes from now, Saturdays, dates more than 120 days out, and blocked dates show disabled with a reason.
- **Block a date:** add it to `BLOCKED_DATES=2026-07-04,2026-12-25`, or edit `bookingConfig.blockedDates`; partial-day blocks via `bookingConfig.blockedRanges`.
- Double-booking is prevented by re-checking `listBookings()` at confirm time (409 returned with the conflict info).

---

## Data storage

`lib/store.ts` is a dependency-free JSON datastore. Everything lives under `DATA_DIR` (default `./.data`, git-ignored) with an in-memory + `os.tmpdir()/heart-n-hammer-data` fallback if the directory isn't writable:

| Path | Contents |
| --- | --- |
| `.data/leads/<reference>.json` | Full lead record (contact, quote/booking, delivery flags) |
| `.data/leads.jsonl` | Append-only lead log |
| `.data/bookings/<id>.json` | Confirmed bookings (used for conflict checks) |
| `.data/uploads/<reference>.<ext>` | Customer photos from the estimator |
| `.data/outbox/<timestamp>-<to>.json` | Emails queued when Resend wasn't configured or failed |

**Serverless note:** Vercel's filesystem is ephemeral. Quotes/bookings within a single warm instance still work, and emails are still delivered via Resend, but for durable records point `DATA_DIR` at a persistent disk or swap the four functions in `lib/store.ts` for your database (the interface is intentionally tiny). `GET /api/quote/[reference]` relies on the saved lead, so durable storage is recommended if you link to `?ref=` from emails.

---

## Swapping stock photos

All photography is local under `public/images/` (33 royalty-free Unsplash photos). Nothing fetches from Unsplash at runtime.

- **Gallery projects** live in [`config/gallery.ts`](config/gallery.ts). Each project has `before` and `after` built with `img("name")` plus `alt`. To replace a photo: drop `public/images/my-after.jpg`, change `img("g01-after")` → `img("my-after")`, update the `alt`/story, and set `placeholder: false` (removes the "Placeholder photo" chips and the footnote disclaimer on the gallery page and home preview).
- **Service hero images** are in `data/services.ts` → `image: { src: "/images/...", alt: "..." }`.
- **Home/about imagery** uses `img("hero-dusk")`, `img("story-fix")`, `img("owner-portrait")`, `img("cta-craftsman")` in the corresponding components.
- **Blur placeholders:** `data/image-meta.json` maps a name to `{ width, height, blurDataURL }`. If you add an image without metadata, `lib/images.ts` falls back to 1600×1067 with a neutral blur and logs a console warning — the site still works. For crisp placeholders, add an entry with the image's real dimensions and a tiny base64 JPEG (e.g. 16px wide, blurred).
- Alt text should describe what is actually in each photo — update it when you swap images.

The stock photos are **placeholders** until replaced with real job photos. Sample testimonials in `data/services.ts` are also labelled as samples; replace them with verified reviews before launch.

---

## SEO & analytics

- **Metadata:** per-page titles (< 60 chars), descriptions (< 155 chars), canonicals, Open Graph + Twitter tags, dynamic `/opengraph-image` (1200×630, PNG via `next/og`). Root keywords target `handyman Portland OR`, `drywall repair Portland`, `gutter cleaning Portland`, `TV mounting Portland`, and neighborhood long-tails.
- **Structured data:** `HomeAndConstructionBusiness` / `LocalBusiness` (`#business`, with NAP, geo, hours, areaServed), `WebSite`, `Service` + `OfferCatalog` (`/services` and home), per-service `Service`, `FAQPage`, `BreadcrumbList`, `AboutPage` + `Person`, `ContactPage`, `ImageGallery`. No `Review` or `AggregateRating` — add those only when real, verifiable reviews exist.
- **NAP consistency:** business name, phone, email, and address read from `config/site.ts` everywhere (footer `<address>`, contact page, JSON-LD, emails). Keep them identical to your Google Business Profile.
- **Google Business Profile:** `site.social.googleBusinessProfile` links the footer ("Find us on Google"); `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` adds the Search Console meta tag. Before launch: claim/verify the GBP at the same address and phone, add the same services and hours, and keep `pricing.meta.updated` fresh.
- **GA4 events** (`lib/analytics.ts`, only loads when `NEXT_PUBLIC_GA_ID` is set): `estimate_started`, `estimate_step`, `email_captured`, `quote_viewed`, `booking_started`, `booking_completed`, `contact_submitted`, `service_viewed`, `gallery_project_open`, `cta_click`, `contact_click`. Events push to `dataLayer` and `gtag`.

---

## Environment variables

See [`.env.example`](.env.example).

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Prod | Canonical URL (default `https://heartandhammerpdx.com`) |
| `OWNER_EMAIL` | No | Lead/quote/booking destination (default `aaronaroberson@gmail.com`) |
| `RESEND_API_KEY` | Prod | Resend API key (server-only). Without it emails queue to `.data/outbox` |
| `EMAIL_FROM` | Prod | Verified sender, e.g. `Heart & Hammer <quotes@heartandhammerpdx.com>` |
| `FREEBUFF_API_KEY` | No | Enables the optional Freebuff narrative adapter (see above) |
| `FREEBUFF_API_URL` | No | OpenAI-compatible chat-completions endpoint for the adapter |
| `FREEBUFF_MODEL` | No | Model name sent to that endpoint |
| `BLOCKED_DATES` | No | Comma-separated `YYYY-MM-DD` Pacific dates to block |
| `NEXT_PUBLIC_GA_ID` | No | GA4 measurement ID (`G-XXXXXXX`) |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | No | Search Console verification token |
| `DATA_DIR` | No | Writable directory for leads/bookings/uploads/outbox (default `./.data`) |

---

## Before launch — placeholder checklist

- [ ] Replace the placeholder phone **`(503) 555-0123`**, address, and geo coordinates in `config/site.ts` with real details (they feed the footer, contact page, emails, and JSON-LD).
- [ ] Swap the placeholder credentials ("Licensed · Insured · Bonded", CCB number) in `config/site.ts` for real licence / bond numbers.
- [ ] Replace the 12 placeholder gallery projects and stock photos with real before/after job photos and set `placeholder: false`.
- [ ] Replace sample testimonials in `data/services.ts` with real, verified reviews (then optionally add `Review` JSON-LD).
- [ ] Verify your sending domain in Resend and set `RESEND_API_KEY` + `EMAIL_FROM`, and send a test quote + booking to confirm delivery.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the live domain; confirm `/sitemap.xml`, `/robots.txt`, `/opengraph-image`.
- [ ] Claim the Google Business Profile with matching NAP and hours; add `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- [ ] Add `NEXT_PUBLIC_GA_ID` and mark `email_captured`, `quote_viewed`, `booking_completed` as GA4 key events.
- [ ] Review `data/pricing.json` medians and `pricing.meta.updated` so the benchmarks stay honest.
- [ ] Run `npm run typecheck && npm run build`, then check mobile Lighthouse (target 90+).
