import type {
  ComparableSale,
  Confidence,
  DomainFeatures,
  DomainScore,
  ExternalAppraisal,
  ParsedDomain,
  Valuation,
  ValuationDriver,
} from "@/types/domain";
import { commercialCategoryLabels, commercialWeight } from "./features";
import { getTldProfile } from "./tld";
import { findMarketBenchmark } from "@/data/market-benchmarks";

/**
 * EXPERIMENTAL VALUATION MODEL — READ THIS BEFORE TRUSTING ANY NUMBER IT EMITS.
 *
 * This is a transparent consensus model over the domain string, extension,
 * age and any market evidence supplied by providers. It has no access to
 * traffic, trademarks or private buyer intent, all of which can dominate
 * real-world prices. It is an *estimate of a plausible range*, not an appraisal,
 * an offer, or a market price.
 *
 * Design rules enforced here:
 *  - never emit false precision (outputs are rounded to two significant digits)
 *  - never emit a confident number for names the model cannot reason about
 *    (those are flagged `highUncertainty` and shown as a wide range)
 *  - an available domain is discounted hard: if nobody has registered it,
 *    the market has already priced it.
 *
 * Swap this file for a real model without touching the UI.
 */
export const VALUATION_MODEL_VERSION = "market-consensus-v1.0";

/** Above this mid-point estimates are flagged as high uncertainty (still shown). */
export const HIGH_UNCERTAINTY_USD = 1_500_000;

/**
 * Where diminishing returns kick in. Raw multiplicative output explodes on
 * exceptional names ($47M for a two-letter .com), so everything above this point
 * is compressed. The result stays large — it just stops being absurd.
 */
const SOFT_CAP_START_USD = 10_000_000;
const SOFT_CAP_EXPONENT = 0.65;

function compressTopEnd(value: number): number {
  if (value <= SOFT_CAP_START_USD) return value;
  return SOFT_CAP_START_USD * Math.pow(value / SOFT_CAP_START_USD, SOFT_CAP_EXPONENT);
}

/**
 * Length multipliers, calibrated for a strong extension.
 *
 * Flatter than a naive scarcity curve on purpose: insurance.com is nine
 * characters and has sold for more than most four-letter names, because the
 * term carries the value. Length is a strong signal, not the only one.
 */
const LENGTH_MULTIPLIER: Record<number, number> = {
  1: 600, 2: 250, 3: 60, 4: 14, 5: 8, 6: 5, 7: 3.2, 8: 2.2,
  9: 1.7, 10: 1.35, 11: 1.1, 12: 0.9, 13: 0.75, 14: 0.62, 15: 0.5,
};

/**
 * A term with real buyer demand keeps a floor under its length multiplier —
 * the market pays for the word, not the character count.
 */
const DEMAND_LENGTH_FLOOR = 5;

/** Exact-match phrases are priced by the phrase, so length barely matters. */
const PHRASE_LENGTH_FLOOR = 8;

/** Ceiling on the stacked demand/category/phrase premium. */
const MAX_PREMIUM_MULTIPLIER = 30;

export interface ValuationInput {
  parsed: ParsedDomain;
  features: DomainFeatures;
  score: DomainScore;
  /** Age in years, when registration data is available. */
  ageYears: number | null;
  /** Confirmed-available domains are valued as acquisition cost, not resale. */
  isAvailable: boolean;
  /**
   * A reported past sale of THIS domain, when one is known.
   *
   * The single best comparable for an asset is the asset itself, so the model
   * anchors on it — and says so in the drivers. This is a model *input*; the
   * sale price is still displayed separately from the estimate, never merged
   * into it.
   */
  reportedSale?: { price: number; currency: string; year: number } | null;
  /** Real reported sales selected by the market-data provider. */
  comparables?: ComparableSale[];
  /** Optional live third-party appraisal trained on a larger sales corpus. */
  externalAppraisal?: ExternalAppraisal | null;
}

