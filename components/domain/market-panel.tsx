import Link from "next/link";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { loadIntelligence } from "@/lib/domain/intelligence";
import { formatMoney, formatPrice } from "@/lib/format";
import { DataList, DataRow } from "./data-list";

/**
 * Market data section.
 *
 * Renders only when a real market-data provider is configured and returns data.
 * When no source returns relevant evidence it renders nothing at all — the page
 * is designed to feel complete without inventing market observations.
 *
 * The three number classes below are deliberately kept in separate, differently
 * labelled blocks: a verified sale, an asking price and our estimate are not
 * interchangeable and must never share a column.
 */
export async function MarketPanel({ domain }: { domain: string }) {
  const intelligence = await loadIntelligence(domain);
  const market = intelligence?.market;
  if (!market) return null;

  const hasContent = market.lastSale || market.listing || market.appraisal || market.comparables.length > 0;
  if (!hasContent) return null;

  return (
    <Panel>
      <PanelHeader
        title="Sale history"
        action={<span className="text-[11.5px] text-ink-4">{market.providerLabel}</span>}
      />

      {market.lastSale ? (
        <div className="border-b border-line px-5 py-5">
          <p className="label">Last reported sale</p>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="numeric text-[28px] leading-none font-medium tracking-[-0.03em] text-ink">
              {formatMoney(market.lastSale.price, market.lastSale.currency)}
            </span>
            <span className="numeric text-[13px] text-ink-3">
              {formatPrice(market.lastSale.price, market.lastSale.currency)}
            </span>
            <span className="text-[13px] text-ink-2">in {market.lastSale.date}</span>
          </p>
          <p className="mt-2 max-w-lg text-[12px] leading-relaxed text-ink-3">
            A past transaction, not a current price or an offer — and a different kind of number
            from the estimate above. Figure {market.lastSale.sourceLabel}.
          </p>
        </div>
      ) : null}

      {market.listing ? (
        <div className="border-b border-line px-5 py-4">
          <p className="label">Current asking price</p>
          <p className="mt-1.5 numeric text-[20px] font-medium tracking-[-0.02em] text-ink">
            {formatPrice(market.listing.askingPrice, market.listing.currency)}
          </p>
          <p className="mt-1 text-[12px] text-ink-3">
            Listed on {market.listing.marketplace} · via {market.listing.sourceLabel}
          </p>
        </div>
      ) : null}

      {market.appraisal ? (
        <div className="border-b border-line px-5 py-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="label">third-party market model</p>
              <p className="mt-1.5 numeric text-[20px] font-medium tracking-[-0.02em] text-ink">
                {formatPrice(market.appraisal.retailValue, "USD")}
              </p>
            </div>
            {market.appraisal.salesProbability !== null ? (
              <div className="text-right">
                <p className="label">provider sale probability</p>
                <p className="mt-1.5 numeric text-[16px] font-medium text-ink">
                  {(market.appraisal.salesProbability * 100).toFixed(2)}%
                </p>
              </div>
            ) : null}
          </div>
          <p className="mt-2 max-w-xl text-[12px] leading-relaxed text-ink-3">
            {market.appraisal.sourceUrl ? (
              <Link
                href={market.appraisal.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-line-strong underline-offset-4 hover:text-ink"
              >
                {market.appraisal.providerLabel}
              </Link>
            ) : market.appraisal.providerLabel} output trained on historical aftermarket data. This is
            another model signal, not a reported transaction or guaranteed sale price.
          </p>
        </div>
      ) : null}

      {market.comparables.length > 0 ? (
        <div className="pt-4">
          <p className="label px-5">Comparable reported sales</p>
          <DataList className="mt-2">
            {market.comparables.map((comparable) => (
              <DataRow key={`${comparable.domain}-${comparable.date}`} label={comparable.domain} mono>
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{formatMoney(comparable.price, comparable.currency)}</span>
                  <span className="text-[12px] text-ink-3">{comparable.date}</span>
                </span>
              </DataRow>
            ))}
          </DataList>
          <p className="px-5 py-3 text-[11.5px] leading-relaxed text-ink-4">
            Names with a comparable extension, structure or category. Publicly reported figures, not
            independently verified, and not adjusted for the years since.
          </p>
        </div>
      ) : null}
    </Panel>
  );
}
