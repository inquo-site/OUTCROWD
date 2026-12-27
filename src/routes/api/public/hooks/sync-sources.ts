import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

// Only the managed scheduler may refresh official feeds. Repeated runs remain idempotent.
export const Route = createFileRoute("/api/public/hooks/sync-sources")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;
        const { syncStalestSources } = await import("@/lib/ingest.server");
        const results = await syncStalestSources(2, 6);
        return Response.json({
          refreshed: results.map((r) => ({ label: r.label, ok: r.ok, found: r.found, expired: r.expired })),
        });
      },
    },
  },
});
