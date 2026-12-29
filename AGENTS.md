<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Launchpath architecture

- Listings come only from official sources: `src/lib/ingest.server.ts` reads company-published job-board feeds; never add code or seed rows that invent listings, deadlines, pay or links. Why: the product's core promise is verified data.
- Fields a source does not state stay null and the UI says "not specified". Why: guessing is fabrication.
- Public pages (listings, companies) load in route loaders through `queryOptions` in `src/lib/opportunities.ts` and read `Route.useLoaderData()`; the app has no SSR query hydration, so do not render loader-fetched data through `useQuery`. Why: avoids hydration mismatches.
- Signed-in data is read and written from the browser with the Cloud client under row-level security, in queries gated on the session. Server functions are only for work needing the service role (ingestion), and each checks the caller's role itself.
- Privilege roles (admin, moderator, recruiter, mentor) live in `user_roles`; what kind of student someone is lives on `profiles.student_type` and grants nothing.
- Hackathons, scholarships and similar are rows in `opportunities` distinguished by `type`, not separate tables. Why: one search, save and tracking path for everything.
- Filters live in the URL via `exploreSearchSchema`; every listing page shares `Explorer`.
- Scheduled refresh hits `/api/public/hooks/sync-sources`, authenticates through the generated managed-cron helper, and stays idempotent and limited to official feeds. Why: public callbacks must verify the scheduler before privileged writes.
- The stack is TanStack Start on Lovable Cloud with Lovable Auth; the Vite SPA, Supabase Auth, Python workers and Vercel named in the original brief are not used.
- Public source attribution reads caller-scoped `public_opportunity_sources` with safe column grants; full source diagnostics use an independently admin-checked server function. Why: public discovery must not expose internal refresh errors.
- `has_role` runs as the caller against self-only `user_roles` reads. Why: role checks need no elevated permissions or recursive policies.
- Home opportunity counters start from loader data, then refresh a caller-scoped aggregate on private data-free count broadcasts; never stream feed rows. Why: SSR stays consistent and bulk ingestion does not flood visitors with listing payloads.
