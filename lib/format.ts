/** Presentation helpers. Everything here is pure and deterministic. */

/** Compact currency: 1200 -> "$1.2K", 2400000 -> "$2.4M". */
export function formatMoney(value: number, currency = "USD"): string {
  const prefix = currency === "USD" ? "$" : "";
  const suffix = currency === "USD" ? "" : ` ${currency}`;
  const n = Math.abs(value);

  let body: string;
  if (n >= 1_000_000_000) body = `${trim(n / 1_000_000_000)}B`;
  else if (n >= 1_000_000) body = `${trim(n / 1_000_000)}M`;
  else if (n >= 1_000) body = `${trim(n / 1_000)}K`;
  else body = String(Math.round(n));

  return `${prefix}${body}${suffix}`;
}

/** Exact currency for real, provider-supplied prices (never for estimates). */
export function formatPrice(value: number, currency = "USD"): string {
  // Cents matter for a $11.08 registration fee and are noise on a $35.6M sale.
  const fractionDigits = Math.abs(value) >= 1000 ? 0 : 2;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(value);
  } catch {
    return `${value.toFixed(fractionDigits)} ${currency}`;
  }
}

export function formatRange(low: number, high: number, currency = "USD"): string {
  return `${formatMoney(low, currency)} – ${formatMoney(high, currency)}`;
}

function trim(value: number): string {
  const rounded = value >= 100 ? Math.round(value) : Math.round(value * 10) / 10;
  return String(rounded);
}

export function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function yearOf(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return String(date.getUTCFullYear());
}

/** Fractional years between `iso` and now, or null when unparseable. */
export function yearsSince(iso: string | null, now = Date.now()): number | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const years = (now - date.getTime()) / (365.2425 * 24 * 60 * 60 * 1000);
  return years < 0 ? null : years;
}

export function formatAge(years: number | null): string | null {
  if (years === null) return null;
  if (years < 1) {
    const months = Math.max(1, Math.round(years * 12));
    return `${months} month${months === 1 ? "" : "s"}`;
  }
  const whole = Math.floor(years);
  return `${whole} year${whole === 1 ? "" : "s"}`;
}

/** "in 8 months" / "3 months ago" for expiry dates. */
export function formatRelativeToNow(iso: string | null, now = Date.now()): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const diffDays = Math.round((date.getTime() - now) / (24 * 60 * 60 * 1000));
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const abs = Math.abs(diffDays);
  if (abs >= 365) return rtf.format(Math.round(diffDays / 365), "year");
  if (abs >= 30) return rtf.format(Math.round(diffDays / 30), "month");
  return rtf.format(diffDays, "day");
}

/** RDAP statuses arrive as "client transfer prohibited"; make them presentable. */
export function formatStatusCode(status: string): string {
  return status
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word, index) => (index === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(" ");
}
