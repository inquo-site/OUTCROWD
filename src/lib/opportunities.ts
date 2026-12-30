import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const PAGE_SIZE = 24;

/** Both home-page counters share one caller-scoped database snapshot. */
export const openCountsQuery = queryOptions({
  queryKey: ["open-opportunity-counts"],
  queryFn: async () => {
    const { data, error } = await supabase.rpc("open_opportunity_counts").single();
    if (error) throw new Error(error.message);
    if (!data) throw new Error("Opportunity counts unavailable");
    return { totalOpen: Number(data.total_open), students: Number(data.student_open) };
  },
  staleTime: 10_000,
});

export type OpenCounts = { totalOpen: number; students: number };

/** Filters shared by every listing page; they live in the URL so results can be shared. */
export const exploreSearchSchema = z.object({
  q: z.string().optional(),
  type: z.string().optional(),
  mode: z.string().optional(),
  where: z.string().optional(),
  country: z.string().optional(),
  career: z.string().optional(),
  paid: z.string().optional(),
  level: z.string().optional(),
  due: z.string().optional(),
  sort: z.string().optional(),
  expired: z.boolean().optional(),
  page: z.number().optional(),
});
export type ExploreSearch = z.infer<typeof exploreSearchSchema>;

/** Missing country means the default India view; "all" explicitly widens it. */
export const isIndiaScope = (search: ExploreSearch) => search.country !== "all";
export const isEarlyCareerScope = (search: ExploreSearch) => search.career !== "all";

/** Applies a filter change, dropping empty values and returning to the first page. */
export function mergeSearch(prev: ExploreSearch, patch: Partial<Record<keyof ExploreSearch, string | number | boolean | undefined>>): ExploreSearch {
  const next: Record<string, unknown> = { ...prev, page: undefined, ...patch };
  for (const key of Object.keys(next)) {
    const v = next[key];
    if (v === undefined || v === "" || v === false || (key === "page" && v === 1)) delete next[key];
  }
  return next as ExploreSearch;
}

const LIST_COLUMNS =
  "id, type, title, career_stage, is_tech_role, organizer, location, country, work_mode, is_paid, deadline, posted_at, status, last_verified_at, apply_url, company:companies(name, slug)" as const;

/** PostgREST filter strings treat these characters as syntax. */
const clean = (value: string) => value.replace(/[,()%*\\]/g, " ").trim();

export interface ListScope {
  types?: string[];
  companyId?: string;
}

async function fetchOpportunities(search: ExploreSearch, scope: ListScope) {
  const page = Math.max(1, search.page ?? 1);
  let query = supabase.from("opportunities").select(LIST_COLUMNS, { count: "exact" });

  if (isIndiaScope(search)) query = query.ilike("country", "%India%");
  if (isEarlyCareerScope(search)) query = query.in("career_stage", ["student", "entry"]);

  if (!search.expired) query = query.eq("status", "open");
  if (scope.companyId) query = query.eq("company_id", scope.companyId);
  if (search.type && (!scope.types || scope.types.includes(search.type))) query = query.eq("type", search.type);
  else if (scope.types) query = query.in("type", scope.types);

  const q = clean(search.q ?? "");
  if (q) query = query.or(`title.ilike.%${q}%,organizer.ilike.%${q}%,department.ilike.%${q}%`);
  const where = clean(search.where ?? "");
  if (where) query = query.or(`location.ilike.%${where}%,country.ilike.%${where}%`);
  if (search.mode) query = query.eq("work_mode", search.mode);
  if (search.paid === "yes") query = query.eq("is_paid", true);
  if (search.paid === "no") query = query.eq("is_paid", false);
  if (search.level) query = query.contains("education_levels", [search.level]);
  const days = Number(search.due);
  if (Number.isFinite(days) && days > 0) {
    const now = new Date();
    query = query
      .gte("deadline", now.toISOString())
      .lte("deadline", new Date(now.getTime() + days * 86_400_000).toISOString());
  }

  query = query.order("is_tech_role", { ascending: false });
  query =
    search.sort === "deadline"
      ? query.order("deadline", { ascending: true, nullsFirst: false }).order("id")
      : query.order("posted_at", { ascending: false, nullsFirst: false }).order("id");

  const from = (page - 1) * PAGE_SIZE;
  const { data, error, count } = await query.range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error(error.message);
  return { items: data ?? [], total: count ?? 0, page };
}

export type OpportunityListItem = Awaited<ReturnType<typeof fetchOpportunities>>["items"][number];

export const opportunitiesQuery = (search: ExploreSearch, scope: ListScope = {}) =>
  queryOptions({
    queryKey: ["opportunities", scope, search],
    queryFn: () => fetchOpportunities(search, scope),
    staleTime: 60_000,
  });

export const opportunityQuery = (id: string) =>
  queryOptions({
    queryKey: ["opportunity", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("opportunities")
        .select("*, company:companies(name, slug, careers_url), source:public_opportunity_sources(label, url, kind)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },
    staleTime: 60_000,
  });

export const companiesQuery = (q: string) =>
  queryOptions({
    queryKey: ["companies", q],
    queryFn: async () => {
      let query = supabase
        .from("companies")
        .select("id, slug, name, careers_url, industry, hq_country, sources:public_opportunity_sources(last_count, last_synced_at)")
        .order("name")
        .limit(500);
      const term = clean(q);
      if (term) query = query.ilike("name", `%${term}%`);
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return data ?? [];
    },
    staleTime: 60_000,
  });

export const companyQuery = (slug: string) =>
  queryOptions({
    queryKey: ["company", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("companies")
        .select("*, sources:public_opportunity_sources(id, label, url, kind, last_synced_at, last_status, last_count)")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },
    staleTime: 60_000,
  });

/** Open-listing counts per type for one company (or the whole platform), counted in the database. */
export const typeCountsQuery = (companyId?: string, country?: string, career?: string) =>
  queryOptions({
    queryKey: ["type-counts", companyId ?? "all", country ?? "all", career ?? "early"],
    queryFn: async () => {
      const types = ["internship", "job", "graduate_program", "research", "fellowship", "hackathon", "competition", "scholarship", "student_program", "event"];
      const counts: Record<string, number> = {};
      await Promise.all(
        types.map(async (type) => {
          let query = supabase.from("opportunities").select("id", { count: "exact", head: true }).eq("status", "open").eq("type", type);
          if (career !== "all") query = query.in("career_stage", ["student", "entry"]);
          if (companyId) query = query.eq("company_id", companyId);
          if (country === "India") query = query.ilike("country", "%India%");
          const { count, error } = await query;
          if (error) throw new Error(error.message);
          counts[type] = count ?? 0;
        }),
      );
      return counts;
    },
    staleTime: 60_000,
  });

export const platformCountsQuery = queryOptions({
  queryKey: ["platform-counts"],
  queryFn: async () => {
    const [companies, sources] = await Promise.all([
      supabase.from("companies").select("id", { count: "exact", head: true }),
      supabase.from("public_opportunity_sources").select("id", { count: "exact", head: true }).eq("last_status", "ok"),
    ]);
    if (companies.error) throw new Error(companies.error.message);
    if (sources.error) throw new Error(sources.error.message);
    return { companies: companies.count ?? 0, sources: sources.count ?? 0 };
  },
  staleTime: 60_000,
});
