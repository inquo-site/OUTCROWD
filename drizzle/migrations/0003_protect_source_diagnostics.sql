CREATE VIEW public.public_opportunity_sources WITH (security_barrier = true) AS SELECT id, company_id, kind, label, url, is_active, last_synced_at, last_status, last_count FROM public.opportunity_sources;
GRANT SELECT ON public.public_opportunity_sources TO anon, authenticated;
GRANT ALL ON public.public_opportunity_sources TO service_role;
REVOKE SELECT ON public.opportunity_sources FROM anon;
DROP POLICY "Anyone reads sources (anon)" ON public.opportunity_sources;
ALTER POLICY "Members read sources" ON public.opportunity_sources USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
COMMENT ON VIEW public.public_opportunity_sources IS 'Public official-source attribution and verification summary. Deliberately owner-executed to omit private diagnostics while source table access stays admin-only.';