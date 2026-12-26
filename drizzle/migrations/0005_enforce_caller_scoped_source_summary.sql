ALTER VIEW public.public_opportunity_sources SET (security_invoker = true);
REVOKE SELECT ON public.opportunity_sources FROM authenticated, anon;
GRANT SELECT (id, company_id, kind, label, url, is_active, last_synced_at, last_status, last_count) ON public.opportunity_sources TO anon, authenticated;
CREATE POLICY "Visitors read active source summaries" ON public.opportunity_sources FOR SELECT TO anon USING (is_active);
ALTER POLICY "Members read sources" ON public.opportunity_sources USING (is_active OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
COMMENT ON VIEW public.public_opportunity_sources IS 'Caller-scoped official-source summary; base-table column grants exclude private diagnostics.';