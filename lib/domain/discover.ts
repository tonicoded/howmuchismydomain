import type { DomainFeatures, DomainPricing, DomainScore, ParsedDomain, Valuation } from "@/types/domain";
import {
  conceptRelevance,
  generateCandidates,
  generateTldSweep,
  generateVariations,
  type Candidate,
  type GenerationStyle,
} from "./generate";
import { normalizeDomain } from "./normalize";
import { extractFeatures } from "./features";
import { scoreDomain } from "./scoring";
import { valueDomain } from "./valuation";
import { screenDomains } from "@/providers/dns";
import { lookupRegistration } from "@/providers/rdap";
import { getTldPricingMap } from "@/providers/pricing";
import { lookupDomainHistories, type DomainHistory } from "@/providers/wayback";
import { DISCOVERY_TLDS, type DiscoveryTld } from "./discovery-config";

export { DISCOVERY_TLDS } from "./discovery-config";

/**
 * Discovery pipeline.
 *
 * 1. Build candidates — generated from a seed, swept across extensions, or
 *    derived as variations of a name that is already taken.
 * 2. Screen every candidate for availability over DNS. Fast, free, real.
 * 3. Score and value the survivors with the same modules the analysis page uses.
 * 4. Confirm against registry RDAP, which is authoritative, and drop anything
 *    RDAP knows about.
 * 5. Look up archived history for the finalists — an unregistered name with a
 *    decade of captures is a dropped domain, not a blank one.
 *
 * Every source here is free and unmetered. Nothing in this file invents a fact.
 */

export type DiscoveryMode = "ideas" | "sweep" | "variations";

export interface DiscoveryRow {
  parsed: ParsedDomain;
  features: DomainFeatures;
  score: DomainScore;
  valuation: Valuation;
  /**
   * "confirmed" — registry RDAP has no record.
   * "screened"  — DNS says unregistered, no RDAP service to confirm it.
   * "taken"     — registered (only ever shown in sweep mode).
   */
  availability: "confirmed" | "screened" | "taken";
  pricing: DomainPricing | null;
  /** Ranking that blends name quality, resale depth and carrying cost. */
  investmentScore: number;
  thesis: string;
  conceptScore: number;
  /** Which generation rule produced this name. */
  strategy: string;
  /** Internet Archive history, looked up for finalists only. */
  history: DomainHistory | null;
}

export interface DiscoveryOutcome {
  mode: DiscoveryMode;
  rows: DiscoveryRow[];
  generated: number;
  screened: number;
  confirmed: number;
  withHistory: number;
  seed: string;
}

const CANDIDATE_LIMIT = 320;
const DETERMINISTIC_LIMIT = 220;
const CONFIRM_POOL_LIMIT = 30;
const RESULT_LIMIT = 24;
const HISTORY_LOOKUP_LIMIT = 14;

export interface DiscoveryInput {
  seed: string;
  tlds: string[];
  maxLength: number;
  mode?: DiscoveryMode;
  minScore?: number;
  styles?: GenerationStyle[];
}

export async function discoverDomains(input: DiscoveryInput): Promise<DiscoveryOutcome> {
  const mode = input.mode ?? "ideas";
  const empty: DiscoveryOutcome = {
    mode, rows: [], generated: 0, screened: 0, confirmed: 0,
    withHistory: 0, seed: input.seed,
  };
  if (!input.seed) return empty;

  const candidates = await buildCandidates(input, mode);
  if (candidates.length === 0) return empty;

  const strategyOf = new Map(candidates.map((candidate) => [candidate.domain, candidate.strategy]));
  const domains = candidates.map((candidate) => candidate.domain);

  // Kicked off first so the slow upstream price list overlaps the DNS screen.
  const pricingPromise = getTldPricingMap(input.tlds);
  const screen = await screenDomains(domains);
  const pricing = await pricingPromise;

  // A sweep is a map of one name across extensions, so taken rows are part of
  // the answer. The other modes only ever show what is open.
  const shortlisted = mode === "sweep"
    ? domains
    : domains.filter((domain) => screen.get(domain) === "likely-available");

  const scored: DiscoveryRow[] = [];
  for (const domain of shortlisted) {
    const parsed = normalizeDomain(domain);
    if (!parsed.ok) continue;
    const features = extractFeatures(parsed.parsed);
    const score = scoreDomain(parsed.parsed, features);
    if (input.minScore && score.total < input.minScore && mode !== "sweep") continue;

    const domainPricing = pricing.get(parsed.parsed.tld) ?? null;
    const conceptScore = conceptRelevance(input.seed, parsed.parsed.sld);
    const isOpen = screen.get(domain) === "likely-available";
    const valuation = valueDomain({
      parsed: parsed.parsed,
      features,
      score,
      ageYears: null,
      isAvailable: isOpen,
    });

    scored.push({
      parsed: parsed.parsed,
      features,
      score,
      valuation,
      availability: isOpen ? "screened" : "taken",
      pricing: domainPricing,
      investmentScore: scoreInvestmentOpportunity(
        score.total,
        valuation.liquidityScore,
        conceptScore,
        domainPricing,
      ),
      thesis: investmentThesis(features),
      conceptScore,
      strategy: strategyOf.get(domain) ?? "generated",
      history: null,
    });
  }

  const ranked = mode === "sweep"
    ? scored // sweep keeps the extension order the user chose
    : scored.sort((a, b) =>
        b.investmentScore - a.investmentScore ||
        b.score.total - a.score.total ||
        a.parsed.sld.length - b.parsed.sld.length,
      );

  const pool = ranked.slice(0, mode === "sweep" ? DISCOVERY_TLDS.length : CONFIRM_POOL_LIMIT);

  // A DNS screen has false positives: a registered but undelegated name also
  // answers NXDOMAIN. Everything shortlisted is re-checked against RDAP.
  const confirmed = await confirmAvailability(pool.filter((row) => row.availability !== "taken"));
  const rows = pool
    .filter((row) => row.availability === "taken" || !confirmed.registered.has(row.parsed.domain))
    .slice(0, mode === "sweep" ? DISCOVERY_TLDS.length : RESULT_LIMIT);

  for (const row of rows) {
    if (confirmed.available.has(row.parsed.domain)) row.availability = "confirmed";
    if (confirmed.registered.has(row.parsed.domain)) row.availability = "taken";
  }

  // History only for names you could actually take.
  const openRows = rows.filter((row) => row.availability !== "taken").slice(0, HISTORY_LOOKUP_LIMIT);
  const histories = await lookupDomainHistories(openRows.map((row) => row.parsed.domain));
  for (const row of rows) row.history = histories.get(row.parsed.domain) ?? null;

  return {
    mode,
    rows,
    generated: candidates.length,
    screened: shortlisted.length,
    confirmed: rows.filter((row) => row.availability === "confirmed").length,
    withHistory: rows.filter((row) => row.history?.hasHistory).length,
    seed: input.seed,
  };
}

