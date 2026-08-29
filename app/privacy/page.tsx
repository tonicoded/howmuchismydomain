import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How howmuchismydomain handles domain searches, registry lookups and anonymous Vercel Web Analytics data.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    type: "article",
    url: "/privacy",
    title: "Privacy at howmuchismydomain",
    description:
      "A plain-language explanation of domain lookup requests, external data providers and anonymous traffic measurement.",
  },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 pt-10 pb-4 sm:px-8 sm:pt-14">
      <p className="label">privacy</p>
      <h1 className="mt-3 text-[28px] leading-tight font-medium tracking-[-0.035em] sm:text-[34px]">
        private by default, transparent by design.
      </h1>
      <p className="mt-4 text-[15.5px] leading-[1.7] text-ink-2">
        howmuchismydomain has no user accounts and does not maintain a personal database of domain
        searches. This page explains the limited information processed when the tool loads or checks
        a domain.
      </p>
      <p className="mt-3 text-[12px] text-ink-4">last updated 29 august 2026</p>

      <Section title="domain lookups">
        <p>
          A domain entered into the tool becomes part of the requested page URL. To provide registration,
          DNS, pricing and archive evidence, the server may send that domain name to the relevant registry
          RDAP service and the external data providers described in the{" "}
          <Link href="/about" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
            valuation methodology
          </Link>
          . Do not enter private tokens, passwords or personal information as a domain search.
        </p>
      </Section>

      <Section title="web analytics">
        <p>
          The site uses Vercel Web Analytics for aggregate page-view measurement. According to Vercel,
          Web Analytics does not use third-party cookies and does not associate analytics events with an
          individual or IP address. Data points can include the requested path, referrer, approximate
          country or region, device type, operating system and browser.
        </p>
        <p>
          Read Vercel&apos;s current{" "}
          <Link href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
            Web Analytics privacy documentation
          </Link>
          . Hosting infrastructure may also process standard request and security logs under Vercel&apos;s
          own terms and privacy notice.
        </p>
      </Section>

      <Section title="contact and changes">
        <p>
          Material changes to data handling will be reflected on this page with an updated date. Questions
          can be raised through the project&apos;s{" "}
          <Link href="https://github.com/tonicoded/howmuchismydomain" target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
            GitHub repository
          </Link>
          .
        </p>
      </Section>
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
