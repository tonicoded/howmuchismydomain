/**
 * A compact lexicon used by the scoring and valuation heuristics.
 *
 * This is intentionally small and hand-curated rather than a full dictionary:
 * it covers the vocabulary that actually shows up in domain names. Everything
 * here is a heuristic input, not a source of truth about a domain.
 */

const WORDS = `
a about above accent access account ace acorn act action active ad adapt add admin adopt ads
advance advice aero after agency agent ai aim air alarm album alert alfa algo alias align alive
all alloy ally alpha alt amber amp anchor angel angle animal answer ant apex api app apple apply
arc arch archive arena argo arm army array arrow art artist ask asset atlas atom attic audio
audit auto avenue away axis baby back bacon badge bag baker balance ball band bank bar barn base
basket batch bath battery bay beach beam bean bear beat beauty bee beer bell belt bench bend
berry best beta better bid big bike bill bin bird bit bite black blade blank blast blaze blend
bless blink block blog bloom blue blur board boat body bold bolt bond bone bonus book boom boost
boot border boss bot bottle bounce bound bow box boy brain branch brand brass brave bread break
brew brick bridge brief bright bring broker bronze brook brother brown brush bubble bucket buddy
budget buffer bug build bulk bull bundle burn bus bush business busy butter button buy buzz cab
cabin cable cache cake calm camera camp can candle candy cane canvas cap capital captain car
carbon card care cargo carpet carry cart case cash cast castle cat catch cause cave cedar cell
cement center central chain chair chalk champ change channel chaos charge charm chart chase chat
check cheer chef cherry chess chief child chip choice chrome chunk cider circle circuit city
civic claim clan clarity class classic clay clean clear clerk click client cliff climb clinic
clip clock close cloud club clue coach coal coast coat cobalt code coffee coin cold collect
college color column combo comet comfort command comment commerce common compact company compare
compass compute concept concrete connect console contact content contract control cook cool
copper copy coral core corner corp cost cotton count country couple coupon course court cove
cover craft crane crash crate crawl crazy cream create credit creek crew crisp critic crop cross
crowd crown cruise crystal cube cue culture cup cure curl currency cursor curve custom cut cycle
daily dairy dance dark dart dash data date dawn day deal dean dear debt decade deck deep deer
default defend degree delay delta deluxe demand demo den dense depot depth desert design desk
detail detect dev device diamond diary diesel diet dig digital dime diner dinner direct dirt
disco discount dish disk display distant dive divide dock doctor dog dollar domain done door
dose dot double dove down draft drag dragon drain drama draw dream dress drift drill drink drive
drop drum dry dual duck dune duo dust duty eagle early earn earth ease east easy eat echo eco
edge edit editor education effect egg eight elbow elder elect electric element elite else email
ember empire employ empty enable end energy engine engineer enter entry envy epic equal equity
era escape essay essence estate ether euro even event ever every exact exam example exchange
exit expert explore export express extra eye fabric face fact factor factory fade fair faith
fall family fan farm fashion fast fat fate father fault favor fear feast feature fed fee feed
feel fence fern festival few fiber field fifth fig fight figure file fill film filter final
finance find fine finger finish fire firm first fish fit five fix flag flame flare flash flat
flavor fleet flex flight flip float flood floor flow flower fluid flux fly foam focus fog fold
folk follow font food foot force forest forge fork form formal fortune forum forward found four
fox frame free freight fresh friend front frost fruit fuel full fun fund future gain galaxy
gallery game gap garage garden gas gate gather gauge gear gem general genesis gentle genuine
ghost giant gift ginger girl give glad glass glide global globe glory glow glue goal goat gold
golf good goods grace grade grain grand grant grape graph grass gravity gray great green greet
grid grill grip grocery groove ground group grove grow guard guess guest guide guild guitar gulf
gym habit hack hail hair half hall hammer hand handle hang happy harbor hard hardware harmony
harvest hash hat hatch have hawk hay hazard head health heart heat heavy hedge height helix
hello help hemp herb here hero hex hidden high hike hill hint hire history hive hobby hold hole
holiday hollow holy home honest honey hood hook hope horizon horn horse hospital host hot hotel
hour house hub hue huge human humble hunt hurry husk hydro ice icon idea ideal image impact
import improve inbox inch income index indie industry infinite info ink inn inner input insight
inspect install instant insure intel intent invest invite iron island issue item ivory ivy jack
jade jam jar jazz jet jewel job join joint joker journal journey joy judge juice jump junction
jungle junior just kayak keen keep kernel key kick kid kind king kiss kit kitchen kite knight
knot know lab label labor lace ladder lake lamp land lane language large laser last late launch
laundry law lawn layer lazy lead leaf league lean leap learn lease leather leave ledge ledger
left legacy legal legend lemon lend length lens less lesson letter level lever liberty library
license life lift light like lily lime limit line link lion liquid list listen lite little live
load loan lobby local lock lodge log logic logo long look loop lord lost lot loud love low
loyal luck lumber luna lunch lush luxury machine macro made magic magnet mail main major make
mall mammoth man manage mango manor manual map maple marble march marine mark market marsh
mask mason mass master match mate material math matrix matter max maze meadow meal mean meat
media medic medium meet mega melody member memo memory men mend mentor menu mercury merge merit
mesh message metal meter method metric micro mid might mile milk mill million mind mine mini
mint minute mirror mission mist mix mobile mode model modern module moment money monitor monk
month moon moral more morning mosaic moss most motion motor mount mouse move movie much mud
mule multi muse music must mutual my nail name nano nation native nature navy near neat need
needle neon nerve nest net network neural neutral never new news next nice niche night nimble
nine noble node noise nomad none noon north nose not note nova novel now nozzle nuclear number
nurse nut oak oasis object ocean odd off offer office oil old olive omega on once one onion
online only onyx opal open opera optic option orange orbit orchard order ore organic origin
orion other otter out outer outlet oval oven over owl own oxide oxygen pace pack pad page paint
pair palace pale palm panel panda pantry paper parade parcel parent park parlor part partner
party pass past patch path patio pattern pause pave pay peace peach peak pear pearl pebble
pen pencil pension people pepper perch perfect period permit person pet phase phone photo phrase
piano pick picnic picture pie piece pier pig pigment pilot pin pine pink pint pioneer pipe pit
pitch pivot pixel pizza place plain plan plane planet plant plasma plate play plaza pledge plot
plow plug plum plus pocket pod point polar pole police policy polish poll pond pool pop poppy
porch port portal pose position post pot potato pouch pound powder power practice prairie praise
prime print prism private prize pro probe process produce product profile profit program project
promo proof proper property protect proud prove pulse pump punch pure purple purse push puzzle
pyramid quality quantum quark quarry quarter quartz queen query quest queue quick quiet quill
quilt quote rabbit race rack radar radio raft rail rain raise rally ramp ranch random range rank
rapid rare rate ratio raven raw ray reach react read ready real realm reason rebel recipe record
red reef refine reflect refresh region relay relic relief remote render rent repair repeat
report request rescue research reserve reset resolve resort rest result retail return reveal
review reward rhythm ribbon rice rich ride ridge rifle right rim ring rise risk ritual river
road roast robin robot rock rocket rod rogue role roll roof room root rope rose roster rotate
round route rover row royal rubber ruby rug rule run rune rural rush rust sad safe safety sage
sail saint salad salary sale salmon salon salt sample sand sapphire sat sauce save saver savvy
saw say scale scan scene scent school science scope score scout scrap screen script scroll sea
seal search season seat second secret sector secure seed seek select self sell send senior sense
sensor sentry serve service session set settle seven shade shadow shake shape share shark sharp
shed sheep sheet shelf shell shield shift shine ship shirt shock shoe shoot shop shore short
shot show shower shrimp shuttle side sight sigma sign signal silk silver simple sing single site
six size skate sketch ski skill skin sky slate sleep slice slide slim slope slot slow small
smart smile smith smoke smooth snap snow soap social socket soda sofa soft soil solar sold
soldier solid solo solve some song sonic soul sound soup source south space spare spark speak
spec speed spell sphere spice spider spike spin spirit split spoke sponge spoon sport spot
spray spread spring sprout spruce spur square squad stable stack stadium staff stage stair
stake stamp stand star start state station status stay steady steam steel stem step stereo
stick still stock stone stop storage store storm story stove straight strand strap stream
street strength stretch strike string strip stripe strong studio study stuff style sugar suite
sum summer summit sun super supply support sure surf surge survey sushi swap sweep sweet swift
swim swing switch sword symbol sync system table tackle tactic tag tail tailor take tale talent
talk tall tank tap tape target task taste tax tea teach team tech teeth tell temple ten tender
tent term terra test text texture thank theme theory thermal thing think third thread three
thrive throne thunder ticket tide tie tiger tight tile timber time tin tiny tip tire title toast
today toe token toll tomato tone tool tooth top torch total touch tour tower town toy trace
track trade traffic trail train trait tram transfer transit trap travel tray tread treat tree
trend trial tribe trick trigger trim trio trip triple trophy tropic trouble truck true trunk
trust truth tube tulip tune tunnel turbo turf turn turtle twelve twin twist two type ultra
umbrella uncle under uni union unique unit unity universe unlock up upper upside urban urge use
useful user usual utility vacation valley value valve van vapor variety vault vector veil
velvet vendor venture venue verb verde verify verse version vertex very vessel vest vet via
vibe victory video view villa village vine vintage vinyl violet viper viral virtue virtual
vision visit visual vital vivid vocal vogue voice void volt volume vote voucher voyage wage
wagon wait wake walk wall wallet walnut wander want war ward ware warm warp warranty wash
watch water wave wax way weald wealth wear weather weave web wedding week weight welcome well
west wet whale wheat wheel where while whip whisper white whole wide width wild will win wind
window wine wing winter wire wise wish wit witch wolf wonder wood wool word work world worth
wrap wren wrist write yacht yard year yellow yes yield yoga yolk young your youth zeal zebra
zen zero zinc zip zone zoom
the and for get all our its into over best top more most now new startup insurance
insure lawyer attorney mortgage analytics platform software wallet casino betting
medical dental doctor therapy pharmacy wellness fitness nutrition realty property
apartment vacation booking resort discount coupon wholesale academy tutor vehicle
esports podcast neural inference prompt vector database security devops runtime
sandbox crypto bitcoin token defi wallet degree campus rideshare settlement counsel
rehab surgery escrow condo internet sex toy toys rental rentals private jet
vacation cruise casino betting dating salon firm injury payday student debt
relief storage hosting delivery cleaning moving repair roofing plumbing
arbor meridian notion zenith aurora cascade cipher citadel crest fable fathom
flint gale glacier haven helm jasper juniper keystone lagoon lattice lyric
mantle nectar obelisk orchid pinnacle radiant ravine ripple sable sequoia
sierra solace sonnet spire stellar tally tempo thicket tidal topaz trellis
tundra vista willow zephyr canyon summit ridge basin bluff mesa fjord
lumen aster cobble quarry pebble willowy verve vigor candor ardent lucid
tangent axiom vertex quantum parity tandem cadence tempo motif nuance
`;