export function valueDomain(input: ValuationInput): Valuation {
  const { parsed, features, score, ageYears, isAvailable } = input;
  const tld = getTldProfile(parsed.tld);
  const drivers: ValuationDriver[] = [];

  let value = tld.base;
  drivers.push({
    label: `${tld.label} extension`,
    effect: tld.score >= 70 ? "positive" : tld.score >= 50 ? "neutral" : "negative",
    detail: `${tld.label} is ${tld.note}.`,
  });

  const rawLengthMultiplier =
    LENGTH_MULTIPLIER[features.length] ?? Math.max(0.2, 0.5 - (features.length - 15) * 0.02);
  const highDemandTerm =
    features.demandTier === "top" ||
    features.isHighValuePhrase ||
    (features.isExactCategoryTerm && features.categoryWeight >= 0.8);
  const lengthMultiplier = features.isHighValuePhrase
    ? Math.max(rawLengthMultiplier, PHRASE_LENGTH_FLOOR)
    : highDemandTerm
      ? Math.max(rawLengthMultiplier, DEMAND_LENGTH_FLOOR)
      : rawLengthMultiplier;
  value *= lengthMultiplier;
  drivers.push({
    label: `${features.length} characters`,
    effect: features.length <= 8 ? "positive" : features.length <= 12 ? "neutral" : "negative",
    detail:
      features.length <= 6
        ? "Short names are a genuinely scarce asset and carry most of the premium in this estimate."
        : features.length <= 12
          ? "A moderate length, which neither adds nor removes much value on its own."
          : "Longer names have a much thinner buyer pool.",
  });

  const rawWordMultiplier = features.isDictionaryWord
    ? 5.5
    : features.isPremiumKeyword
      ? 4.5
      : features.wordCount === 2
        ? 2.1
        : features.wordCount >= 3
          ? 0.9
          : features.isAcronym
            ? 1.6
            : features.pronounceability >= 0.7
              ? 1.1
              : 0.5;

  // On a two-letter name the length multiplier already prices the scarcity;
  // multiplying it again by "is a real word" double-counts.
  const wordMultiplier = 1 + (rawWordMultiplier - 1) * Math.min(1, features.length / 5);
  value *= wordMultiplier;

  if (features.isDictionaryWord) {
    drivers.push({
      label: "Single dictionary word",
      effect: "positive",
      detail: "One-word names are the scarcest category and the most consistently traded.",
    });
  } else if (features.wordCount === 2) {
    drivers.push({
      label: "Two-word compound",
      effect: "neutral",
      detail: `Reads as ${features.words.join(" + ")}, which keeps the meaning legible but is far less scarce than a single word.`,
    });
  } else if (features.wordCount === 0) {
    drivers.push({
      label: "Invented term",
      effect: features.pronounceability >= 0.7 ? "neutral" : "negative",
      detail:
        features.pronounceability >= 0.7
          ? "Coined names can make strong brands, but they have no inherent resale demand."
          : "An unusual letter pattern with no recognisable meaning narrows the buyer pool sharply.",
    });
  }

  // Demand and category are added rather than multiplied: a term that is both
  // an everyday word and a category name is worth more than either alone, but
  // not the product of the two.
  const demandBoost = features.demandTier === "top" ? 9 : features.demandTier === "common" ? 0.3 : 0;
  const categoryWeightValue = commercialWeight(features.commercialCategories);
  const categoryBoost = features.isExactCategoryTerm
    ? features.categoryWeight * 10
    : categoryWeightValue * 0.5;
  const phraseBoost = features.isHighValuePhrase ? Math.max(categoryWeightValue, 0.6) * 25 : 0;

  value *= Math.min(1 + demandBoost + categoryBoost + phraseBoost, MAX_PREMIUM_MULTIPLIER);

  if (features.isHighValuePhrase) {
    drivers.push({
      label: "Exact-match search phrase",
      effect: "positive",
      detail:
        "The name is a phrase people search with buying intent. Exact-match phrases in high-spend categories are behind several of the largest domain sales ever recorded.",
    });
  }

  if (features.demandTier === "top") {
    drivers.push({
      label: "Everyday term",
      effect: "positive",
      detail:
        "A word with mass recognition. Names people already use in conversation have a far wider pool of potential buyers than obscure ones of the same length.",
    });
  }
  if (features.isExactCategoryTerm) {
    drivers.push({
      label: "Exact category match",
      effect: "positive",
      detail: `The name is itself the term for ${commercialCategoryLabels(features.commercialCategories).join(", ").toLowerCase()} — the category of domain that has produced the largest recorded sales.`,
    });
  } else if (categoryWeightValue > 0) {
    drivers.push({
      label: "Commercial category",
      effect: "positive",
      detail: `Vocabulary tied to ${commercialCategoryLabels(features.commercialCategories).join(", ").toLowerCase()}, where buyers have historically paid more.`,
    });
  }

  if (features.hasHyphen) {
    value *= 0.2;
    drivers.push({
      label: "Contains a hyphen",
      effect: "negative",
      detail: "Hyphenated names trade at a steep discount to their unhyphenated equivalents.",
    });
  }
  if (features.hasDigit && !features.isNumericOnly) {
    value *= 0.35;
    drivers.push({
      label: "Contains digits",
      effect: "negative",
      detail: "Mixing letters and digits creates spelling ambiguity and reduces demand.",
    });
  }

  // Overall quality, applied gently so it shapes rather than dominates.
  value *= Math.pow(Math.max(score.total, 20) / 62, 2.4);

  if (ageYears !== null && ageYears > 0) {
    const ageMultiplier = 1 + Math.min(ageYears, 25) * 0.012;
    value *= ageMultiplier;
    if (ageYears >= 10) {
      drivers.push({
        label: `${Math.floor(ageYears)} years registered`,
        effect: "positive",
        detail: "Long-held domains signal an established name and are rarely released.",
      });
    }
  }

  if (isAvailable) {
    value *= 0.06;
    value = Math.min(value, 25_000);
    drivers.push({
      label: "Currently unregistered",
      effect: "negative",
      detail:
        "The strongest signal in this model: a name nobody has registered has already been priced by the market. This figure is potential, not a resale value.",
    });
  }

  let mid = Math.max(12, compressTopEnd(value));
  let evidenceCount = 0;

  // Anchor on a known sale of the same domain, weighted down as it ages.
  const sale = input.reportedSale;
  let anchoredOnSale = false;
  if (sale && sale.price > 0 && !isAvailable) {
    const yearsSinceSale = Math.max(0, new Date().getUTCFullYear() - sale.year);
    const weight = Math.min(0.85, Math.max(0.5, 0.85 - yearsSinceSale * 0.015));
    mid = Math.exp(weight * Math.log(sale.price) + (1 - weight) * Math.log(mid));
    anchoredOnSale = true;
    evidenceCount += 1;
    drivers.unshift({
      label: `Anchored on a ${sale.year} sale`,
      effect: "neutral",
      detail: `This domain is publicly reported to have sold for ${formatCompactUsd(sale.price)} in ${sale.year}. A past sale of the same name is the strongest comparable available, so the estimate is weighted towards it — less heavily the older the sale is.`,
    });
  }

  const benchmark = findMarketBenchmark(parsed, features);
  if (benchmark && !isAvailable) {
    const benchmarkWeight = benchmark.statistic === "median" ? 0.22 : 0.12;
    mid = logBlend(mid, benchmark.value, benchmarkWeight);
    evidenceCount += 1;
    drivers.unshift({
      label: `${benchmark.label} market benchmark`,
      effect: "neutral",
      detail: `${benchmark.sourceLabel} reported a ${formatCompactUsd(benchmark.value)} ${benchmark.statistic} for ${benchmark.label} transactions in ${benchmark.period}. The aggregate is a calibration point, not a direct comparable.`,
    });
  }

  // Comparable sales are blended in log space because domain prices span
  // several orders of magnitude. A geometric median is robust to one giant
  // outlier and the low weight prevents a merely similar name from dominating.
  const comparablePrices = (input.comparables ?? [])
    .map((comparable) => comparable.price)
    .filter((price) => Number.isFinite(price) && price > 0)
    .sort((a, b) => a - b);
  if (comparablePrices.length > 0 && !isAvailable) {
    const comparableAnchor = geometricMedian(comparablePrices);
    const comparableWeight = anchoredOnSale ? 0.06 : Math.min(0.22, 0.1 + comparablePrices.length * 0.025);
    mid = logBlend(mid, comparableAnchor, comparableWeight);
    evidenceCount += comparablePrices.length;
    drivers.unshift({
      label: `${comparablePrices.length} reported comparable${comparablePrices.length === 1 ? "" : "s"}`,
      effect: "neutral",
      detail: `The model uses a conservative geometric median of ${comparablePrices.length} reported sale${comparablePrices.length === 1 ? "" : "s"} with similar structure, extension or commercial category. Comparables inform the estimate; they do not set it.`,
    });
  }

  const external = input.externalAppraisal;
  let anchoredOnMarketData = false;
  if (external && external.retailValue > 0 && !isAvailable) {
    // A live appraisal trained on a broad transaction corpus is stronger than
    // the local shape model, but remains a model rather than a market offer.
    const externalWeight = anchoredOnSale ? 0.42 : 0.62;
    mid = logBlend(mid, external.retailValue, externalWeight);
    anchoredOnMarketData = true;
    evidenceCount += 1;
    drivers.unshift({
      label: `${external.providerLabel} market signal`,
      effect: "neutral",
      detail: `A live third-party appraisal trained on historical aftermarket data contributes to the consensus. It is kept separate from reported transactions and is never treated as a guaranteed sale price.`,
    });
  }

  const assessed = assessConfidence({
    mid,
    features,
    tldScore: tld.score,
    isAvailable,
    evidenceCount,
    hasExternalAppraisal: anchoredOnMarketData,
  });
  const highUncertainty = assessed.highUncertainty;
  let confidence = assessed.confidence;

  // A past sale is real evidence, but it is not a current price: it lifts a
  // "low" to "medium" and never produces "high".
  if (anchoredOnSale && confidence === "low") confidence = "medium";
  if (anchoredOnSale && confidence === "high") confidence = "medium";

  if (highUncertainty) {
    drivers.push({
      label: "Exceptional tier",
      effect: "neutral",
      detail:
        "Names like this are ultimately priced by one buyer's strategic need, which the model cannot observe. The range is deliberately wide and the real number can land outside it.",
    });
  }
  const spread = highUncertainty ? 2.5 : confidence === "high" ? 1.4 : confidence === "medium" ? 1.8 : 2.3;
  const retailLow = external?.minPrice && anchoredOnMarketData
    ? logBlend(mid / spread, external.minPrice, 0.45)
    : mid / spread;
  const retailHigh = external?.maxPrice && anchoredOnMarketData
    ? logBlend(mid * spread, external.maxPrice, 0.45)
    : mid * spread;

  const liquidityScore = assessLiquidity(features, score.total, tld.score, isAvailable);
  const liquidityBand = liquidityScore >= 72 ? "active" : liquidityScore >= 48 ? "selective" : "thin";
  const derivedWholesaleMid = mid * (0.08 + (liquidityScore / 100) * 0.2);
  const wholesaleMid = external?.wholesaleValue && anchoredOnMarketData
    ? logBlend(derivedWholesaleMid, external.wholesaleValue, 0.7)
    : derivedWholesaleMid;
  const suggestedListPrice = external?.listPrice && anchoredOnMarketData
    ? external.listPrice
    : retailHigh * 1.18;

  const evidenceParts = [
    anchoredOnMarketData ? "live market appraisal" : null,
    anchoredOnSale ? "same-domain reported sale" : null,
    benchmark ? `${benchmark.period} market benchmark` : null,
    comparablePrices.length ? `${comparablePrices.length} reported comparables` : null,
  ].filter((part): part is string => Boolean(part));
  const evidenceLabel = evidenceParts.length > 0
    ? evidenceParts.join(" + ")
    : "name, extension and registry signals";

  return {
    currency: "USD",
    estimatedLow: roundEstimate(retailLow, "down"),
    estimatedMid: roundEstimate(mid, "nearest"),
    estimatedHigh: roundEstimate(retailHigh, "up"),
    wholesaleLow: roundEstimate(wholesaleMid / 1.55, "down"),
    wholesaleHigh: roundEstimate(wholesaleMid * 1.55, "up"),
    retailLow: roundEstimate(retailLow, "down"),
    retailHigh: roundEstimate(retailHigh, "up"),
    suggestedListPrice: roundEstimate(suggestedListPrice, "up"),
    liquidityScore,
    liquidityBand,
    salesProbability: external?.salesProbability ?? null,
    evidenceCount,
    evidenceLabel,
    confidence,
    highUncertainty,
    score: score.total,
    anchoredOnSale,
    anchoredOnMarketData,
    drivers,
    model: VALUATION_MODEL_VERSION,
  };
}

