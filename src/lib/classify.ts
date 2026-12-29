/**
 * Pure helpers used by the listing ingestion. They only derive facts that are
 * present in the official source text; anything the source does not state stays empty.
 */
export type OpportunityType =
  | "internship"
  | "job"
  | "graduate_program"
  | "hackathon"
  | "competition"
  | "scholarship"
  | "fellowship"
  | "research"
  | "student_program"
  | "event";

export type WorkMode = "remote" | "hybrid" | "onsite" | "unspecified";

export type CareerStage = "student" | "entry" | "experienced" | "unknown";
// JS/Postgres-compatible patterns also used to generate the database backfill.
export const CAREER_PATTERNS = {
  experienced: "senior|sr|staff|lead|principal|manager|director",
  student: "intern(ship)?s?|co-?op|apprentice(ship)?|working student|student",
  entry: "entry[- ]level|junior|jr|new grad(uate)?s?|recent grad(uate)?s?|university grad(uate)?s?|graduate (program|engineer|trainee)|early[- ]career|campus hire|fresher|fresh graduate",
  enrolled: "currently enrolled|must be enrolled|enrolled in|current (undergraduate|postgraduate|university|college) student",
  noExperience: "no (prior |previous |professional )?experience (required|necessary)|zero experience required",
  years: "([0-9]{1,2})(?:\\s*[-–]\\s*[0-9]{1,2})?\\s*\\+?\\s*(?:years?|yrs?)(?:['’])?\\s+(?:(?:of|relevant|professional|commercial|work|industry|hands-on|software|engineering|sales|development)\\s+){0,5}experience",
  tech: "software|developer|programmer|full[- ]stack|front[- ]end|back[- ]end|machine learning|data (engineer|scientist|analyst)|artificial intelligence|devops|sre|site reliability|cloud engineer|security (engineer|analyst)|cybersecurity|qa engineer|test engineer|quality assurance engineer|embedded|firmware|hardware engineer|computer science",
} as const;
const wordPattern = (value: string) => new RegExp(`(^|[^a-z0-9])(?:${value})(?=$|[^a-z0-9])`, "i");

/** Titles override incidental references to managers elsewhere in descriptions.
 * Explicit minimum experience of 0–2 years is entry; 3+ is experienced.
 * No stage is guessed from a generic job title or a degree requirement alone. */
export function deriveCareerStage(title: string, requirements?: string | null): CareerStage {
  if (wordPattern(CAREER_PATTERNS.experienced).test(title)) return "experienced";
  const text = (requirements ?? "").toLowerCase();
  const years = [...text.matchAll(new RegExp(CAREER_PATTERNS.years, "g"))].map((m) => Number(m[1]));
  if (years.some((n) => n >= 3)) return "experienced";
  if (wordPattern(CAREER_PATTERNS.student).test(title) || wordPattern(CAREER_PATTERNS.enrolled).test(text)) return "student";
  if (wordPattern(CAREER_PATTERNS.entry).test(title) || years.length > 0 || wordPattern(CAREER_PATTERNS.noExperience).test(text)) return "entry";
  return "unknown";
}

/** Rank technical titles, not every role at a technology company. */
export function isTechRole(title: string): boolean {
  return wordPattern(CAREER_PATTERNS.tech).test(title) && !/\b(sales|recruiter|recruiting|marketing)\b/i.test(title);
}

/** Canonical countries, matched only as whole words in the feed's location text.
 * Shared with the one-off backfill so existing and newly ingested rows agree. */
export const LOCATION_COUNTRIES: ReadonlyArray<readonly [string, string]> = [
  ["India", "india|bharat"],
  ["United States", "united states(?: of america)?|usa|u\\.s\\.a\\.?|us|u\\.s\\.?"],
  ["United Kingdom", "united kingdom|uk|u\\.k\\.?|great britain|england|scotland|wales|northern ireland"],
  ...["Canada", "Australia", "Singapore", "Japan", "South Korea", "Ireland", "Germany", "France", "Brazil", "Poland", "Sweden", "Switzerland", "Spain", "Netherlands", "Italy", "Israel", "Mexico", "Colombia", "Argentina", "Chile", "Portugal", "Lithuania", "Denmark", "Norway", "Finland", "Belgium", "Austria", "New Zealand", "China", "Taiwan", "Hong Kong", "Indonesia", "Malaysia", "Philippines", "Thailand", "Vietnam", "Pakistan", "Bangladesh", "Sri Lanka", "Nepal", "United Arab Emirates", "Saudi Arabia", "South Africa", "Nigeria", "Kenya", "Egypt", "Turkey", "Romania", "Czech Republic", "Ukraine", "Greece", "Hungary", "Estonia"].map((country): readonly [string, string] => [country, country === "Ireland" ? "(?<!northern )ireland" : country.toLowerCase()]),
];

