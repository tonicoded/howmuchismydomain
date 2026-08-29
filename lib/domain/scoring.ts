import type { DomainFeatures, DomainScore, ParsedDomain, ScoreComponent } from "@/types/domain";
import { commercialCategoryLabels, commercialWeight } from "./features";
import { getTldProfile } from "./tld";

/**
 * Domain Score — an experimental, fully transparent heuristic.
 *
 * IMPORTANT: none of these numbers are externally verified metrics. They are
 * rule-based signals derived from the domain string itself, designed so every
 * component can explain itself in plain language. Replace this module wholesale
 * when a real model exists; the rest of the app only depends on `scoreDomain`.
 */
export const SCORE_MODEL_VERSION = "investor-score-v1.0";

const WEIGHTS: Record<ScoreComponent["id"], number> = {
  brandability: 0.18,
  length: 0.14,
  tld: 0.2,
  memorability: 0.13,
  commercial: 0.15,
  keyword: 0.12,
  search: 0.08,
};

export function scoreDomain(parsed: ParsedDomain, features: DomainFeatures): DomainScore {
  const components: ScoreComponent[] = [
    scoreBrandability(features),
    scoreLength(features),
    scoreTld(parsed),
    scoreMemorability(features),
    scoreCommercial(features),
    scoreKeyword(features),
    scoreSearch(parsed, features),
  ];

  const weighted = components.reduce((sum, c) => sum + c.score * c.weight, 0);
  const total = clamp(Math.round(weighted), 1, 100);

  return { total, components, model: SCORE_MODEL_VERSION };
}

/* ------------------------------------------------------------------ */

function scoreLength(f: DomainFeatures): ScoreComponent {
  const n = f.length;
  const table: Record<number, number> = {
    1: 100, 2: 100, 3: 99, 4: 97, 5: 94, 6: 91, 7: 86, 8: 81,
    9: 75, 10: 69, 11: 63, 12: 58, 13: 53, 14: 48, 15: 43,
  };
  let score = table[n] ?? Math.max(18, 43 - (n - 15) * 3);
  if (f.hasHyphen) score -= 14;
  score = clamp(score, 5, 100);

  const reason = (() => {
    if (n <= 3) return `${n}-character names are extremely scarce — there is a hard cap on how many can exist.`;
    if (n <= 5) return `At ${n} characters this is short enough to type, say and remember without effort.`;
    if (n <= 8) return `${n} characters is a comfortable length: compact enough to stay memorable.`;
    if (n <= 12) return `${n} characters is workable, though longer names are harder to recall and type accurately.`;
    return `At ${n} characters this is long for a domain, which tends to hurt recall and word-of-mouth sharing.`;
  })();

  const hyphenNote = f.hasHyphen ? " Hyphens are frequently dropped or mistyped, so they carry a penalty." : "";

  return { id: "length", label: "Length", score, weight: WEIGHTS.length, reason: reason + hyphenNote };
}

function scoreTld(parsed: ParsedDomain): ScoreComponent {
  const profile = getTldProfile(parsed.tld);
  const reason =
    profile.score >= 95
      ? `${profile.label} is ${profile.note}. It remains the strongest signal of legitimacy for a commercial name.`
      : profile.score >= 70
        ? `${profile.label} is ${profile.note}, and holds real secondary-market demand.`
        : profile.score >= 50
          ? `${profile.label} is ${profile.note}. It is usable, but most buyers still prefer .com.`
          : `${profile.label} is ${profile.note}, which limits both trust and resale interest.`;

  return { id: "tld", label: "TLD quality", score: profile.score, weight: WEIGHTS.tld, reason };
}

function scoreBrandability(f: DomainFeatures): ScoreComponent {
  let score = 40 + f.pronounceability * 45;

  if (f.isDictionaryWord) score += 14;
  else if (f.wordCount === 2) score += 6;
  else if (f.wordCount >= 3) score -= 10;

  if (f.length <= 8) score += 6;
  if (f.length >= 14) score -= 10;
  if (f.hasHyphen) score -= 18;
  if (f.hasDigit) score -= 14;
  if (f.isNumericOnly) score += 6; // numeric names are their own recognised category
  if (f.repeatedCharRuns >= 2) score -= 5;
  // One- and two-character names are iconic by construction.
  if (f.length <= 2) score = Math.max(score, 88);

  score = clamp(Math.round(score), 5, 100);

  const parts: string[] = [];
  if (f.isDictionaryWord) parts.push("It is a single real word, which makes it easy to say out loud and to own as a brand");
  else if (f.wordCount === 2) parts.push(`It reads as two clear words (${f.words.join(" + ")})`);
  else if (f.pronounceability >= 0.7) parts.push("The letter pattern is easy to pronounce even though it isn't a dictionary word");
  else parts.push("The letter pattern is unusual, which makes it harder to say and spell from memory");

  if (f.hasHyphen) parts.push("the hyphen weakens it as a spoken brand");
  if (f.hasDigit) parts.push("digits create ambiguity when the name is spoken aloud");

  return {
    id: "brandability",
    label: "Brandability",
    score,
    weight: WEIGHTS.brandability,
    reason: `${parts.join(", and ")}.`,
  };
}

