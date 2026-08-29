# howmuchismydomain

Domain intelligence for buyers, founders and investors. Search one name or analyze a
20-domain portfolio with transparent wholesale, end-user, liquidity and market-evidence signals.

Not a marketplace, registrar, auction or brokerage. No accounts, no database, no payments.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Nothing needs to be configured. With zero environment variables the app runs on free
registry RDAP, DNS, NameBio keyword-statistics and RFC 10023 listing data.

## Environment

Copy `.env.example` to `.env.local` and fill in what you have — all of it is optional.

| Variable | Effect when set |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Base URL for canonical links and social previews |
| `GODADDY_API_KEY` / `GODADDY_API_SECRET` | Exact-domain availability/price quotes plus GoValue retail, wholesale, list-price and sale-probability signals |
| `NAMEBIO_EMAIL` / `NAMEBIO_API_KEY` | Approved NameBio recent-sales feed; requires written product permission |
| `NAMEBIO_PRODUCT_PERMISSION=true` | Explicit gate confirming that product permission was obtained |
| `SEDO_PARTNER_ID` / `SEDO_SIGN_KEY` | Live Sedo for-sale listings in the homepage market tape |
| `SEDO_FEED_KEYWORD` | Optional keyword for the Sedo listing feed; defaults to `ai` |
| `DYNADOT_API_KEY` | Live Dynadot marketplace listings and auctions, including bids, age, visitors and inbound links |

Credentials are read server-side only and never reach the browser.

> `.env.local` is gitignored. If a key has ever been pasted into a chat, an issue, or a
> shared terminal, rotate it.

## Architecture

```
app/
  page.tsx                     homepage: search + market tape
  domain/[domain]/page.tsx     the analysis page (streamed in sections)
  discover/page.tsx            availability hunting (GET form, shareable URLs)
  portfolio/page.tsx           analyze and compare up to 20 names
  about/
  api/domain/[domain]/route.ts normalized intelligence as JSON
  api/market-feed/route.ts     no-store JSON endpoint for the 10s rotation / 60s refresh tape

lib/domain/
  normalize.ts    input -> canonical registrable domain
  features.ts     deterministic feature extraction from the name
  scoring.ts      the 0-100 Domain Score (7 explained components)
  valuation.ts    market-evidence consensus + wholesale/retail/liquidity model
  portfolio.ts    bounded-concurrency bulk analysis and totals
  explanation.ts  rule-generated prose ("Why this domain?")
  lexicon.ts      word list, commercial categories, segmentation
  tld.ts          per-TLD quality and base value
  intelligence.ts orchestration + per-request memoized loader
  generate.ts     deterministic candidate names for discovery
  discover.ts     generate -> DNS screen -> RDAP confirm -> score -> price

providers/
  rdap.ts         registration data (free, official, primary source)
  dns.ts          DNS-over-HTTPS bulk availability screening
  pricing.ts      Porkbun public price list (real prices, no credentials)
  availability.ts DomainAvailabilityProvider + GoDaddy + RDAP fallback
  market-data.ts  curated reported sales + optional GoDaddy GoValue
  market-feed.ts  RFC 10023 live listings + approved sales/listing feeds
  dynadot.ts      optional marketplace + expired-auction inventory and signals
  namebio.ts      free hourly keyword stats + approved paid sales feed

types/domain.ts   the internal model the UI consumes
```

External API responses never reach a component. Providers map them into `types/domain.ts`
first.

## Data principles

These are enforced in code, not just documented:

1. **Three numbers are never mixed.** A reported sale price, a current asking price and
   our estimate are separate classes, labelled differently, rendered in separate blocks.
2. **No invented data.** When RDAP fails, the page says registration data is unavailable.
   When no availability provider can answer, it says availability is not verified. When no
   market evidence applies, it stays absent instead of being synthesized.
3. **No false precision, but always a number.** Estimates are ranges rounded to two
   significant digits. Output above ~$1M is compressed so exceptional names don't print
   absurd figures, and above ~$1.5M the range is marked "wide range" — but a figure is
   always shown.
4. **Availability is priced honestly.** An unregistered name is discounted hard — the
   market has already priced it — and the figure shown is labelled potential, not value.
5. **No registrant data.** Only the registrar entity is read from RDAP. Contact details
   are ignored.
6. **Screened is not confirmed.** Discovery labels DNS-screened results "likely
   available" and only says "confirmed" when registry RDAP agrees.

### What is real vs. computed

| Surface | Source |
| --- | --- |
| Registration dates, registrar, statuses, nameservers, DNSSEC | live registry RDAP |
| Availability | registry RDAP (authoritative) or DNS screen (labelled) |
| Registration / renewal prices | Porkbun public price list |
| Domain score, liquidity, final ranges | **our own model** — a versioned opinion, not a guaranteed market price |
| Market-class benchmarks | Escrow.com Domain Investment Index, with period and statistic labelled |
| Third-party appraisal / sell probability | GoDaddy GoValue, only when credentials are configured |
| Discovery keyword demand | NameBio free retail keyword statistics, cached and attributed |
| Homepage owner-listed domains | ForSaleDNS catalog discovery, followed by a live RFC 10023 authoritative-DNS verification |
| Homepage recent sales | NameBio TopSales, only with credentials and written product permission |
| Additional homepage listings | Sedo DomainSearch, only with partner credentials |
| Homepage auctions and enriched listings | Dynadot API, only when an API key is configured |

The zero-config market tape discovers owner-published listings through ForSaleDNS, ranks
them locally for domain quality, and rechecks the selected names against authoritative DNS
before showing a live badge. Catalog observations are never treated as live without that
second check. See [RFC 10023](https://www.rfc-editor.org/info/rfc10023/) and the
[ForSaleDNS developer documentation](https://forsaledns.net/developers).

## Replacing the models

`lib/domain/scoring.ts` and `lib/domain/valuation.ts` are isolated and versioned. Swap either
one without touching the UI; the version and evidence labels are surfaced in the Sources panel.

To add a licensed comparable-sales feed, implement `DomainMarketDataProvider` and register it
in `providers/market-data.ts`. The market sections appear on their own once it returns data.

## Scripts

```bash
npm run dev
npm run build
npm run lint
```
