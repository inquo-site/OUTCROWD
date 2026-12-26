import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Private diagnostics require an independently verified administrator. */
export const getSourceDiagnostics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError || !isAdmin) throw new Error("Only an admin can view source diagnostics");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("opportunity_sources")
      .select("id, label, kind, last_synced_at, last_status, last_error, last_count")
      .neq("kind", "manual")
      .order("label");
    if (error) throw new Error("Source diagnostics could not be loaded");
    return data ?? [];
  });

/** Admin-only: re-reads one official feed now. */
export const syncSourceNow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ sourceId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error || !isAdmin) throw new Error("Only an admin can refresh sources");
    const { syncSource } = await import("./ingest.server");
    return syncSource(data.sourceId);
  });