function assessConfidence(args: {
  mid: number;
  features: DomainFeatures;
  tldScore: number;
  isAvailable: boolean;
  evidenceCount: number;
  hasExternalAppraisal: boolean;
}): { confidence: Confidence; highUncertainty: boolean } {
  const { mid, features, tldScore, isAvailable, evidenceCount, hasExternalAppraisal } = args;

  // Above this point the price is set by who wants the name, not by its shape.
  // The estimate is still shown; it is just flagged and widened.
  const highUncertainty =
    mid >= HIGH_UNCERTAINTY_USD || (features.length <= 3 && tldScore >= 70 && !isAvailable);

  if (highUncertainty) return { confidence: "low", highUncertainty: true };

  if (isAvailable) {
    return { confidence: features.length <= 12 ? "medium" : "low", highUncertainty: false };
  }

  // A shape-only model systematically under-values exact-match keyword phrases
  // in high-spend categories, so it should not claim high confidence on them.
  const exactMatchKeywordPhrase =
    features.wordCount >= 2 && commercialWeight(features.commercialCategories) >= 0.8;
  if (exactMatchKeywordPhrase) return { confidence: "medium", highUncertainty: false };

  if (hasExternalAppraisal && evidenceCount >= 3 && mid < HIGH_UNCERTAINTY_USD) {
    return { confidence: "high", highUncertainty: false };
  }

  const clean = !features.hasHyphen && !features.hasDigit;

  // Premium classes have enormous variance — a single-word .com can trade
  // anywhere from five to eight figures depending on who wants it. The model
  // never claims high confidence on those.
  const premiumClass =
    features.isDictionaryWord ||
    features.isPremiumKeyword ||
    features.isExactCategoryTerm ||
    features.isHighValuePhrase ||
    features.demandTier === "top" ||
    features.length <= 4;

  if (!premiumClass && tldScore >= 70 && clean && features.length >= 5 && mid < 50_000) {
    return { confidence: "high", highUncertainty: false };
  }
  if (tldScore >= 45 && features.length <= 20) {
    return { confidence: "medium", highUncertainty: false };
  }
  return { confidence: "low", highUncertainty: false };
}

