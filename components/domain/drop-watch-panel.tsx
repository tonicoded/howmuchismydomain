import { AlertTriangle, History, Timer } from "lucide-react";
import { Panel } from "@/components/ui/panel";
import { loadIntelligence } from "@/lib/domain/intelligence";
import { describeHistory } from "@/providers/wayback";
import { formatDate } from "@/lib/format";

/**
 * The sniping signal on a registered domain.
 *
 * Everything here comes from the RDAP record we already fetched — status codes
 * and the published expiry date. No paid drop feed, no guesswork: if the
 * registry says a name is in redemption, it is on a clock, and that is worth
 * saying loudly. Renders nothing for names that are simply active.
 */
export async function DropWatchPanel({ domain }: { domain: string }) {
  const intelligence = await loadIntelligence(domain);
  if (!intelligence) return null;

  const { lifecycle, history } = intelligence;
  if (!lifecycle) return null;

  const soon = lifecycle.stage === "active" && lifecycle.daysToExpiry !== null && lifecycle.daysToExpiry <= 90;
  if (!lifecycle.dropping && !soon) return null;

  const urgent = lifecycle.dropping;

  return (
    <Panel className={urgent ? "border-accent/30 bg-accent-soft/45" : "border-line"}>
      <div className="px-5 py-5">
        <div className="flex items-center gap-2">
          {urgent ? (
            <AlertTriangle className="size-4 text-accent-ink" strokeWidth={2} aria-hidden />
          ) : (
            <Timer className="size-4 text-ink-3" strokeWidth={2} aria-hidden />
          )}
          <p
            className={
              urgent
                ? "text-[11px] font-semibold tracking-[0.1em] text-accent-ink uppercase"
                : "label"
            }
          >
            {urgent ? `drop watch · ${lifecycle.label}` : "renewal approaching"}
          </p>
        </div>

        <p className="mt-2.5 max-w-2xl text-[13.5px] leading-relaxed text-ink-2">{lifecycle.detail}</p>

        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line/70 pt-4 sm:grid-cols-3">
          {lifecycle.expiresAt ? (
            <div>
              <dt className="label">expires</dt>
              <dd className="mt-1 numeric text-[13.5px] text-ink">{formatDate(lifecycle.expiresAt)}</dd>
            </div>
          ) : null}
          {lifecycle.estimatedDropWindow ? (
            <div>
              <dt className="label">could release</dt>
              <dd className="mt-1 text-[13.5px] text-ink">{lifecycle.estimatedDropWindow}</dd>
            </div>
          ) : null}
          {lifecycle.daysToExpiry !== null ? (
            <div>
              <dt className="label">days to expiry</dt>
              <dd className="mt-1 numeric text-[13.5px] text-ink">{lifecycle.daysToExpiry}</dd>
            </div>
          ) : null}
        </dl>

        {history?.hasHistory ? (
          <p className="mt-4 flex items-center gap-2 border-t border-line/70 pt-4 text-[12.5px] text-ink-3">
            <History className="size-3.5 shrink-0 text-ink-4" strokeWidth={1.75} aria-hidden />
            {describeHistory(history)} in the Internet Archive.
          </p>
        ) : null}

        <p className="mt-3 text-[11.5px] leading-relaxed text-ink-4">
          Windows are the standard ICANN gTLD timeline, not a registry commitment. Owners renew right
          up to the last day, and many expiring names are auctioned by the registrar rather than
          released. This is a signal to watch, not a guarantee that anything will drop.
        </p>
      </div>
    </Panel>
  );
}
