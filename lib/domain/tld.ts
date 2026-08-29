/**
 * TLD reference data used by scoring and valuation.
 *
 * `score` is a 0-100 quality signal. `base` is the starting point of the
 * experimental valuation model, expressed in USD before any other multiplier.
 * Both are hand-set heuristics, not market data.
 */

export interface TldProfile {
  tld: string;
  label: string;
  score: number;
  base: number;
  note: string;
}

const PROFILES: Record<string, Omit<TldProfile, "tld">> = {
  com: { label: ".com", score: 100, base: 2400, note: "the default commercial extension worldwide" },
  ai: { label: ".ai", score: 88, base: 1600, note: "in heavy demand from AI companies" },
  io: { label: ".io", score: 82, base: 700, note: "widely adopted by software and developer products" },
  co: { label: ".co", score: 78, base: 450, note: "a common .com alternative for startups" },
  net: { label: ".net", score: 72, base: 300, note: "an established legacy extension" },
  org: { label: ".org", score: 71, base: 280, note: "associated with organizations and non-profits" },
  app: { label: ".app", score: 68, base: 160, note: "a modern extension with enforced HTTPS" },
  dev: { label: ".dev", score: 66, base: 140, note: "aimed at developer products" },
  xyz: { label: ".xyz", score: 52, base: 60, note: "inexpensive and widely available" },
  me: { label: ".me", score: 58, base: 90, note: "used for personal brands" },
  us: { label: ".us", score: 58, base: 80, note: "the United States country extension" },
  ca: { label: ".ca", score: 68, base: 180, note: "the Canadian country extension" },
  uk: { label: ".uk", score: 68, base: 170, note: "a United Kingdom extension" },
  "co.uk": { label: ".co.uk", score: 74, base: 260, note: "the standard commercial extension in the UK" },
  de: { label: ".de", score: 74, base: 260, note: "the leading extension in Germany" },
  fr: { label: ".fr", score: 70, base: 190, note: "the French country extension" },
  nl: { label: ".nl", score: 72, base: 210, note: "the leading extension in the Netherlands" },
  es: { label: ".es", score: 66, base: 150, note: "the Spanish country extension" },
  it: { label: ".it", score: 66, base: 150, note: "the Italian country extension" },
  ch: { label: ".ch", score: 70, base: 200, note: "the Swiss country extension" },
  se: { label: ".se", score: 68, base: 170, note: "the Swedish country extension" },
  au: { label: ".au", score: 68, base: 180, note: "an Australian extension" },
  "com.au": { label: ".com.au", score: 72, base: 240, note: "the standard commercial extension in Australia" },
  jp: { label: ".jp", score: 72, base: 240, note: "the Japanese country extension" },
  "co.jp": { label: ".co.jp", score: 72, base: 240, note: "the Japanese corporate extension" },
  in: { label: ".in", score: 64, base: 120, note: "the Indian country extension" },
  br: { label: ".br", score: 66, base: 140, note: "a Brazilian extension" },
  "com.br": { label: ".com.br", score: 68, base: 160, note: "the standard commercial extension in Brazil" },
  eu: { label: ".eu", score: 62, base: 110, note: "the European Union extension" },
  gg: { label: ".gg", score: 62, base: 130, note: "popular with gaming brands" },
  sh: { label: ".sh", score: 58, base: 90, note: "used by shell and infrastructure tools" },
  tv: { label: ".tv", score: 64, base: 150, note: "associated with video and streaming" },
  fm: { label: ".fm", score: 58, base: 110, note: "associated with audio and podcasting" },
  cc: { label: ".cc", score: 52, base: 70, note: "a generic short alternative" },
  ly: { label: ".ly", score: 52, base: 70, note: "used for short, verb-like names" },
  to: { label: ".to", score: 54, base: 80, note: "used for short, phrase-like names" },
  so: { label: ".so", score: 54, base: 75, note: "a short alternative extension" },
  im: { label: ".im", score: 52, base: 65, note: "a short alternative extension" },
  id: { label: ".id", score: 56, base: 85, note: "the Indonesian country extension" },
  is: { label: ".is", score: 54, base: 75, note: "a short alternative extension" },
  tech: { label: ".tech", score: 52, base: 55, note: "a descriptive new extension" },
  studio: { label: ".studio", score: 50, base: 45, note: "a descriptive new extension" },
  agency: { label: ".agency", score: 48, base: 40, note: "a descriptive new extension" },
  shop: { label: ".shop", score: 54, base: 60, note: "a descriptive commerce extension" },
  store: { label: ".store", score: 52, base: 55, note: "a descriptive commerce extension" },
  cloud: { label: ".cloud", score: 52, base: 55, note: "a descriptive infrastructure extension" },
  design: { label: ".design", score: 52, base: 55, note: "a descriptive creative extension" },
  finance: { label: ".finance", score: 50, base: 50, note: "a descriptive finance extension" },
  health: { label: ".health", score: 52, base: 55, note: "a descriptive health extension" },
  live: { label: ".live", score: 48, base: 40, note: "a descriptive new extension" },
  online: { label: ".online", score: 44, base: 30, note: "an inexpensive general extension" },
  site: { label: ".site", score: 42, base: 25, note: "an inexpensive general extension" },
  info: { label: ".info", score: 46, base: 35, note: "a legacy informational extension" },
  biz: { label: ".biz", score: 44, base: 30, note: "a legacy commercial extension" },
  club: { label: ".club", score: 46, base: 35, note: "a community-oriented extension" },
  fun: { label: ".fun", score: 40, base: 22, note: "an inexpensive general extension" },
  top: { label: ".top", score: 36, base: 18, note: "a very low-cost extension" },
  link: { label: ".link", score: 46, base: 35, note: "a short utility extension" },
  space: { label: ".space", score: 42, base: 26, note: "an inexpensive general extension" },
  world: { label: ".world", score: 42, base: 26, note: "a descriptive general extension" },
  life: { label: ".life", score: 46, base: 34, note: "a descriptive general extension" },
  media: { label: ".media", score: 48, base: 38, note: "a descriptive media extension" },
  news: { label: ".news", score: 48, base: 38, note: "a descriptive media extension" },
  games: { label: ".games", score: 46, base: 34, note: "a descriptive gaming extension" },
  money: { label: ".money", score: 48, base: 42, note: "a descriptive finance extension" },
  capital: { label: ".capital", score: 48, base: 42, note: "a descriptive finance extension" },
  ventures: { label: ".ventures", score: 48, base: 40, note: "a descriptive finance extension" },
  systems: { label: ".systems", score: 46, base: 34, note: "a descriptive technical extension" },
  tools: { label: ".tools", score: 46, base: 34, note: "a descriptive technical extension" },
  team: { label: ".team", score: 46, base: 34, note: "a descriptive general extension" },
  works: { label: ".works", score: 44, base: 30, note: "a descriptive general extension" },
  page: { label: ".page", score: 50, base: 44, note: "a modern extension with enforced HTTPS" },
  new: { label: ".new", score: 50, base: 44, note: "a modern action-oriented extension" },
  run: { label: ".run", score: 46, base: 34, note: "a short action-oriented extension" },
  build: { label: ".build", score: 44, base: 30, note: "a descriptive technical extension" },
};

const DEFAULT_PROFILE: Omit<TldProfile, "tld"> = {
  label: "",
  score: 42,
  base: 35,
  note: "a less established extension with limited resale demand",
};

export function getTldProfile(tld: string): TldProfile {
  const known = PROFILES[tld];
  if (known) return { tld, ...known };
  return { tld, ...DEFAULT_PROFILE, label: `.${tld}` };
}

/** The handful of extensions that carry genuine secondary-market demand. */
export function isMajorTld(tld: string): boolean {
  return getTldProfile(tld).score >= 70;
}