/** Common English words that appear in domain names. */
export const COMMON_WORDS: ReadonlySet<string> = new Set(
  WORDS.split(/\s+/).filter((w) => w.length > 0),
);

/**
 * Categories of commercial intent. Presence of these terms historically
 * correlates with higher domain demand, so they lift the commercial score.
 * `weight` is a 0-1 strength signal, not a price.
 */
export const COMMERCIAL_CATEGORIES: ReadonlyArray<{
  id: string;
  label: string;
  weight: number;
  terms: string[];
}> = [
  {
    id: "finance",
    label: "Finance",
    weight: 1,
    terms: [
      "insurance", "insure", "loan", "loans", "mortgage", "credit", "bank", "banking",
      "invest", "investing", "capital", "fund", "funds", "equity", "wealth", "money",
      "cash", "payment", "pay", "finance", "financial", "trading", "trade", "broker",
      "tax", "taxes", "refinance", "annuity", "savings", "fintech", "ledger", "payroll",
    ],
  },
  {
    id: "legal",
    label: "Legal",
    weight: 0.9,
    terms: ["law", "lawyer", "attorney", "legal", "claim", "claims", "injury", "settlement", "counsel"],
  },
  {
    id: "health",
    label: "Health",
    weight: 0.85,
    terms: [
      "health", "medical", "clinic", "dental", "dentist", "doctor", "therapy", "care",
      "rehab", "pharmacy", "wellness", "fitness", "nutrition", "surgery", "vision", "med",
    ],
  },
  {
    id: "realestate",
    label: "Real estate",
    weight: 0.85,
    terms: ["realestate", "realty", "property", "properties", "homes", "apartment", "rent", "rentals", "lease", "condo", "mortgage", "escrow"],
  },
  {
    id: "ai",
    label: "AI & data",
    weight: 0.95,
    terms: [
      "ai", "ml", "agent", "agents", "model", "models", "neural", "intelligence", "llm",
      "data", "analytics", "compute", "gpu", "inference", "prompt", "vector", "embed",
    ],
  },
  {
    id: "software",
    label: "Software",
    weight: 0.8,
    terms: [
      "app", "apps", "software", "cloud", "code", "dev", "api", "saas", "platform",
      "stack", "deploy", "server", "host", "hosting", "database", "sdk", "cyber", "security",
      "devops", "runtime", "sandbox", "build", "ship", "git", "terminal",
    ],
  },
  {
    id: "crypto",
    label: "Crypto",
    weight: 0.8,
    terms: ["crypto", "bitcoin", "btc", "eth", "token", "wallet", "chain", "defi", "nft", "mining", "stake", "web3"],
  },
  {
    id: "travel",
    label: "Travel",
    weight: 0.85,
    terms: ["travel", "flight", "flights", "hotel", "hotels", "vacation", "cruise", "tour", "tours", "trip", "booking", "resort", "villa", "jet"],
  },
  {
    id: "commerce",
    label: "Commerce",
    weight: 0.8,
    terms: ["shop", "store", "buy", "sell", "market", "deal", "deals", "discount", "coupon", "sale", "outlet", "cart", "checkout", "retail", "commerce", "wholesale"],
  },
  {
    id: "education",
    label: "Education",
    weight: 0.7,
    terms: ["learn", "learning", "school", "course", "courses", "academy", "training", "tutor", "education", "degree", "class", "campus"],
  },
  {
    id: "auto",
    label: "Automotive",
    weight: 0.8,
    terms: ["car", "cars", "auto", "autos", "vehicle", "truck", "motor", "ev", "tire", "tires", "rideshare"],
  },
  {
    id: "gaming",
    label: "Gaming",
    weight: 0.7,
    terms: ["game", "games", "gaming", "casino", "bet", "betting", "poker", "slots", "esports", "play"],
  },
  {
    id: "media",
    label: "Media",
    weight: 0.65,
    terms: ["news", "media", "video", "stream", "music", "audio", "podcast", "photo", "film", "tv", "radio", "chat", "voice", "social"],
  },
];

