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