export const INDIAN_CITY_PATTERN = "bengaluru|bangalore|mumbai|bombay|new delhi|delhi|noida|greater noida|gurugram|gurgaon|pune|chennai|madras|kolkata|calcutta|hyderabad|secunderabad|ahmedabad|ahmadabad|chandigarh|mohali|jaipur|kochi|cochin|thiruvananthapuram|trivandrum|coimbatore|indore|lucknow|nagpur|bhubaneswar|bhubaneshwar|visakhapatnam|vizag|mysuru|mysore|mangalore|mangaluru|surat|vadodara|gandhinagar|patna|ranchi|guwahati|navi mumbai|thane|nashik|nasik|trichy|tiruchirappalli|madurai|vijayawada|warangal";

const locationPattern = (pattern: string) => new RegExp(`(^|[^a-z])(?:${pattern})(?=$|[^a-z])`, "i");

/** Multi-country listings retain every stated country. Remote alone is not India.
 * An explicit country takes precedence over a city alias within one location. */
export function deriveCountry(location: string | null | undefined): string | null {
  if (!location?.trim()) return null;
  const countries = new Set<string>();
  for (const part of location.split(/;|\||\s\/\s|\s+or\s+/i)) {
    const explicit = LOCATION_COUNTRIES.filter(([, pattern]) => locationPattern(pattern).test(part));
    if (explicit.length) explicit.forEach(([country]) => countries.add(country));
    else if (locationPattern(INDIAN_CITY_PATTERN).test(part)) countries.add("India");
  }
  return countries.size ? [...countries].sort().join(" | ") : null;
}

/** Classifies a listing from an official job board by its title. */
export function classifyTitle(title: string): OpportunityType {
  const t = title.toLowerCase();
  if (/\bintern(ship)?s?\b|\bco-?op\b|\bapprentice(ship)?\b|\bworking student\b/.test(t)) return "internship";
  if (/\bnew grad|\bgraduate program|\buniversity grad|\bearly career|\brecent grad|\bcampus hire/.test(t))
    return "graduate_program";
  if (/\bfellowship\b|\bresidency\b/.test(t)) return "fellowship";
  if (/\bresearch/.test(t)) return "research";
  return "job";
}

export function normalizeWorkMode(raw: string | null | undefined, location?: string | null): WorkMode {
  const v = (raw ?? "").toLowerCase().replace(/[^a-z]/g, "");
  if (v === "remote") return "remote";
  if (v === "hybrid") return "hybrid";
  if (v === "onsite") return "onsite";
  if (location && /\bremote\b/i.test(location)) return "remote";
  return "unspecified";
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  hellip: "…",
};

export function decodeEntities(input: string): string {
  return input.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code: string) => {
    if (code.startsWith("#")) {
      const n = code[1]?.toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x10ffff ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

/** Turns source HTML into readable plain text; nothing from the source is rendered as markup. */
export function htmlToText(html: string, maxLength = 8000): string {
  let s = html;
  // Greenhouse double-encodes its markup, so decode once before stripping tags.
  if (!/<[a-z][^>]*>/i.test(s) && /&lt;[a-z]/i.test(s)) s = decodeEntities(s);
  s = s
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<\/(p|div|h[1-6]|ul|ol|tr|section)>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "");
  s = decodeEntities(s)
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return s.length > maxLength ? `${s.slice(0, maxLength).trimEnd()}…` : s;
}

/** Listings whose official feed no longer contains them are stale. */
export function isStale(lastVerifiedAt: string, runStartedAt: string): boolean {
  return new Date(lastVerifiedAt).getTime() < new Date(runStartedAt).getTime();
}

/** Key used to drop repeated postings of the same role and place inside one feed. */
export function duplicateKey(title: string, location: string | null): string {
  return `${title.trim().toLowerCase().replace(/\s+/g, " ")}|${(location ?? "").trim().toLowerCase()}`;
}
