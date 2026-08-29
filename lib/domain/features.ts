import type { DomainFeatures, ParsedDomain } from "@/types/domain";
import {
  COMMERCIAL_CATEGORIES,
  HIGH_VALUE_PHRASES,
  PREMIUM_GENERIC_TERMS,
  bigramFamiliarity,
  exactCategoryTerm,
  isKnownWord,
  segmentWords,
  wordDemandTier,
} from "./lexicon";
import { getTldProfile } from "./tld";

const VOWELS = new Set(["a", "e", "i", "o", "u", "y"]);

/**
 * Pure, deterministic feature extraction from the domain string alone.
 * No network, no randomness — the same input always produces the same output.
 */
export function extractFeatures(parsed: ParsedDomain): DomainFeatures {
  const sld = parsed.sld;
  const tldProfile = getTldProfile(parsed.tld);

  const hasHyphen = sld.includes("-");
  const digitCount = (sld.match(/\d/g) ?? []).length;
  const hasDigit = digitCount > 0;
  const isNumericOnly = /^\d+$/.test(sld);

  const hyphenParts = sld.split("-").filter(Boolean);
  const segmented = hyphenParts.flatMap((part) => segmentWords(part) ?? []);
  const explained = segmented.join("").length;
  const alphaLength = sld.replace(/[^a-z0-9]/g, "").length;
  const wellExplained = alphaLength > 0 && explained / alphaLength >= 0.85;

  const words = wellExplained && segmented.length > 0 ? segmented : [];
  const isDictionaryWord = words.length === 1 && words[0] === sld && isKnownWord(sld);

  const letters = sld.replace(/[^a-z]/g, "");
  const vowelCount = [...letters].filter((c) => VOWELS.has(c)).length;
  const vowelRatio = letters.length === 0 ? 0 : vowelCount / letters.length;
  const maxConsonantRun = longestRun(letters, (c) => !VOWELS.has(c));
  const repeatedCharRuns = countRepeatRuns(sld);

  const familiarity = bigramFamiliarity(sld);
  const pronounceability = clamp01(
    0.45 * familiarity +
      0.35 * (vowelRatio >= 0.25 && vowelRatio <= 0.6 ? 1 : Math.max(0, 1 - Math.abs(vowelRatio - 0.42) * 2.4)) +
      0.2 * (maxConsonantRun <= 2 ? 1 : maxConsonantRun === 3 ? 0.55 : 0.15),
  );

  const haystack = new Set<string>([sld, ...words, ...hyphenParts]);
  const commercialCategories = COMMERCIAL_CATEGORIES.filter((category) =>
    category.terms.some((term) => haystack.has(term)),
  ).map((category) => category.id);

  const isPremiumKeyword =
    PREMIUM_GENERIC_TERMS.has(sld) || (words.length === 1 && PREMIUM_GENERIC_TERMS.has(words[0]));

  const isAcronym = letters.length === sld.length && sld.length <= 4 && !isDictionaryWord && vowelRatio < 0.5;

  // Demand belongs to the name as a whole. A compound does NOT inherit the
  // pull of its parts — "voiceharbor" is not "voice" — so only a name that is
  // itself a single word carries a demand tier.
  const demandTier = isDictionaryWord ? wordDemandTier(sld) : "none";

  const category = exactCategoryTerm(sld);
  const isHighValuePhrase = HIGH_VALUE_PHRASES.has(sld.replace(/-/g, ""));

  return {
    length: sld.length,
    words,
    wordCount: words.length,
    isDictionaryWord,
    hasHyphen,
    hasDigit,
    digitCount,
    vowelRatio: vowelRatio >= 0.25 && vowelRatio <= 0.6,
    pronounceability,
    tldTier: tldProfile.score,
    tldLabel: tldProfile.label,
    commercialCategories,
    isPremiumKeyword,
    isAcronym,
    isNumericOnly,
    repeatedCharRuns,
    demandTier,
    isExactCategoryTerm: category.matched,
    categoryWeight: category.weight,
    isHighValuePhrase,
  };
}

export function commercialCategoryLabels(ids: string[]): string[] {
  return COMMERCIAL_CATEGORIES.filter((c) => ids.includes(c.id)).map((c) => c.label);
}

export function commercialWeight(ids: string[]): number {
  const weights = COMMERCIAL_CATEGORIES.filter((c) => ids.includes(c.id)).map((c) => c.weight);
  return weights.length === 0 ? 0 : Math.max(...weights);
}

function longestRun(text: string, predicate: (char: string) => boolean): number {
  let best = 0;
  let current = 0;
  for (const char of text) {
    if (predicate(char)) {
      current++;
      best = Math.max(best, current);
    } else {
      current = 0;
    }
  }
  return best;
}

function countRepeatRuns(text: string): number {
  let runs = 0;
  for (let i = 1; i < text.length; i++) {
    if (text[i] === text[i - 1]) runs++;
  }
  return runs;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}