/**
 * Short, generic, high-demand single terms. These are the names that carry a
 * meaningful premium independent of any business behind them.
 */
export const PREMIUM_GENERIC_TERMS: ReadonlySet<string> = new Set([
  "ai", "app", "art", "auto", "bank", "bet", "bit", "box", "buy", "car", "cars", "cash",
  "chat", "cloud", "coin", "credit", "crypto", "data", "deal", "fly", "fund", "game",
  "go", "gold", "health", "home", "hotel", "insurance", "jet", "job", "jobs", "law",
  "life", "loan", "love", "market", "med", "money", "news", "now", "one", "pay", "pet",
  "photo", "play", "rent", "save", "shop", "sky", "store", "tax", "tech", "travel",
  "trade", "video", "voice", "web", "work", "you",
]);

/** Letter pairs that read naturally in English; used for pronounceability. */
const COMMON_BIGRAMS = new Set([
  "th", "he", "in", "er", "an", "re", "on", "at", "en", "nd", "ti", "es", "or", "te",
  "of", "ed", "is", "it", "al", "ar", "st", "to", "nt", "ng", "se", "ha", "as", "ou",
  "io", "le", "ve", "co", "me", "de", "hi", "ri", "ro", "ic", "ne", "ea", "ra", "ce",
  "li", "ch", "ll", "be", "ma", "si", "om", "ur", "ca", "el", "ta", "la", "ns", "di",
  "fo", "ho", "pe", "ec", "pr", "no", "ct", "us", "ac", "ot", "il", "tr", "ly", "nc",
  "et", "ut", "ss", "so", "rs", "un", "lo", "wa", "ge", "ie", "wh", "ee", "wi", "em",
  "ad", "ol", "rt", "po", "we", "na", "ul", "ni", "ts", "mo", "ow", "pa", "im", "mi",
  "ai", "sh", "ir", "su", "id", "os", "iv", "ia", "am", "fi", "ci", "vi", "pl", "ig",
]);