async function buildCandidates(input: DiscoveryInput, mode: DiscoveryMode): Promise<Candidate[]> {
  if (mode === "sweep") {
    return generateTldSweep(input.seed, [...DISCOVERY_TLDS]);
  }

  if (mode === "variations") {
    return generateVariations(input.seed, input.tlds, input.maxLength).slice(0, CANDIDATE_LIMIT);
  }

  const styles: GenerationStyle[] = input.styles ?? ["exact", "compound", "brandable", "prefixed", "short"];
  const deterministic = generateCandidates({
    seed: input.seed,
    tlds: input.tlds,
    maxLength: input.maxLength,
    styles,
    limit: DETERMINISTIC_LIMIT,
  });

  return deterministic.slice(0, CANDIDATE_LIMIT);
}

async function confirmAvailability(rows: DiscoveryRow[]): Promise<{ available: Set<string>; registered: Set<string> }> {
  const available = new Set<string>();
  const registered = new Set<string>();
  const queue = [...rows];

  const workers = Array.from({ length: Math.min(5, queue.length) }, async () => {
    for (;;) {
      const row = queue.shift();
      if (!row) return;
      const lookup = await lookupRegistration(row.parsed);
      if (lookup.state === "not-registered") available.add(row.parsed.domain);
      else if (lookup.state === "registered") registered.add(row.parsed.domain);
    }
  });

  await Promise.all(workers);
  return { available, registered };
}

/** Parses and clamps the query string into safe discovery input. */
export function parseDiscoveryParams(params: {
  q?: string;
  tld?: string;
  max?: string;
  mode?: string;
  min?: string;
}): { seed: string; tlds: string[]; maxLength: number; mode: DiscoveryMode; minScore: number } {
  const rawSeed = (params.q ?? "").toLowerCase().trim();
  // A variations search is normally pasted as a whole domain.
  const seed = rawSeed.split(".")[0].replace(/[^a-z0-9]/g, "").slice(0, 20);

  const requested = (params.tld ?? "com,io,ai,co").split(",").map((value) => value.trim().toLowerCase());
  const tlds = requested.filter((tld): tld is DiscoveryTld =>
    (DISCOVERY_TLDS as readonly string[]).includes(tld),
  );

  const parsedMax = Number.parseInt(params.max ?? "12", 10);
  const maxLength = Number.isFinite(parsedMax) ? Math.min(20, Math.max(3, parsedMax)) : 12;

  const mode: DiscoveryMode =
    params.mode === "sweep" || params.mode === "variations" ? params.mode : "ideas";

  const parsedMin = Number.parseInt(params.min ?? "0", 10);
  const minScore = Number.isFinite(parsedMin) ? Math.min(90, Math.max(0, parsedMin)) : 0;

  return { seed, tlds: tlds.length > 0 ? tlds : ["com", "io", "ai", "co"], maxLength, mode, minScore };
}

function scoreInvestmentOpportunity(
  domainScore: number,
  liquidityScore: number,
  conceptScore: number,
  pricing: DomainPricing | null,
): number {
  const annualCost = pricing?.renewal ?? pricing?.registration ?? 20;
  // A .ai at $83/year has to be materially better than a .com at $11 to be
  // worth holding, so carrying cost is a real penalty rather than a footnote.
  const carryingCostPenalty = Math.min(14, Math.max(0, Math.log10(Math.max(annualCost, 10) / 10) * 9));
  return Math.max(1, Math.min(99, Math.round(
    domainScore * 0.38 +
    liquidityScore * 0.31 +
    conceptScore * 0.31 -
    carryingCostPenalty,
  )));
}

function investmentThesis(features: DomainFeatures): string {
  if (features.length <= 4 && features.pronounceability >= 0.62) return `${features.length}-letter, pronounceable short brand`;
  if (features.length <= 4) return `${features.length}-letter scarce letter asset`;
  if (features.isDictionaryWord) return "single dictionary word";
  if (features.isExactCategoryTerm) return "exact commercial category";
  if (features.wordCount === 2) return "clear two-word commercial compound";
  if (features.pronounceability >= 0.72) return "pronounceable invented brand";
  return "compact speculative brand";
}
