import type { ParsedDomain, RegistrationLookup, RegistrationRecord } from "@/types/domain";

/**
 * RDAP registration-data provider.
 *
 * RDAP is the free, official successor to WHOIS. Responses vary a lot between
 * registries, so everything here is defensive: any field we cannot read comes
 * back as null and the UI omits it. We never invent registration data, and we
 * never surface registrant contact details (which are redacted at the source
 * anyway and are not ours to republish).
 */

const IANA_BOOTSTRAP_URL = "https://data.iana.org/rdap/dns.json";
const BOOTSTRAP_TTL_SECONDS = 60 * 60 * 24; // registry list changes very rarely
const DOMAIN_TTL_SECONDS = 60 * 60 * 6; // registration data is slow-moving
const REQUEST_TIMEOUT_MS = 7000;

const USER_AGENT = "howmuchismydomain/0.1 (+domain intelligence; RDAP client)";

interface BootstrapFile {
  services: Array<[string[], string[]]>;
}

/** tld -> RDAP base URL, from the IANA bootstrap registry. */
async function loadBootstrap(): Promise<Map<string, string>> {
  const response = await fetch(IANA_BOOTSTRAP_URL, {
    headers: { accept: "application/json", "user-agent": USER_AGENT },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    next: { revalidate: BOOTSTRAP_TTL_SECONDS, tags: ["rdap-bootstrap"] },
  });
  if (!response.ok) throw new Error(`bootstrap ${response.status}`);

  const data = (await response.json()) as BootstrapFile;
  const map = new Map<string, string>();
  for (const [tlds, urls] of data.services ?? []) {
    const base = urls.find((url) => url.startsWith("https://")) ?? urls[0];
    if (!base) continue;
    for (const tld of tlds) map.set(tld.toLowerCase(), base.replace(/\/+$/, ""));
  }
  return map;
}

async function resolveRdapBase(tld: string): Promise<string | null> {
  let bootstrap: Map<string, string>;
  try {
    bootstrap = await loadBootstrap();
  } catch {
    return null;
  }
  // Try the full suffix first (e.g. "co.uk"), then the last label ("uk").
  const direct = bootstrap.get(tld);
  if (direct) return direct;
  const lastLabel = tld.split(".").pop();
  return (lastLabel && bootstrap.get(lastLabel)) ?? null;
}

export async function lookupRegistration(parsed: ParsedDomain): Promise<RegistrationLookup> {
  const registrable = `${parsed.sld}.${parsed.tld}`;
  const base = await resolveRdapBase(parsed.tld);
  if (!base) {
    return { state: "unavailable", source: "rdap", reason: "no-rdap-service" };
  }

  const url = `${base}/domain/${encodeURIComponent(registrable)}`;
  const host = safeHost(url);

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { accept: "application/rdap+json, application/json", "user-agent": USER_AGENT },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      next: { revalidate: DOMAIN_TTL_SECONDS, tags: [`rdap:${registrable}`] },
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return { state: "unavailable", source: "rdap", reason: timedOut ? "timeout" : "network-error" };
  }

  if (response.status === 404) {
    return { state: "not-registered", source: "rdap", rdapServer: host };
  }
  if (response.status === 429) {
    return { state: "unavailable", source: "rdap", reason: "rate-limited" };
  }
  if (!response.ok) {
    return { state: "unavailable", source: "rdap", reason: "bad-response" };
  }

  let payload: RdapDomainResponse;
  try {
    payload = (await response.json()) as RdapDomainResponse;
  } catch {
    return { state: "unavailable", source: "rdap", reason: "bad-response" };
  }

  // Some registries answer 200 with an error object rather than a 404.
  if (typeof payload.errorCode === "number") {
    if (payload.errorCode === 404) return { state: "not-registered", source: "rdap", rdapServer: host };
    return { state: "unavailable", source: "rdap", reason: "bad-response" };
  }

  return { state: "registered", source: "rdap", record: toRegistrationRecord(payload, host) };
}

/* ------------------------------------------------------------------ */
/* RDAP response shapes (external — never leaves this module)          */
/* ------------------------------------------------------------------ */