export function bigramFamiliarity(text: string): number {
  const letters = text.replace(/[^a-z]/g, "");
  if (letters.length < 2) return 1;
  let hits = 0;
  for (let i = 0; i < letters.length - 1; i++) {
    if (COMMON_BIGRAMS.has(letters.slice(i, i + 2))) hits++;
  }
  return hits / (letters.length - 1);
}


/**
 * Everyday words with mass consumer recognition — the vocabulary a national
 * brand would want. This is the difference between beer.com and arbor.com:
 * both are single dictionary words, but only one has a queue of buyers.
 *
 * Hand-curated. Membership is a demand signal, not a price.
 */
export const TOP_DEMAND_WORDS: ReadonlySet<string> = new Set(
  `beer wine pizza food coffee tea water milk bread cake candy chocolate burger
   sugar salt fruit meat fish rice soup snack juice
   car cars auto autos truck bike travel flight flights hotel hotels vacation
   cruise trip tour tours flight taxi train
   home house homes apartment rent rental loan loans bank money cash credit
   insurance insure mortgage tax taxes invest fund funds stock stocks trade
   trading crypto bitcoin wallet pay payment payments price prices
   health doctor dental dentist medical clinic pharmacy therapy fitness gym
   care hospital nurse med drug diet weight
   law lawyer attorney legal court claim claims
   job jobs work career hire resume salary
   shop store buy sell deal deals sale discount coupon market outlet
   game games play casino bet poker slots sport sports soccer golf tennis
   chat voice video music movie film photo camera book books news radio
   phone mobile app apps cloud data code web mail email search
   love friend friends family baby kid kids dog cat pet pets
   school learn course courses class study college
   gift gifts flower flowers jewelry watch shoe shoes clothes fashion beauty
   makeup hair skin
   tool tools garden furniture kitchen bath bed sofa
   energy solar power gas oil
   dating date single wedding party event events
   gold silver diamond green blue red black white
   ai agent agents robot smart cloud host hosting design art
   city hotel weather time map internet sex toy toys rental rentals casino
   dating salon delivery cleaning repair storage hosting`
    .split(/\s+/)
    .filter(Boolean),
);

