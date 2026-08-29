import type { Metadata } from "next";
import Link from "next/link";
import { Panel } from "@/components/ui/panel";
import { SearchForm } from "@/components/search-form";
import { SCORE_MODEL_VERSION } from "@/lib/domain/scoring";
import { VALUATION_MODEL_VERSION } from "@/lib/domain/valuation";

export const metadata: Metadata = {
  title: "about",
  description:
    "how howmuchismydomain scores and values domain names, where its data comes from, and what it deliberately does not claim to know.",
};

const NUMBER_CLASSES = [
  {
    title: "Reported sale price",
    body: "What a public source reported for a past transaction. Historical evidence, never a current offer.",
  },
  {
    title: "Current asking price",
    body: "What a seller is asking today, from a marketplace listing. A fact about an offer, not about value.",
  },
  {
    title: "Model estimate",
    body: "A blended range from name quality and the market evidence available for this domain. An opinion, not a fact.",
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 pt-10 pb-4 sm:px-8 sm:pt-14">
      <p className="label">About</p>
      <h1 className="mt-3 text-[28px] leading-tight font-medium tracking-[-0.035em] sm:text-[34px]">
        A research tool for domain names.
      </h1>
      <p className="mt-4 text-[15.5px] leading-[1.7] text-ink-2">
        howmuchismydomain answers one question: what is this domain, and what is it plausibly worth? Search a
        name and you get its registration record, a transparent quality score, and an experimental
        valuation range — with every number labelled by where it came from.
      </p>

      <Section title="What it isn't">
        <p>
          It isn&apos;t a marketplace, a registrar, an auction, or a brokerage. Nothing here is for
          sale, there are no accounts, and no search is stored. Links to registrars are plain links,
          not affiliate links.
        </p>
      </Section>

      <Section title="Where the data comes from">
        <p>
          Registration data — creation and expiry dates, registrar, status codes, nameservers and
          DNSSEC state — comes from the registry&apos;s own{" "}
          <abbr title="Registration Data Access Protocol" className="no-underline">
            RDAP
          </abbr>{" "}
          service, the official successor to WHOIS. Responses are cached briefly to avoid hammering
          registries. Registrant contact details are never shown.
        </p>
        <p>
          Availability follows the same rule. When the authoritative registry has no record for a
          name, we report it as available. When a registrar API is configured, it takes priority and
          can supply real registration pricing. When neither can answer, the page says availability
          is not verified rather than guessing.
        </p>
        <p>
          If the RDAP bootstrap has no usable service for an extension, or a registry times out, the
          domain shows &ldquo;registration data unavailable&rdquo; — an honest gap instead of filled-in numbers.
        </p>
        <p>
          Registration prices come from Porkbun&apos;s public price list, which is a real, current
          registrar price. It is a list price for the extension, not a quote for one specific name:
          registry-premium domains are priced individually and cost more, and the interface says so
          wherever a price appears.
        </p>
        <p>
          Market calibration comes from publicly reported sales, published aggregate transaction
          benchmarks and, when configured, GoDaddy GoValue. GoValue contributes retail, wholesale,
          suggested-list and sell-probability signals from its aftermarket model. Those outputs remain
          model evidence — they are not silently relabelled as completed transactions.
        </p>
        <p>
          Discovery also uses NameBio&apos;s attributed retail keyword statistics as a real historical
          demand signal. The homepage market tape discovers owner-published RFC 10023 listings,
          ranks them locally, then verifies each selected listing against authoritative DNS before
          calling it live. Approved NameBio sales and Sedo listings can supplement that feed. Without
          a live response it says &ldquo;reported archive&rdquo; instead of pretending editorial data is live.
        </p>
        <p>
          Read the primary references: the{" "}
          <Link href="https://www.icann.org/rdap/" target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
            ICANN RDAP documentation
          </Link>
          , the{" "}
          <Link href="https://www.godaddy.com/en-uk/help/make-a-call-to-the-govalue-api-41963" target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
            GoValue API reference
          </Link>{" "}
          ,{" "}
          <Link href="https://www.rfc-editor.org/info/rfc10023/" target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
            RFC 10023
          </Link>
          , the{" "}
          <Link href="https://forsaledns.net/developers" target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
            ForSaleDNS developer documentation
          </Link>{" "}
          and Escrow.com&apos;s{" "}
          <Link href="https://www.escrow.com/news/articles/ai_domains_soar_in_escrow_com_domain_investment_index" target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
            q2 2025 domain investment index
          </Link>
          .
        </p>
      </Section>

      <Section title="How discovery works">
        <p>
          Discovery generates hundreds of candidate names around a seed word: semantic compounds,
          prefixes, pronounceable coinages and dedicated three- or four-letter forms. The generator
          is deterministic and runs without a third-party language model or API key.
        </p>
        <p>
          DNS screens the full batch quickly, but a registered and undelegated name can look absent.
          The deepest shortlist is therefore checked against registry RDAP and known registered names
          are removed. Confirmed rows carry a check mark; where RDAP cannot answer, the interface says
          &ldquo;screened&rdquo; instead of claiming certainty.
        </p>
        <p>
          Investor ranking combines name score, modeled liquidity and real registrar carrying cost.
          The portfolio workspace applies the same analysis to up to twenty names without pretending
          they will all sell, or sell at the same time.
        </p>
      </Section>

      <Section title="How the score works">
        <p>
          The Domain Score is a weighted blend of seven heuristics — brandability, length, TLD
          quality, memorability, commercial intent, keyword quality and buyer reach — computed
          from the name itself. Each one explains its own reasoning on the analysis page.
        </p>
        <p>
          These are rules, not measurements. They are not externally verified metrics, and no part of
          the score reflects traffic, revenue, or anything happening on the domain today.
        </p>
      </Section>

      <Section title="How the valuation works">
        <p>
          The valuation begins with the extension and name structure: length, language, commercial
          category, hyphens or digits, domain score and age. It then blends whatever real market
          evidence applies in logarithmic price space: a reported sale of the same domain, relevant
          reported comparables, a published market-class benchmark, and an optional live GoValue
          appraisal. Similar names receive deliberately less weight than an exact-domain sale.
        </p>
        <p>
          Every domain gets a number. Above roughly $1M the raw output is compressed — an
          uncompressed multiplicative model happily prints $47M for a two-letter name — and past
          $1.5M the estimate is marked as a wide range, because at that tier the price is set by one
          buyer&apos;s strategic need rather than by anything visible in the name. A wide, honest
          range is more useful than a blank.
        </p>
        <p>
          The output separates an investor-to-investor wholesale exit, a patient end-user range, a
          suggested listing price and a 0–100 liquidity score. Liquidity is a modeled relative signal,
          not a measured sell-through rate. Provider sale probability is only shown when the live
          provider actually returns one.
        </p>
        <p>
          One more guardrail: a name nobody has registered is discounted hard. The market has already
          passed over it at registration cost, so the figure shown is potential, not resale value.
        </p>
      </Section>

      <Section title="Three numbers that are never mixed">
        <ul className="mt-4 space-y-3">
          {NUMBER_CLASSES.map((item) => (
            <li key={item.title} className="border-l-2 border-line-strong pl-4">
              <p className="text-[14px] font-medium text-ink">{item.title}</p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-ink-3">{item.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          They are labelled differently everywhere they appear. Curated public figures are explicitly
          marked as reported and not independently verified; provider appraisals have their own block;
          missing data stays missing rather than being invented.
        </p>
      </Section>

      <Section title="Current models">
        <p className="numeric text-[13.5px] text-ink-2">
          Score: {SCORE_MODEL_VERSION}
          <br />
          Valuation: {VALUATION_MODEL_VERSION}
        </p>
        <p>
          Both live in isolated modules. Evidence labels and version tags remain visible so a result
          can be traced when either model is recalibrated.
        </p>
      </Section>

      <Panel className="mt-10 px-5 py-5">
        <p className="text-[13px] leading-relaxed text-ink-2">
          Estimates are experimental and provided as-is. They are not appraisals, offers, or
          financial advice, and should not be used as the sole basis for a purchase or sale.
        </p>
      </Panel>

      <div className="mt-10">
        <p className="label mb-3">Try it</p>
        <SearchForm size="compact" />
        <p className="mt-2 text-[13px] text-ink-3">
          Or open the{" "}
          <Link href="/portfolio" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
            portfolio analyzer
          </Link>{" "}
          or use discovery to research a fresh shortlist.
        </p>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-[15px] font-medium tracking-[-0.01em] text-ink">{title}</h2>
      <div className="mt-3 space-y-3 text-[14.5px] leading-[1.7] text-ink-2">{children}</div>
    </section>
  );
}
