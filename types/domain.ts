import type { DomainLifecycle } from "@/lib/domain/lifecycle";
import type { DomainHistory } from "@/providers/wayback";

/**
 * Internal, normalized domain models.
 *
 * Nothing in here is a raw third-party API shape. Providers are responsible for
 * mapping their own responses into these types so the UI never touches an
 * external payload directly.
 */

export type DomainState = "registered" | "available" | "unknown";

/** A parsed, normalized domain name. */
export interface ParsedDomain {
  /** Full normalized ASCII domain, e.g. "cursor.com" */
  domain: string;
  /** Registrable label, e.g. "cursor" */
  sld: string;
  /** Public suffix, e.g. "com" or "co.uk" */
  tld: string;
  /** Sub-labels below the registrable domain, e.g. ["blog"] for blog.cursor.com */
  subdomains: string[];
  /** True when the input contained non-ASCII characters (converted to punycode). */
  isIdn: boolean;
  /** Unicode presentation form when the domain is an IDN, otherwise same as `domain`. */
  unicode: string;
}

/* ------------------------------------------------------------------ */
/* Registration (RDAP)                                                 */
/* ------------------------------------------------------------------ */

export interface RegistrationRecord {
  /** ISO date strings, or null when the registry does not publish them. */
  createdAt: string | null;
  updatedAt: string | null;
  expiresAt: string | null;
  registrar: string | null;
  registrarUrl: string | null;
  /** RDAP status codes, e.g. ["client transfer prohibited"] */
  statuses: string[];
  nameservers: string[];
  /** null when the registry does not report DNSSEC state. */
  dnssec: boolean | null;
  /** Host that answered, for transparency in the UI. */
  rdapServer: string | null;
}

export type RegistrationLookup =
  | { state: "registered"; source: "rdap"; record: RegistrationRecord }
  | { state: "not-registered"; source: "rdap"; rdapServer: string | null }
  | { state: "unavailable"; source: "rdap"; reason: RegistrationFailureReason };

export type RegistrationFailureReason =
  | "no-rdap-service"
  | "timeout"
  | "network-error"
  | "bad-response"
  | "rate-limited";

/* ------------------------------------------------------------------ */
/* Availability                                                        */
/* ------------------------------------------------------------------ */

export interface DomainPricing {
  currency: string;
  /** Price for the first registration period, in major currency units. */
  registration: number | null;
  /** Renewal price per period, when the provider reports it. */
  renewal: number | null;
  periodYears: number;
  /** Human label for where the price came from, always shown in the UI. */
  sourceLabel: string;
  /**
   * "quote" — the provider priced this exact domain.
   * "tld-list" — the registrar's standard price for the extension, which does
   * not apply to registry-premium names. The UI must say which it is.
   */
  kind: "quote" | "tld-list";
}

export interface AvailabilityResult {
  state: DomainState;
  /** False when the provider itself flags the answer as non-authoritative. */
  definitive: boolean;
  providerId: string;
  providerLabel: string;
  pricing: DomainPricing | null;
  checkedAt: string;
}

export interface DomainAvailabilityProvider {
  id: string;
  label: string;
  /** Providers that need credentials return false until they are configured. */
  isConfigured(): boolean;
  check(domain: ParsedDomain): Promise<AvailabilityResult | null>;
}

/* ------------------------------------------------------------------ */
/* Market data                                                         */
/* ------------------------------------------------------------------ */

/**
 * Three fundamentally different numbers that must never be merged in the UI:
 * a verified past sale, a current asking price, and our own estimate.
 */
export interface VerifiedSale {
  price: number;
  currency: string;
  /** ISO date or year-only string. */
  date: string;
  venue: string | null;
  sourceLabel: string;
  sourceUrl?: string | null;
}

export interface MarketplaceListing {
  askingPrice: number;
  currency: string;
  marketplace: string;
  url: string | null;
  sourceLabel: string;
}

export interface ComparableSale {
  domain: string;
  price: number;
  currency: string;
  date: string;
  sourceLabel: string;
}

/** A third-party model output backed by that provider's own market dataset. */
export interface ExternalAppraisal {
  retailValue: number;
  wholesaleValue: number | null;
  listPrice: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  /** Normalized to 0-1 when the provider publishes it. */
  salesProbability: number | null;
  providerLabel: string;
  sourceUrl: string | null;
}

