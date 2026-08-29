import { AlertCircle } from "lucide-react";
import { DataRow, DataRowSkeleton } from "./data-list";
import { loadIntelligence } from "@/lib/domain/intelligence";
import { describeRegistrationFailure } from "@/providers/rdap";
import { formatAge, formatDate, formatRelativeToNow, formatStatusCode } from "@/lib/format";
import { describeHistory } from "@/providers/wayback";

/**
 * Registration rows, streamed in once RDAP answers. When RDAP has nothing for
 * us we say so — this section never falls back to invented data.
 *
 * Registrant, admin and technical contacts are intentionally not shown.
 */
export async function RegistrationRows({ domain }: { domain: string }) {
  const intelligence = await loadIntelligence(domain);
  if (!intelligence) return null;

  const { registration, availability, ageYears, history } = intelligence;

  const archiveRow = history ? (
    <DataRow label="Web archive">
      {history.hasHistory ? (
        <a
          href={history.sourceUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:text-accent-ink"
        >
          {describeHistory(history)}
        </a>
      ) : (
        <span className="text-ink-3">No archived captures</span>
      )}
    </DataRow>
  ) : null;

  if (registration.state === "unavailable") {
    return (
      <div className="flex items-start gap-2.5 px-5 py-4">
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-ink-4" strokeWidth={1.75} aria-hidden />
        <div>
          <p className="text-[13px] font-medium text-ink">Registration data unavailable</p>
          <p className="mt-1 max-w-md text-[12.5px] leading-relaxed text-ink-3">
            {describeRegistrationFailure(registration.reason)}
          </p>
        </div>
      </div>
    );
  }

  if (registration.state === "not-registered") {
    return (
      <>
        <DataRow label="Registration">
          <span className="text-positive">No registration record at the registry</span>
        </DataRow>
        <DataRow label="Availability">
          {availability
            ? `${availability.state === "available" ? "Available" : "Registered"} · ${availability.providerLabel}`
            : "Not verified"}
        </DataRow>
        {archiveRow}
      </>
    );
  }

  const record = registration.record;
  const expires = formatDate(record.expiresAt);
  const expiresRelative = formatRelativeToNow(record.expiresAt);

  return (
    <>
      {record.createdAt ? (
        <DataRow label="Registered" mono>
          {formatDate(record.createdAt)}
        </DataRow>
      ) : null}

      {ageYears !== null ? (
        <DataRow label="Domain age" mono>
          {formatAge(ageYears)}
        </DataRow>
      ) : null}

      {expires ? (
        <DataRow label="Expires" mono>
          {expires}
          {expiresRelative ? <span className="ml-2 text-ink-3">({expiresRelative})</span> : null}
        </DataRow>
      ) : null}

      {record.updatedAt ? (
        <DataRow label="Last changed" mono>
          {formatDate(record.updatedAt)}
        </DataRow>
      ) : null}

      <DataRow label="Registrar">
        {record.registrarUrl && record.registrar ? (
          <a
            href={record.registrarUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:text-accent-ink"
          >
            {record.registrar}
          </a>
        ) : (
          record.registrar ?? <span className="text-ink-3">Not published</span>
        )}
      </DataRow>

      <DataRow label="Domain status">
        {record.statuses.length > 0 ? (
          <span className="flex flex-wrap gap-1">
            {record.statuses.map((status) => (
              <span key={status} className="rounded border border-line bg-paper px-1.5 py-0.5 text-[11.5px] text-ink-2">
                {formatStatusCode(status)}
              </span>
            ))}
          </span>
        ) : (
          <span className="text-ink-3">Not published</span>
        )}
      </DataRow>

      <DataRow label="DNSSEC">
        {record.dnssec === null ? (
          <span className="text-ink-3">Not published</span>
        ) : record.dnssec ? (
          "Signed"
        ) : (
          "Unsigned"
        )}
      </DataRow>

      <DataRow label="Nameservers">
        {record.nameservers.length > 0 ? (
          <span className="flex flex-col gap-0.5 numeric">
            {record.nameservers.map((ns) => (
              <span key={ns} className="truncate text-[12.5px] text-ink-2">
                {ns}
              </span>
            ))}
          </span>
        ) : (
          <span className="text-ink-3">Not published</span>
        )}
      </DataRow>

      {archiveRow}

      <DataRow label="Availability">
        {availability ? (
          <>
            {availability.state === "available" ? "Available" : "Registered"}
            <span className="ml-2 text-ink-3">via {availability.providerLabel}</span>
          </>
        ) : (
          <span className="text-ink-3">Availability not verified</span>
        )}
      </DataRow>
    </>
  );
}

export function RegistrationRowsSkeleton() {
  return (
    <>
      <DataRowSkeleton width="w-28" />
      <DataRowSkeleton width="w-20" />
      <DataRowSkeleton width="w-36" />
      <DataRowSkeleton width="w-44" />
      <DataRowSkeleton width="w-56" />
      <DataRowSkeleton width="w-24" />
    </>
  );
}
