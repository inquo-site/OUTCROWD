import { beforeEach, describe, expect, it, vi } from "vitest";

const { query } = vi.hoisted(() => {
  const query: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of ["select", "eq", "in", "or", "ilike", "contains", "gte", "lte", "order"]) query[method] = vi.fn(() => query);
  query["range"] = vi.fn(async () => ({ data: [], error: null, count: 0 }));
  return { query };
});
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn(() => query) } }));
import { exploreSearchSchema, isIndiaScope, mergeSearch, opportunitiesQuery } from "@/lib/opportunities";

describe("India discovery scope", () => {
  beforeEach(() => vi.clearAllMocks());

  it("defaults to India and filters in the listing query", async () => {
    const search = exploreSearchSchema.parse({});
    expect(isIndiaScope(search)).toBe(true);
    const options = opportunitiesQuery(search);
    await (options.queryFn as () => Promise<unknown>)();
    expect(query["ilike"]).toHaveBeenCalledWith("country", "%India%");
  });

  it("keeps the worldwide toggle in the URL across other filter changes", async () => {
    const search = mergeSearch({ q: "engineer", page: 3 }, { country: "all" });
    expect(search).toEqual({ q: "engineer", country: "all" });
    expect(mergeSearch(search, { mode: "remote" }).country).toBe("all");
    expect(isIndiaScope(search)).toBe(false);
    await (opportunitiesQuery(search).queryFn as () => Promise<unknown>)();
    expect(query["ilike"]).not.toHaveBeenCalled();
  });

  it("returns to India when the toggle is enabled or filters reset", () => {
    expect(isIndiaScope(mergeSearch({ country: "all", page: 2 }, { country: undefined }))).toBe(true);
    expect(isIndiaScope({})).toBe(true);
  });
});