export interface MarketData {
  lastSale: VerifiedSale | null;
  listing: MarketplaceListing | null;
  comparables: ComparableSale[];
  appraisal: ExternalAppraisal | null;
  providerLabel: string;
}

export interface DomainMarketDataProvider {
  id: string;
  label: string;
  isConfigured(): boolean;
  lookup(domain: ParsedDomain): Promise<MarketData | null>;
}

/* ------------------------------------------------------------------ */
/* Scoring                                                             */
/* ------------------------------------------------------------------ */

export type ScoreComponentId =
  | "brandability"
  | "length"
  | "tld"
  | "memorability"
  | "commercial"
  | "keyword"
  | "search";

export interface ScoreComponent {
  id: ScoreComponentId;
  label: string;
  /** 0-100 */
  score: number;
  /** 0-1, contribution to the overall score. */
  weight: number;
  /** Deterministic, human-readable justification. Never model-generated. */
  reason: string;
}

export interface DomainScore {
  /** 0-100 */
  total: number;
  components: ScoreComponent[];
  /** Version tag so scores rendered in the UI can be traced to a model version. */
  model: string;
}

/* ------------------------------------------------------------------ */
/* Valuation                                                           */
/* ------------------------------------------------------------------ */

export type Confidence = "low" | "medium" | "high";

export interface ValuationDriver {
  label: string;
  /** Direction of the effect on the estimate. */
  effect: "positive" | "negative" | "neutral";
  detail: string;
}

export interface Valuation {
  currency: "USD";
  estimatedLow: number;
  estimatedMid: number;
  estimatedHigh: number;
  /** Investor-to-investor range: lower price, faster exit, portfolio economics. */
  wholesaleLow: number;
  wholesaleHigh: number;
  /** Patient end-user range. Mirrors estimatedLow/High for backwards compatibility. */
  retailLow: number;
  retailHigh: number;
  /** A defensible initial buy-now ask, not a guaranteed sale price. */
  suggestedListPrice: number;
  /** 0-100 modelled ease of resale; not a measured sell-through rate. */
  liquidityScore: number;
  liquidityBand: "thin" | "selective" | "active";
  /** Only populated when a real provider publishes a probability. */
  salesProbability: number | null;
  evidenceCount: number;
  evidenceLabel: string;
  confidence: Confidence;
  /**
   * True for exceptional names whose price is set by a specific buyer rather
   * than by the name's characteristics. A range is still shown — it is simply
   * wider, and the UI labels it as high uncertainty.
   */
  highUncertainty: boolean;
  score: number;
  /** True when a reported past sale of this domain informed the estimate. */
  anchoredOnSale: boolean;
  /** True when a live third-party appraisal informed the consensus. */
  anchoredOnMarketData: boolean;
  drivers: ValuationDriver[];
  model: string;
}

/* ------------------------------------------------------------------ */
/* Aggregate                                                           */
/* ------------------------------------------------------------------ */

export interface DomainFeatures {
  length: number;
  words: string[];
  wordCount: number;
  isDictionaryWord: boolean;
  hasHyphen: boolean;
  hasDigit: boolean;
  digitCount: number;
  vowelRatio: boolean;
  pronounceability: number;
  tldTier: number;
  tldLabel: string;
  commercialCategories: string[];
  isPremiumKeyword: boolean;
  /** How much latent buyer demand the vocabulary carries. */
  demandTier: "top" | "common" | "none";
  /** The label is itself a commercial-category term (e.g. "insurance"). */
  isExactCategoryTerm: boolean;
  /** 0-1 strength of that category, when it matched. */
  categoryWeight: number;
  /** The name is a high-intent commercial search phrase (e.g. "carinsurance"). */
  isHighValuePhrase: boolean;
  isAcronym: boolean;
  isNumericOnly: boolean;
  repeatedCharRuns: number;
}

export interface DomainIntelligence {
  parsed: ParsedDomain;
  registration: RegistrationLookup;
  availability: AvailabilityResult | null;
  market: MarketData | null;
  score: DomainScore;
  valuation: Valuation;
  features: DomainFeatures;
  /** Derived, normalized state used by the UI for the headline status chip. */
  state: DomainState;
  ageYears: number | null;
  /** Where a registered name sits in the expiry lifecycle, when known. */
  lifecycle: DomainLifecycle | null;
  /** Internet Archive history — the strongest signal on an available name. */
  history: DomainHistory | null;
}
