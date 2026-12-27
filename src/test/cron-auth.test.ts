import { afterEach, describe, expect, it, vi } from "vitest";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

afterEach(() => vi.unstubAllEnvs());

describe("Scheduled refresh authentication", () => {
  it("refuses a fabricated bearer credential", async () => {
    vi.stubEnv("LOVABLE_CRON_SECRET", "test-scheduler-credential");
    vi.stubEnv("LOVABLE_CRON_SECRET_PREVIOUS", "");
    const response = await authenticateCronRequest(new Request("https://example.test", { headers: { authorization: "Bearer invented" } }));
    expect(response?.status).toBe(401);
  });

  it("allows the scheduler's configured credential", async () => {
    vi.stubEnv("LOVABLE_CRON_SECRET", "test-scheduler-credential");
    expect(await authenticateCronRequest(new Request("https://example.test", { headers: { authorization: "Bearer test-scheduler-credential" } }))).toBeNull();
  });

  it("fails closed when no scheduler credential is configured", async () => {
    vi.stubEnv("LOVABLE_CRON_SECRET", "");
    const response = await authenticateCronRequest(new Request("https://example.test"));
    expect(response?.status).toBe(500);
  });
});