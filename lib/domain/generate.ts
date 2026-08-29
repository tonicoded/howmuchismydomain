import { COMMERCIAL_CATEGORIES, COMMON_WORDS, isKnownWord } from "./lexicon";

/**
 * Deterministic candidate generation.
 *
 * Given a seed word (or nothing) this produces plausible domain names to check.
 * It invents *names*, never data: every candidate is then screened for real
 * availability before it is shown.
 */

export type GenerationStyle = "compound" | "brandable" | "prefixed" | "exact" | "short";

export interface GenerateOptions {
  seed: string;
  tlds: string[];
  maxLength: number;
  styles: GenerationStyle[];
  limit: number;
}

/** A generated name plus the rule that produced it, so the UI can show why. */
export interface Candidate {
  domain: string;
  label: string;
  strategy: string;
  priority: number;
}

const PREFIXES = ["get", "try", "use", "go", "join", "my", "hey", "the", "with", "on", "up"];

const SUFFIXES = [
  "hq", "labs", "base", "hub", "kit", "flow", "loop", "wise", "forge", "craft",
  "stack", "port", "wave", "peak", "grid", "works", "desk", "spot", "yard",
  "pilot", "scale", "path", "core", "field", "bloom", "atlas", "north", "harbor",
];

/** Neutral connector words that read as product vocabulary in any category. */
const MASHUP_WORDS = [
  "sync", "flow", "stack", "link", "dash", "grid", "node", "edge", "core",
  "loop", "bolt", "wave", "spark", "beam", "byte", "pixel", "vault", "pulse",
];

/**
 * Endings that keep a coined name pronounceable. Deliberately short: endings
 * like "ae" or "um" produce noise ("voicae"), not brands.
 */
const BRANDABLE_ENDINGS = ["ly", "ify", "ora", "era", "ia"];

const STARTER_SEEDS = [
  "signal", "vector", "orbit", "harbor", "beacon", "cobalt", "quartz", "cedar",
  "atlas", "meridian", "compass", "lantern", "current", "summit", "anchor",
  "prism", "ember", "arbor", "delta", "haven",
];

const CONCEPT_PARTNERS: Record<string, string[]> = {
  domain: ["name", "brand", "web", "site", "url", "root", "label", "asset", "folio", "vault", "market", "mint"],
  name: ["brand", "identity", "label", "title", "mark", "alias", "studio", "foundry"],
  agent: ["pilot", "proxy", "task", "crew", "ally", "relay", "clerk", "guide", "operator"],
  voice: ["audio", "speak", "echo", "tone", "sonic", "vocal", "sound"],
  ai: ["agent", "model", "logic", "mind", "neural", "prompt", "reason"],
  ledger: ["books", "audit", "vault", "balance", "entry", "record"],
  signal: ["pulse", "beacon", "wave", "radar", "relay", "vector"],
  shop: ["store", "cart", "market", "retail", "checkout", "supply"],
};

export function generateCandidates(options: GenerateOptions): Candidate[] {
  const seed = normalizeSeed(options.seed);
  const roots = seed ? [seed] : STARTER_SEEDS.slice(0, 8);
  const labels = new Map<string, { priority: number; strategy: string }>();
  const add = (label: string, priority: number, strategy: string) => {
    const current = labels.get(label);
    if (current === undefined || priority < current.priority) labels.set(label, { priority, strategy });
  };

  for (const root of roots) {
    if (options.styles.includes("exact")) {
      add(root, 0, "exact term");
      add(root.endsWith("s") ? root.slice(0, -1) : `${root}s`, 2, "plural");
    }

    if (options.styles.includes("prefixed")) {
      for (const prefix of PREFIXES) add(prefix + root, 4, `prefix ${prefix}-`);
    }

    if (options.styles.includes("compound")) {
      for (const suffix of SUFFIXES) add(root + suffix, 3, `suffix -${suffix}`);
      for (const partner of categoryPartners(root)) {
        add(partner, 1, "category term");
        add(root + partner, 2, `compound +${partner}`);
        add(partner + root, 2, `compound ${partner}+`);
      }
      for (const word of MASHUP_WORDS) {
        add(root + word, 4, `mashup +${word}`);
        add(word + root, 5, `mashup ${word}+`);
      }
    }

    if (options.styles.includes("brandable")) {
      for (const ending of BRANDABLE_ENDINGS) {
        add(root + ending, 3, `coined -${ending}`);
        const trimmed = trimVowelEnding(root);
        if (trimmed !== root) add(trimmed + ending, 3, `coined -${ending}`);
      }
      const noVowels = root.replace(/[aeiou]/g, "");
      if (noVowels.length >= 3 && noVowels !== root) add(noVowels, 4, "vowels dropped");
      add(root + root.slice(-1), 5, "doubled ending");
    }

    if (options.styles.includes("short")) {
      for (const label of generateShortForms(root)) {
        add(label, options.maxLength <= 4 ? 1 : 5, "short form");
      }
    }
  }

  const candidates: Array<Candidate & { labelLength: number; tldIndex: number }> = [];
  for (const [label, meta] of labels) {
    if (!isUsableLabel(label, options.maxLength)) continue;
    for (const [tldIndex, tld] of options.tlds.entries()) {
      candidates.push({
        domain: `${label}.${tld}`,
        label,
        strategy: meta.strategy,
        priority: meta.priority,
        labelLength: label.length,
        tldIndex,
      });
    }
  }

  // Exact and semantic candidates lead. Shortness only breaks ties inside the
  // same idea class, so noisy abbreviations cannot crowd out useful compounds.
  candidates.sort((a, b) =>
    a.priority - b.priority ||
    a.labelLength - b.labelLength ||
    a.tldIndex - b.tldIndex ||
    a.domain.localeCompare(b.domain),
  );
  return candidates.slice(0, options.limit).map(({ domain, label, strategy, priority }) => ({
    domain,
    label,
    strategy,
    priority,
  }));
}