function scoreMemorability(f: DomainFeatures): ScoreComponent {
  let score = 52;
  score += Math.max(-24, (10 - f.length) * 4);
  score += f.pronounceability * 22;
  if (f.isDictionaryWord) score += 12;
  if (f.wordCount >= 3) score -= 12;
  if (f.hasHyphen) score -= 16;
  if (f.hasDigit) score -= 10;
  if (f.repeatedCharRuns >= 2) score -= 6;
  if (f.length <= 2) score = Math.max(score, 95);
  score = clamp(Math.round(score), 5, 100);

  const reason =
    score >= 85
      ? "Short, familiar and unambiguous — the kind of name someone can repeat after hearing it once."
      : score >= 65
        ? "Reasonably easy to recall, though not instantly repeatable after a single mention."
        : "Recall is the weak point here: length or spelling ambiguity makes the name hard to pass on verbally.";

  return { id: "memorability", label: "Memorability", score, weight: WEIGHTS.memorability, reason };
}

function scoreCommercial(f: DomainFeatures): ScoreComponent {
  const weight = commercialWeight(f.commercialCategories);
  const labels = commercialCategoryLabels(f.commercialCategories);

  let score = 34 + weight * 52;
  if (f.isPremiumKeyword) score += 12;
  if (f.wordCount === 0 && !f.isPremiumKeyword) score -= 6; // invented word, no category signal
  if (f.hasHyphen) score -= 6;
  score = clamp(Math.round(score), 5, 100);

  const reason = labels.length
    ? `Contains vocabulary associated with ${joinList(labels.map((l) => l.toLowerCase()))}, where domain demand is consistently high.`
    : f.wordCount === 0
      ? "No obvious industry vocabulary. Invented names can still be strong brands, but they carry no built-in commercial pull."
      : "The words carry general meaning rather than vocabulary tied to a high-spend commercial category.";

  return { id: "commercial", label: "Commercial intent", score, weight: WEIGHTS.commercial, reason };
}

function scoreKeyword(f: DomainFeatures): ScoreComponent {
  let score: number;
  if (f.isDictionaryWord) score = 92;
  else if (f.isPremiumKeyword) score = 88;
  else if (f.wordCount === 2) score = 74;
  else if (f.wordCount >= 3) score = 58;
  else if (f.isAcronym) score = 62;
  else score = 42;

  if (f.hasDigit) score -= 8;
  if (f.hasHyphen) score -= 8;
  if (f.length <= 2) score = Math.max(score, 85);
  score = clamp(Math.round(score), 5, 100);

  const reason = f.isDictionaryWord
    ? `"${f.words[0] ?? ""}" is a standalone dictionary word, the most sought-after category of domain name.`
    : f.wordCount === 2
      ? `Reads as ${f.words.join(" + ")} — a compound of recognised words, which keeps meaning clear.`
      : f.wordCount >= 3
        ? `Combines ${f.wordCount} words, which dilutes keyword strength.`
        : f.isAcronym
          ? "Short letter combinations have their own market, driven by initials rather than meaning."
          : "Not built from recognised words, so it carries no inherent keyword value.";

  return { id: "keyword", label: "Keyword quality", score, weight: WEIGHTS.keyword, reason };
}

function scoreSearch(parsed: ParsedDomain, f: DomainFeatures): ScoreComponent {
  const tld = getTldProfile(parsed.tld);
  let score = 30 + tld.score * 0.3;
  if (f.isDictionaryWord) score += 26;
  else if (f.wordCount === 2) score += 18;
  else if (f.wordCount >= 3) score += 8;
  if (f.isPremiumKeyword) score += 12;
  if (f.commercialCategories.length > 0) score += 8;
  if (f.length > 16) score -= 8;
  score = clamp(Math.round(score), 5, 100);

  const reason = f.isDictionaryWord || f.isPremiumKeyword
    ? "The term has an immediately legible meaning, which expands the set of businesses that could plausibly use it. No search-volume claim is inferred."
    : f.wordCount >= 2
      ? "The component words make the likely use case legible without requiring the buyer to explain an invented spelling."
      : "As an invented term, buyer reach depends on brand fit and marketing rather than built-in semantic demand.";

  return { id: "search", label: "Buyer reach", score, weight: WEIGHTS.search, reason };
}

/* ------------------------------------------------------------------ */

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