/**
 * Two-word phrases that are themselves high-intent commercial searches.
 * These are the "exact match" domains behind the largest recorded sales —
 * carinsurance.com, privatejet.com, vacationrentals.com. Stored in the
 * concatenated form a domain would use.
 *
 * Hand-curated, and deliberately short: a phrase only belongs here if people
 * actually search it with buying intent.
 */
export const HIGH_VALUE_PHRASES: ReadonlySet<string> = new Set([
  "carinsurance", "healthinsurance", "lifeinsurance", "autoinsurance",
  "homeinsurance", "travelinsurance", "petinsurance", "businessinsurance",
  "privatejet", "vacationrentals", "vacationrental", "carrental", "carrentals",
  "hotelbooking", "flightbooking", "cheapflights", "cruisedeals",
  "creditcard", "creditcards", "personalloan", "personalloans", "paydayloan",
  "paydayloans", "homeloan", "homeloans", "studentloan", "studentloans",
  "businessloan", "businessloans", "debtrelief", "creditrepair", "creditscore",
  "realestate", "homeloans", "mortgagerates", "refinance",
  "webhosting", "cloudhosting", "cloudstorage", "vpnservice", "websitebuilder",
  "onlinecasino", "sportsbetting", "onlinepoker", "freeslots",
  "dogfood", "catfood", "petfood", "petsupplies",
  "hairsalon", "nailsalon", "lawfirm", "personalinjury", "carrepair",
  "weightloss", "hairloss", "teethwhitening", "plasticsurgery",
  "datingsite", "datingapp", "onlinedating",
  "cryptowallet", "bitcoinwallet", "cryptoexchange",
  "jobsearch", "onlinecourses", "onlinedegree",
  "movingcompany", "solarpanels", "homesecurity", "airconditioning",
]);