/**
 * Sweep one name across a set of extensions. No invention at all — the exact
 * label you asked for, everywhere it could live.
 */
export function generateTldSweep(seed: string, tlds: string[]): Candidate[] {
  const label = normalizeSeed(seed);
  if (!label) return [];
  return tlds.map((tld, index) => ({
    domain: `${label}.${tld}`,
    label,
    strategy: `.${tld}`,
    priority: index,
  }));
}

/**
 * Close variations of a name that is already taken — the classic move when the
 * one you wanted is gone. Adapted from the strategies in t-rhex/domain-sniper.
 */
export function generateVariations(sld: string, tlds: string[], maxLength: number): Candidate[] {
  const name = normalizeSeed(sld);
  if (!name) return [];
  const labels = new Map<string, { priority: number; strategy: string }>();
  const add = (label: string, priority: number, strategy: string) => {
    if (label === name && strategy !== "the name itself") return;
    const current = labels.get(label);
    if (current === undefined || priority < current.priority) labels.set(label, { priority, strategy });
  };

  add(name, 0, "the name itself");
  add(name.endsWith("s") ? name.slice(0, -1) : `${name}s`, 1, "plural");
  if (name.endsWith("y")) add(`${name.slice(0, -1)}ies`, 2, "plural");

  for (const prefix of PREFIXES) if (!name.startsWith(prefix)) add(prefix + name, 3, `prefix ${prefix}-`);
  for (const suffix of ["app", "hq", "hub", "labs", "kit", "now", "io", "ly", "ify"]) {
    if (!name.endsWith(suffix)) add(name + suffix, 3, `suffix -${suffix}`);
  }

  const noVowels = name.replace(/[aeiou]/g, "");
  if (noVowels.length >= 3 && noVowels !== name) add(noVowels, 4, "vowels dropped");

  // Adjacent-letter swaps and single-character drops: the misspellings people
  // actually type. Useful defensively as much as offensively.
  for (let index = 0; index < name.length - 1; index += 1) {
    add(name.slice(0, index) + name[index + 1] + name[index] + name.slice(index + 2), 6, "letter swap");
  }
  if (name.length > 3) {
    for (let index = 0; index < name.length; index += 1) {
      add(name.slice(0, index) + name.slice(index + 1), 6, "letter dropped");
    }
  }

  const candidates: Array<Candidate & { labelLength: number; tldIndex: number }> = [];
  for (const [label, meta] of labels) {
    if (!isUsableLabel(label, Math.max(maxLength, name.length + 4))) continue;
    for (const [tldIndex, tld] of tlds.entries()) {
      candidates.push({
        domain: `${label}.${tld}`,
        label,
        strategy: meta.strategy,
        priority: meta.priority,
        labelLength: label.length,
        tldIndex,
      });
    }
  }

  candidates.sort((a, b) => a.priority - b.priority || a.tldIndex - b.tldIndex || a.labelLength - b.labelLength);
  return candidates.map(({ domain, label, strategy, priority }) => ({ domain, label, strategy, priority }));
}

/**
 * Seed-aware 3-6 character forms. These are not random strings: they preserve
 * the seed's strongest sounds, consonants or endpoints, then add a small set of
 * pronounceable CVC/CVVC constructions. Availability is checked downstream.
 */