interface RdapEvent {
  eventAction?: string;
  eventDate?: string;
}

type VCardEntry = [string, Record<string, unknown>, string, unknown];

interface RdapEntity {
  roles?: string[];
  handle?: string;
  vcardArray?: [string, VCardEntry[]];
  publicIds?: Array<{ type?: string; identifier?: string }>;
  links?: Array<{ rel?: string; href?: string; value?: string }>;
  entities?: RdapEntity[];
}

interface RdapDomainResponse {
  errorCode?: number;
  ldhName?: string;
  events?: RdapEvent[];
  status?: string[];
  entities?: RdapEntity[];
  nameservers?: Array<{ ldhName?: string }>;
  secureDNS?: { delegationSigned?: boolean; zoneSigned?: boolean };
}

function toRegistrationRecord(payload: RdapDomainResponse, rdapServer: string | null): RegistrationRecord {
  const registrar = findRegistrar(payload.entities ?? []);

  return {
    createdAt: findEventDate(payload.events, ["registration"]),
    updatedAt: findEventDate(payload.events, ["last changed", "last update of rdap database"]),
    expiresAt: findEventDate(payload.events, ["expiration"]),
    registrar: registrar?.name ?? null,
    registrarUrl: registrar?.url ?? null,
    statuses: (payload.status ?? []).filter((s): s is string => typeof s === "string"),
    nameservers: (payload.nameservers ?? [])
      .map((ns) => ns.ldhName?.toLowerCase())
      .filter((ns): ns is string => Boolean(ns))
      .sort(),
    dnssec: typeof payload.secureDNS?.delegationSigned === "boolean" ? payload.secureDNS.delegationSigned : null,
    rdapServer,
  };
}

function findEventDate(events: RdapEvent[] | undefined, actions: string[]): string | null {
  if (!events) return null;
  for (const action of actions) {
    const match = events.find((event) => event.eventAction?.toLowerCase() === action);
    if (match?.eventDate) {
      const date = new Date(match.eventDate);
      if (!Number.isNaN(date.getTime())) return date.toISOString();
    }
  }
  return null;
}

/**
 * Only the registrar entity is read. Registrant, admin and tech contacts are
 * deliberately ignored: they are redacted by most registries and republishing
 * them is not something this product does.
 */
function findRegistrar(entities: RdapEntity[], depth = 0): { name: string; url: string | null } | null {
  if (depth > 2) return null;
  for (const entity of entities) {
    if (entity.roles?.some((role) => role.toLowerCase() === "registrar")) {
      const name = readVCardField(entity, "fn") ?? entity.handle ?? null;
      if (name) {
        return { name, url: readRegistrarUrl(entity) };
      }
    }
    const nested = entity.entities ? findRegistrar(entity.entities, depth + 1) : null;
    if (nested) return nested;
  }
  return null;
}

function readVCardField(entity: RdapEntity, field: string): string | null {
  const entries = entity.vcardArray?.[1];
  if (!Array.isArray(entries)) return null;
  const entry = entries.find((item) => Array.isArray(item) && item[0] === field);
  const value = entry?.[3];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function readRegistrarUrl(entity: RdapEntity): string | null {
  const link = entity.links?.find((item) => item.rel === "about" && item.href?.startsWith("http"));
  if (link?.href) return link.href;
  const vcardUrl = readVCardField(entity, "url");
  return vcardUrl && vcardUrl.startsWith("http") ? vcardUrl : null;
}

function safeHost(url: string): string | null {
  try {
    return new URL(url).host;
  } catch {
    return null;
  }
}

/** Human-readable reason text for the "registration data unavailable" state. */
export function describeRegistrationFailure(reason: string): string {
  switch (reason) {
    case "no-rdap-service":
      return "This registry does not publish an RDAP service, so registration data can't be retrieved.";
    case "timeout":
      return "The registry's RDAP service did not respond in time.";
    case "rate-limited":
      return "The registry's RDAP service is rate-limiting requests right now.";
    case "network-error":
      return "The registry's RDAP service could not be reached.";
    default:
      return "The registry returned a response we couldn't read.";
  }
}
