import type { ParsedDomain } from "@/types/domain";

/**
 * A deliberately small set of multi-label public suffixes. This is not a full
 * Public Suffix List — it covers the suffixes people actually search for, and
 * falls back to "last label" behaviour for everything else.
 */
const MULTI_LABEL_SUFFIXES = new Set([
  "co.uk", "org.uk", "me.uk", "ac.uk", "gov.uk", "net.uk", "ltd.uk", "plc.uk",
  "com.au", "net.au", "org.au", "edu.au", "id.au",
  "co.nz", "net.nz", "org.nz",
  "co.za", "org.za", "net.za",
  "co.jp", "or.jp", "ne.jp", "ac.jp", "go.jp",
  "co.kr", "or.kr",
  "com.br", "net.br", "org.br",
  "com.mx", "com.ar", "com.co", "com.pe", "com.tr", "com.cn", "net.cn",
  "org.cn", "com.hk", "com.sg", "com.my", "com.ph", "com.vn", "com.tw",
  "co.in", "net.in", "org.in", "co.il", "co.id", "co.th", "in.th",
  "com.pl", "com.ua", "com.ru", "com.es", "com.pt", "com.gr", "com.eg",
  "com.sa", "com.ng", "com.gh", "com.pk", "com.bd",
]);

const LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export type NormalizeResult =
  | { ok: true; parsed: ParsedDomain }
  | { ok: false; error: NormalizeError; suggestion: string | null; message: string };

export type NormalizeError =
  | "empty"
  | "missing-tld"
  | "invalid-characters"
  | "invalid-label"
  | "invalid-tld"
  | "too-long";

/**
 * Turns arbitrary user input into a canonical registrable domain.
 *
 *   "https://www.Cursor.com/pricing?x=1" -> "cursor.com"
 *   "  CURSOR.COM.  "                   -> "cursor.com"
 *   "münchen.de"                        -> "xn--mnchen-3ya.de"
 */
export function normalizeDomain(input: string): NormalizeResult {
  const raw = (input ?? "").trim();
  if (!raw) {
    return { ok: false, error: "empty", suggestion: null, message: "Enter a domain name." };
  }

  let host = raw;

  // Strip a scheme, and anything that looks like one, then userinfo/path/query.
  host = host.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "");
  host = host.replace(/^\/\//, "");
  host = host.split(/[/?#\\]/)[0];
  host = host.split("@").pop() ?? host;
  // Strip a port.
  host = host.replace(/:\d+$/, "");
  // Strip a trailing root dot and surrounding whitespace/quotes.
  host = host.replace(/^["'\s.]+|["'\s.]+$/g, "");

  if (!host) {
    return { ok: false, error: "empty", suggestion: null, message: "Enter a domain name." };
  }

  // IDN -> punycode via the platform URL parser (also lowercases).
  let ascii = host.toLowerCase();
  let unicodeHost = host.toLowerCase();
  const isIdn = /[^\x00-\x7F]/.test(host);
  if (isIdn) {
    try {
      ascii = new URL(`http://${host}`).hostname;
    } catch {
      return {
        ok: false,
        error: "invalid-characters",
        suggestion: null,
        message: "That name can't be converted to a valid domain.",
      };
    }
  }

  if (ascii.length > 253) {
    return { ok: false, error: "too-long", suggestion: null, message: "That domain name is too long." };
  }

  if (!ascii.includes(".")) {
    const suggestion = LABEL_RE.test(ascii) ? `${ascii}.com` : null;
    return {
      ok: false,
      error: "missing-tld",
      suggestion,
      message: suggestion ? `Did you mean ${suggestion}?` : "Enter a valid domain name.",
    };
  }

  const labels = ascii.split(".");
  if (labels.some((label) => !LABEL_RE.test(label))) {
    return {
      ok: false,
      error: "invalid-label",
      suggestion: null,
      message: "Enter a valid domain name.",
    };
  }

  const tld = resolvePublicSuffix(labels);
  const tldLabelCount = tld.split(".").length;
  if (labels.length <= tldLabelCount) {
    return {
      ok: false,
      error: "missing-tld",
      suggestion: null,
      message: "Enter a full domain name, e.g. example.co.uk.",
    };
  }

  const lastLabel = labels[labels.length - 1];
  if (!/^[a-z]{2,}$/.test(lastLabel) && !lastLabel.startsWith("xn--")) {
    return {
      ok: false,
      error: "invalid-tld",
      suggestion: null,
      message: "That doesn't look like a valid domain extension.",
    };
  }

  const sldIndex = labels.length - tldLabelCount - 1;
  const sld = labels[sldIndex];
  let subdomains = labels.slice(0, sldIndex);

  // "www" is presentation, not identity.
  if (subdomains.length === 1 && subdomains[0] === "www") subdomains = [];

  const domain = [...subdomains, sld, tld].join(".");

  if (isIdn) {
    try {
      unicodeHost = host.toLowerCase();
    } catch {
      unicodeHost = domain;
    }
  }

  return {
    ok: true,
    parsed: {
      domain,
      sld,
      tld,
      subdomains,
      isIdn,
      unicode: isIdn ? unicodeHost.replace(/^www\./, "") : domain,
    },
  };
}

function resolvePublicSuffix(labels: string[]): string {
  if (labels.length >= 3) {
    const candidate = labels.slice(-2).join(".");
    if (MULTI_LABEL_SUFFIXES.has(candidate)) return candidate;
  }
  return labels[labels.length - 1];
}

/** Safe for use in a URL path segment. */
export function domainHref(domain: string): string {
  return `/domain/${encodeURIComponent(domain)}`;
}

/** True when `input` already equals its normalized form. */
export function isCanonical(input: string, parsed: ParsedDomain): boolean {
  return input === parsed.domain;
}