function generateShortForms(root: string): string[] {
  const results = new Set<string>();
  const clean = root.replace(/[^a-z]/g, "");
  if (!clean) return [];

  const vowels = [...clean].filter((char) => "aeiouy".includes(char));
  const consonants = [...clean].filter((char) => !"aeiouy".includes(char));
  const first = clean[0];
  const last = clean.at(-1) ?? first;

  for (const length of [3, 4, 5, 6]) {
    if (clean.length >= length) {
      results.add(clean.slice(0, length));
      results.add(clean.slice(-length));
    }
  }

  results.add(consonants.slice(0, 4).join(""));
  results.add(`${clean.slice(0, 2)}${last}`);
  results.add(`${first}${clean.slice(-2)}`);
  results.add(`${first}${vowels[0] ?? "a"}${last}`);
  results.add(`${first}${vowels[0] ?? "a"}${consonants[1] ?? "n"}${last}`);

  const consonantPool = [...new Set([...consonants, "n", "r", "l", "v", "m", "k"])].slice(0, 7);
  const vowelPool = [...new Set([...vowels, "a", "e", "o", "i"])].slice(0, 4);
  for (const c1 of consonantPool.slice(0, 4)) {
    for (const vowel of vowelPool.slice(0, 3)) {
      results.add(`${c1}${vowel}${last}`);
      results.add(`${first}${vowel}${c1}`);
      results.add(`${c1}${vowel}${consonants[1] ?? "n"}${last}`);
    }
  }

  // Common phonetic compression rules produce cleaner short brands than
  // arbitrary truncation ("quick" -> "qik", "phone" -> "fone").
  const compressed = clean
    .replace(/^ph/, "f")
    .replace(/qu/g, "q")
    .replace(/ck/g, "k")
    .replace(/ght/g, "t")
    .replace(/[aeiou](?=[^aeiou]*$)/, "");
  for (const length of [3, 4, 5, 6]) results.add(compressed.slice(0, length));

  return [...results].filter((label) => label.length >= 3 && label.length <= 6);
}

function normalizeSeed(seed: string): string {
  return seed.toLowerCase().replace(/[^a-z]/g, "").slice(0, 14);
}

/** Words from the same commercial category as the seed, for compound names. */
function categoryPartners(root: string): string[] {
  const concept = CONCEPT_PARTNERS[root];
  if (concept) return concept;
  const category = COMMERCIAL_CATEGORIES.find((entry) => entry.terms.includes(root));
  const pool = category ? category.terms : ["flow", "base", "core", "labs", "hub"];
  return pool.filter((term) => term !== root && term.length >= 3 && term.length <= 7).slice(0, 10);
}

/** 0-100 deterministic relevance to keep fallback discovery concept-aware. */
export function conceptRelevance(seed: string, label: string): number {
  const root = normalizeSeed(seed);
  const candidate = normalizeSeed(label);
  if (!root || !candidate) return 40;
  if (candidate === root) return 100;
  if (categoryPartners(root).includes(candidate)) return 92;
  if (candidate.includes(root)) return 88;
  if (root.includes(candidate) && candidate.length >= 4) return 74;

  const rootPairs = bigrams(root);
  const candidatePairs = bigrams(candidate);
  const shared = [...rootPairs].filter((pair) => candidatePairs.has(pair)).length;
  const similarity = rootPairs.size + candidatePairs.size > 0
    ? (2 * shared) / (rootPairs.size + candidatePairs.size)
    : 0;
  return Math.round(24 + similarity * 58);
}

function bigrams(value: string): Set<string> {
  const pairs = new Set<string>();
  for (let index = 0; index < value.length - 1; index += 1) pairs.add(value.slice(index, index + 2));
  return pairs;
}

function trimVowelEnding(word: string): string {
  return word.length > 4 && /[aeiou]$/.test(word) ? word.slice(0, -1) : word;
}

function isUsableLabel(label: string, maxLength: number): boolean {
  if (label.length < 3 || label.length > maxLength) return false;
  if (!/^[a-z]+$/.test(label)) return false;
  if (/(.)\1\1/.test(label)) return false; // three identical letters in a row
  if (/[aeiou]{3,}/.test(label)) return false; // unreadable vowel pile-ups
  if (/[bcdfghjklmnpqrstvwxz]{4,}/.test(label)) return false; // unpronounceable
  return true;
}

/** Seed suggestions offered in the UI when someone arrives with no idea. */
export const SEED_SUGGESTIONS = ["voice", "agent", "ledger", "atlas", "signal", "harbor"];

export function isDictionarySeed(seed: string): boolean {
  const clean = normalizeSeed(seed);
  return clean.length > 0 && (COMMON_WORDS.has(clean) || isKnownWord(clean));
}