/**
 * Rounds to two significant digits so the UI can never imply precision the
 * model does not have. `$11,483.72` becomes `$11K`.
 */
export function roundEstimate(value: number, direction: "up" | "down" | "nearest"): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const magnitude = Math.pow(10, Math.floor(Math.log10(value)) - 1);
  const scaled = value / magnitude;
  const rounded =
    direction === "up" ? Math.ceil(scaled) : direction === "down" ? Math.floor(scaled) : Math.round(scaled);
  return Math.max(magnitude, rounded * magnitude);
}

/** Local, dependency-free compact formatting for driver copy. */
function formatCompactUsd(value: number): string {
  if (value >= 1_000_000) return `$${Math.round((value / 1_000_000) * 10) / 10}M`;
  if (value >= 1_000) return `$${Math.round(value / 1_000)}K`;
  return `$${Math.round(value)}`;
}

function logBlend(base: number, anchor: number, anchorWeight: number): number {
  const weight = Math.max(0, Math.min(1, anchorWeight));
  return Math.exp((1 - weight) * Math.log(Math.max(base, 1)) + weight * Math.log(Math.max(anchor, 1)));
}

function geometricMedian(sortedPrices: number[]): number {
  const logs = sortedPrices.map((price) => Math.log(price)).sort((a, b) => a - b);
  const middle = Math.floor(logs.length / 2);
  const medianLog = logs.length % 2 === 0 ? (logs[middle - 1] + logs[middle]) / 2 : logs[middle];
  return Math.exp(medianLog);
}

function assessLiquidity(
  features: DomainFeatures,
  domainScore: number,
  tldScore: number,
  isAvailable: boolean,
): number {
  let value = domainScore * 0.42 + tldScore * 0.28 + features.pronounceability * 18;
  if (features.isDictionaryWord) value += 10;
  if (features.length <= 4) value += 7;
  if (features.isExactCategoryTerm || features.isHighValuePhrase) value += 6;
  if (features.hasHyphen) value -= 14;
  if (features.hasDigit && !features.isNumericOnly) value -= 10;
  if (isAvailable) value -= 12;
  return Math.max(5, Math.min(95, Math.round(value)));
}
