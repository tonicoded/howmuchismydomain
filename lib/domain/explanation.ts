import type { DomainFeatures, DomainScore, ParsedDomain, RegistrationLookup } from "@/types/domain";
import { commercialCategoryLabels } from "./features";
import { getTldProfile } from "./tld";
import { yearsSince } from "@/lib/format";

/**
 * Deterministic, rule-generated prose. No model, no API, no randomness — the
 * same domain always produces the same paragraph. Every claim here must be
 * derivable from the features it was handed.
 */

export interface DomainExplanation {
  /** Two to four sentences describing the name. */
  summary: string;
  /** Short, scannable signals shown as chips. */
  signals: Array<{ label: string; tone: "positive" | "neutral" | "negative" }>;
}

export function explainDomain(args: {
  parsed: ParsedDomain;
  features: DomainFeatures;
  score: DomainScore;
  registration: RegistrationLookup;
}): DomainExplanation {
  const { parsed, features, score, registration } = args;
  const tld = getTldProfile(parsed.tld);
  const sentences: string[] = [];

  // 1. What the name is, structurally.
  const shape = features.isDictionaryWord
    ? `a single-word ${tld.label}`
    : features.wordCount === 2
      ? `a two-word ${tld.label}`
      : features.wordCount >= 3
        ? `a ${features.wordCount}-word ${tld.label}`
        : features.isAcronym
          ? `a short letter ${tld.label}`
          : `a coined ${tld.label}`;

  const lengthWord =
    features.length <= 4 ? "very short" : features.length <= 7 ? "short" : features.length <= 11 ? "medium-length" : "long";

  sentences.push(`${parsed.domain} is ${shape} domain of ${features.length} characters — ${lengthWord} by domain standards.`);

  // 2. What the words mean commercially.
  const categories = commercialCategoryLabels(features.commercialCategories);
  if (features.isDictionaryWord && categories.length > 0) {
    sentences.push(
      `The term "${features.words[0]}" is an everyday word with direct relevance to ${joinList(categories.map((c) => c.toLowerCase()))}, which tends to increase both brandability and commercial usefulness.`,
    );
  } else if (features.isDictionaryWord) {
    sentences.push(
      `The term "${features.words[0]}" is an everyday word, so it is easy to spell, easy to say and immediately familiar — the characteristics that make one-word domains scarce.`,
    );
  } else if (features.wordCount >= 2 && categories.length > 0) {
    sentences.push(
      `It combines the recognisable terms ${features.words.map((w) => `"${w}"`).join(" and ")}, with vocabulary tied to ${joinList(categories.map((c) => c.toLowerCase()))}, a category where buyers have historically paid more.`,
    );
  } else if (features.wordCount >= 2) {
    sentences.push(
      `It combines the recognisable terms ${features.words.map((w) => `"${w}"`).join(" and ")}, which keeps its meaning clear even to someone seeing it for the first time.`,
    );
  } else if (features.pronounceability >= 0.7) {
    sentences.push(
      "It isn't a dictionary word, but the letter pattern follows familiar English rhythms, so it stays pronounceable and workable as an invented brand.",
    );
  } else {
    sentences.push(
      "It isn't built from recognisable words and its letter pattern is unusual, which makes it harder to spell from memory or repeat accurately.",
    );
  }

  // 3. Structural penalties, stated plainly.
  const penalties: string[] = [];
  if (features.hasHyphen) penalties.push("the hyphen is routinely dropped or mistyped");
  if (features.hasDigit && !features.isNumericOnly) penalties.push("mixing digits with letters creates ambiguity when the name is spoken");
  if (features.length >= 15) penalties.push("its length works against recall and word-of-mouth");
  if (penalties.length > 0) {
    sentences.push(`Working against it: ${joinList(penalties)}.`);
  }

  // 4. Extension and age.
  const ageYears =
    registration.state === "registered" ? yearsSince(registration.record.createdAt) : null;
  if (tld.score >= 95) {
    sentences.push(
      ageYears !== null && ageYears >= 10
        ? `It sits on ${tld.label}, ${tld.note}, and has been held for ${Math.floor(ageYears)} years — established names of this kind rarely come back to market.`
        : `It sits on ${tld.label}, ${tld.note}, which is still the extension buyers default to.`,
    );
  } else if (tld.score >= 70) {
    sentences.push(`The ${tld.label} extension is ${tld.note}, so it holds real demand, though the matching .com would usually be worth more.`);
  } else {
    sentences.push(`The ${tld.label} extension is ${tld.note}, which is the main constraint on how this name is likely to be valued.`);
  }

  // Signals
  const signals: DomainExplanation["signals"] = [];
  if (features.length <= 6) signals.push({ label: `${features.length} characters`, tone: "positive" });
  else signals.push({ label: `${features.length} characters`, tone: features.length <= 12 ? "neutral" : "negative" });
  if (features.isDictionaryWord) signals.push({ label: "Dictionary word", tone: "positive" });
  if (features.wordCount === 2) signals.push({ label: "Two-word compound", tone: "neutral" });
  if (features.wordCount === 0 && !features.isAcronym) signals.push({ label: "Coined term", tone: "neutral" });
  if (features.isAcronym) signals.push({ label: "Letter combination", tone: "neutral" });
  signals.push({ label: tld.label, tone: tld.score >= 70 ? "positive" : tld.score >= 50 ? "neutral" : "negative" });
  if (features.hasHyphen) signals.push({ label: "Hyphenated", tone: "negative" });
  if (features.hasDigit) signals.push({ label: "Contains digits", tone: "negative" });
  if (features.pronounceability >= 0.72) signals.push({ label: "Easy to pronounce", tone: "positive" });
  if (features.pronounceability < 0.45) signals.push({ label: "Hard to pronounce", tone: "negative" });
  for (const category of commercialCategoryLabels(features.commercialCategories).slice(0, 2)) {
    signals.push({ label: category, tone: "positive" });
  }
  if (ageYears !== null && ageYears >= 15) signals.push({ label: `${Math.floor(ageYears)} years old`, tone: "positive" });
  if (score.total >= 85) signals.push({ label: "Top-tier score", tone: "positive" });

  return { summary: sentences.join(" "), signals };
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