export type DemandTier = "top" | "common" | "none";

/** How much latent buyer demand a term carries, purely from vocabulary. */
export function wordDemandTier(word: string): DemandTier {
  if (!word) return "none";
  if (TOP_DEMAND_WORDS.has(word)) return "top";
  if (word.endsWith("s") && TOP_DEMAND_WORDS.has(word.slice(0, -1))) return "top";
  if (isKnownWord(word)) return "common";
  return "none";
}

/** True when the whole label is itself a commercial-category term. */
export function exactCategoryTerm(label: string): { matched: boolean; weight: number } {
  let weight = 0;
  for (const category of COMMERCIAL_CATEGORIES) {
    if (category.terms.includes(label)) weight = Math.max(weight, category.weight);
  }
  return { matched: weight > 0, weight };
}

/**
 * The union of every list above, used for word segmentation. Commercial and
 * premium vocabulary has to be segmentable too ("carinsurance" -> car+insurance).
 */
const SEGMENTABLE: ReadonlySet<string> = new Set([
  ...COMMON_WORDS,
  ...COMMERCIAL_CATEGORIES.flatMap((category) => category.terms),
  ...PREMIUM_GENERIC_TERMS,
  ...TOP_DEMAND_WORDS,
]);

/** Dictionary membership, tolerant of regular plurals. */
export function isKnownWord(word: string): boolean {
  if (word.length < 2) return false;
  if (SEGMENTABLE.has(word)) return true;
  if (word.length > 3 && word.endsWith("s") && SEGMENTABLE.has(word.slice(0, -1))) return true;
  if (word.length > 4 && word.endsWith("es") && SEGMENTABLE.has(word.slice(0, -2))) return true;
  return false;
}

/**
 * Greedy-then-exhaustive segmentation into known words. Returns the segmentation
 * that covers the most characters with the fewest pieces, or null when the
 * string cannot be explained by the lexicon.
 */
export function segmentWords(text: string): string[] | null {
  const clean = text.replace(/[^a-z0-9]/g, "");
  if (!clean) return null;
  if (isKnownWord(clean)) return [clean];

  const n = clean.length;
  if (n > 32) return null;

  // best[i] = best segmentation of clean.slice(0, i)
  type Cell = { pieces: string[]; covered: number } | null;
  const best: Cell[] = new Array(n + 1).fill(null);
  best[0] = { pieces: [], covered: 0 };

  for (let i = 1; i <= n; i++) {
    for (let j = Math.max(0, i - 14); j < i; j++) {
      const prev = best[j];
      if (!prev) continue;
      const piece = clean.slice(j, i);
      const isWord = isKnownWord(piece);
      if (!isWord) continue;
      const candidate: Cell = {
        pieces: [...prev.pieces, piece],
        covered: prev.covered + piece.length,
      };
      const current = best[i];
      if (
        !current ||
        candidate.covered > current.covered ||
        (candidate.covered === current.covered && candidate.pieces.length < current.pieces.length)
      ) {
        best[i] = candidate;
      }
    }
  }

  const full = best[n];
  return full && full.pieces.length > 0 ? full.pieces : null;
}
