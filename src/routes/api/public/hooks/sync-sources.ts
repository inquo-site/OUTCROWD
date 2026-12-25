import { createFileRoute } from "@tanstack/react-router";

// Scheduled refresh. The bearer check only screens stray traffic, so the work is limited to
// re-reading official feeds that have not been checked for a few hours: repeating a call does nothing.
export const Route = createFileRoute("/api/public/hooks/sync-sources")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!/^Bearer \S+$/.test(request.headers.get("authorization") ?? "")) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }
        const { syncStalestSources } = await import("@/lib/ingest.server");
        const results = await syncStalestSources(2, 6);
        return Response.json({
          refreshed: results.map((r) => ({ label: r.label, ok: r.ok, found: r.found, expired: r.expired })),
        });
      },
    },
  },
});
