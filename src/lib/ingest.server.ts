/**
 * Listing ingestion. Reads only the public job-board feeds companies publish themselves
 * (Greenhouse, Lever, Ashby), stores what the feed states, and marks listings that
 * disappeared from the feed as expired. Runs on the server with the service role.
 */
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { classifyTitle, deriveCareerStage, isTechRole, deriveCountry, duplicateKey, htmlToText, normalizeWorkMode, type OpportunityType, type WorkMode } from "./classify";

interface FeedItem {
  external_id: string;
  title: string;
  description: string | null;
  department: string | null;
  apply_url: string;
  source_url: string;
  location: string | null;
  country: string | null;
  work_mode: WorkMode;
  deadline: string | null;
  posted_at: string | null;
}

export interface SyncResult {
  sourceId: string;
  label: string;
  ok: boolean;
  found: number;
  expired: number;
  error?: string;
}

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const rec = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const iso = (v: unknown): string | null => {
  if (typeof v !== "string" && typeof v !== "number") return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`The source answered ${res.status}`);
  return res.json();
}

async function fetchGreenhouse(token: string): Promise<FeedItem[]> {
  const data = rec(await getJson(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(token)}/jobs?content=true`));
  const jobs = Array.isArray(data["jobs"]) ? data["jobs"] : [];
  return jobs.flatMap((raw): FeedItem[] => {
    const j = rec(raw);
    const title = str(j["title"]);
    const url = str(j["absolute_url"]);
    if (!title || !url || j["id"] == null) return [];
    const location = str(rec(j["location"])["name"]);
    const departments = Array.isArray(j["departments"]) ? j["departments"] : [];
    const content = str(j["content"]);
    return [
      {
        external_id: String(j["id"]),
        title,
        description: content ? htmlToText(content) : null,
        department: str(rec(departments[0])["name"]),
        apply_url: url,
        source_url: url,
        location,
        country: deriveCountry(location),
        work_mode: normalizeWorkMode(null, location),
        deadline: iso(j["application_deadline"]),
        posted_at: iso(j["first_published"]) ?? iso(j["updated_at"]),
      },
    ];
  });
}

async function fetchLever(token: string): Promise<FeedItem[]> {
  const data = await getJson(`https://api.lever.co/v0/postings/${encodeURIComponent(token)}?mode=json`);
  const jobs = Array.isArray(data) ? data : [];
  return jobs.flatMap((raw): FeedItem[] => {
    const j = rec(raw);
    const title = str(j["text"]);
    const hosted = str(j["hostedUrl"]);
    const id = str(j["id"]);
    if (!title || !hosted || !id) return [];
    const cats = rec(j["categories"]);
    const location = str(cats["location"]);
    // Lever publishes requirements in its lists, separately from the introduction.
    const lists = Array.isArray(j["lists"]) ? j["lists"] : [];
    const plain = [str(j["descriptionPlain"]), ...lists.map((list) => {
      const value = rec(list);
      return [str(value["text"]), str(value["content"])].filter(Boolean).join("\n");
    }), str(j["additionalPlain"])].filter(Boolean).join("\n\n");
    return [
      {
        external_id: id,
        title,
        description: plain ? htmlToText(plain) : null,
        department: str(cats["team"]),
        apply_url: str(j["applyUrl"]) ?? hosted,
        source_url: hosted,
        location,
        country: deriveCountry(location),
        work_mode: normalizeWorkMode(str(j["workplaceType"]), location),
        deadline: null,
        posted_at: iso(j["createdAt"]),
      },
    ];
  });
}

async function fetchAshby(token: string): Promise<FeedItem[]> {
  const data = rec(await getJson(`https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(token)}`));
  const jobs = Array.isArray(data["jobs"]) ? data["jobs"] : [];
  return jobs.flatMap((raw): FeedItem[] => {
    const j = rec(raw);
    const title = str(j["title"]);
    const jobUrl = str(j["jobUrl"]);
    const id = str(j["id"]);
    if (!title || !jobUrl || !id || j["isListed"] === false) return [];
    const location = str(j["location"]);
    const html = str(j["descriptionHtml"]) ?? str(j["descriptionPlain"]);
    return [
      {
        external_id: id,
        title,
        description: html ? htmlToText(html) : null,
        department: str(j["department"]),
        apply_url: str(j["applyUrl"]) ?? jobUrl,
        source_url: jobUrl,
        location,
        country: deriveCountry(location),
        work_mode: normalizeWorkMode(str(j["workplaceType"]), location),
        deadline: null,
        posted_at: iso(j["publishedAt"]),
      },
    ];
  });
}

const EXPERIENCE: Partial<Record<OpportunityType, string>> = {
  internship: "Student",
  graduate_program: "Entry level",
};

export async function syncSource(sourceId: string): Promise<SyncResult> {
  const { data: source, error: sourceError } = await supabaseAdmin
    .from("opportunity_sources")
    .select("id, kind, identifier, label, company_id, is_active")
    .eq("id", sourceId)
    .maybeSingle();
  if (sourceError || !source) throw new Error("Source not found");

  const startedAt = new Date().toISOString();
  const result: SyncResult = { sourceId, label: source.label, ok: false, found: 0, expired: 0 };

  try {
    if (!source.identifier) throw new Error("This source has no feed to read");
    let items: FeedItem[];
    if (source.kind === "greenhouse") items = await fetchGreenhouse(source.identifier);
    else if (source.kind === "lever") items = await fetchLever(source.identifier);
    else if (source.kind === "ashby") items = await fetchAshby(source.identifier);
    else throw new Error("This source is managed by hand");

    // Drop repeated postings of the same role and place within one feed.
    const seen = new Set<string>();
    const unique = items.filter((item) => {
      const key = duplicateKey(item.title, item.location);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const rows = unique.map((item) => {
      const type = classifyTitle(item.title);
      const closed = item.deadline !== null && new Date(item.deadline).getTime() < Date.now();
      return {
        ...item,
        type,
        company_id: source.company_id,
        source_id: source.id,
        experience_level: EXPERIENCE[type] ?? null,
        career_stage: deriveCareerStage(item.title, item.description),
        is_tech_role: isTechRole(item.title),
        status: closed ? "closed" : "open",
        last_verified_at: startedAt,
        expired_at: null,
      };
    });

    for (let i = 0; i < rows.length; i += 100) {
      const { error } = await supabaseAdmin
        .from("opportunities")
        .upsert(rows.slice(i, i + 100), { onConflict: "source_id,external_id" });
      if (error) throw new Error(error.message);
    }
    result.found = rows.length;

    // An empty feed is more likely an outage than a company with zero roles: keep listings as they are.
    if (rows.length > 0) {
      const { data: expired, error } = await supabaseAdmin
        .from("opportunities")
        .update({ status: "expired", expired_at: startedAt })
        .eq("source_id", source.id)
        .neq("status", "expired")
        .lt("last_verified_at", startedAt)
        .select("id");
      if (error) throw new Error(error.message);
      result.expired = expired?.length ?? 0;
    }
    result.ok = true;
  } catch (error) {
    result.error = error instanceof Error ? error.message : "Sync failed";
    console.error(`[ingest] ${source.label}:`, error);
  }

  await supabaseAdmin
    .from("opportunity_sources")
    .update({
      last_synced_at: startedAt,
      last_status: result.ok ? "ok" : "error",
      last_error: result.error ?? null,
      ...(result.ok ? { last_count: result.found } : {}),
    })
    .eq("id", source.id);

  return result;
}

/** Refreshes the sources that have gone longest without a check. Safe to call repeatedly. */
export async function syncStalestSources(limit: number, minAgeHours: number): Promise<SyncResult[]> {
  const cutoff = new Date(Date.now() - minAgeHours * 3600_000).toISOString();
  const { data, error } = await supabaseAdmin
    .from("opportunity_sources")
    .select("id")
    .eq("is_active", true)
    .neq("kind", "manual")
    .or(`last_synced_at.is.null,last_synced_at.lt.${cutoff}`)
    .order("last_synced_at", { ascending: true, nullsFirst: true })
    .limit(limit);
  if (error) throw new Error(error.message);
  const results: SyncResult[] = [];
  for (const row of data ?? []) results.push(await syncSource(row.id));
  return results;
}
