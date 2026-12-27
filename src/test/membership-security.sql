-- Live database regression checks. Run through the migration tool with source_path.
-- All fixtures roll back inside the subtransaction; no test data is retained.
DO $$
DECLARE
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  c uuid := gen_random_uuid();
  g uuid := gen_random_uuid();
  outsider uuid := gen_random_uuid();
  listing uuid := gen_random_uuid();
  report uuid := gen_random_uuid();
  n integer;
BEGIN
  BEGIN
    INSERT INTO public.communities(id, slug, name, created_by)
      VALUES(c, 'security-test-' || c, 'Security test', a);
    INSERT INTO public.peer_groups(id, title, kind, created_by)
      VALUES(g, 'Security test', 'study_group', a);
    INSERT INTO public.community_memberships(community_id, user_id) VALUES(c,a),(c,b);
    INSERT INTO public.peer_group_members(peer_group_id, user_id) VALUES(g,a),(g,b);
    INSERT INTO public.messages(community_id,user_id,body) VALUES(c,a,'Private community regression fixture');
    INSERT INTO public.messages(peer_group_id,user_id,body) VALUES(g,a,'Private peer regression fixture');
    INSERT INTO public.user_roles(user_id, role) VALUES(a,'admin');
    INSERT INTO public.opportunities(id,type,title,apply_url) VALUES(listing,'job','Rolled-back security fixture','https://example.test');
    INSERT INTO public.reports(id,reporter_id,target_type,target_id,reason) VALUES(report,b,'opportunity',listing,'Original report');
    INSERT INTO public.mentors(user_id) VALUES(a),(b);
    PERFORM set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
    SET LOCAL ROLE authenticated;
    SELECT count(*) INTO n FROM public.community_memberships WHERE community_id=c;
    IF n <> 1 THEN RAISE EXCEPTION 'Community memberships must expose only own row'; END IF;
    SELECT count(*) INTO n FROM public.peer_group_members WHERE peer_group_id=g;
    IF n <> 1 THEN RAISE EXCEPTION 'Peer memberships must expose only own row'; END IF;
    IF NOT public.has_role(a,'admin') THEN RAISE EXCEPTION 'Own admin role must still work'; END IF;
    BEGIN
      UPDATE public.mentors SET is_approved=true WHERE user_id=a;
      RAISE EXCEPTION 'Admin approved own mentor application';
    EXCEPTION WHEN raise_exception THEN
      IF SQLERRM <> 'Independent administrator approval required' THEN RAISE; END IF;
    END;
    UPDATE public.mentors SET is_approved=true WHERE user_id=b;
    IF NOT EXISTS(SELECT 1 FROM public.mentors WHERE user_id=b AND is_approved) THEN RAISE EXCEPTION 'Independent approval must work'; END IF;
    BEGIN
      UPDATE public.opportunities SET last_verified_at=now() WHERE id=listing;
      RAISE EXCEPTION 'Staff falsified verification date';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN
      UPDATE public.reports SET reason='Rewritten' WHERE id=report;
      RAISE EXCEPTION 'Staff rewrote report';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    UPDATE public.reports SET status='resolved',resolved_by=b WHERE id=report;
    IF NOT EXISTS(SELECT 1 FROM public.reports WHERE id=report AND status='resolved' AND resolved_by=a AND reason='Original report') THEN RAISE EXCEPTION 'Resolution must retain report and actual resolver'; END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub',b,'role','authenticated')::text, true);
    IF public.has_role(a,'admin') THEN RAISE EXCEPTION 'Other user role must not be readable'; END IF;
    IF public.has_role(b,'admin') THEN RAISE EXCEPTION 'Member must not acquire admin'; END IF;
    SELECT count(*) INTO n FROM public.community_memberships WHERE community_id=c AND user_id=a;
    IF n <> 0 THEN RAISE EXCEPTION 'Other community membership leaked'; END IF;
    SELECT count(*) INTO n FROM public.peer_group_members WHERE peer_group_id=g AND user_id=a;
    IF n <> 0 THEN RAISE EXCEPTION 'Other peer membership leaked'; END IF;
    BEGIN
      PERFORM last_error FROM public.opportunity_sources LIMIT 1;
      RAISE EXCEPTION 'Non-admin can read source diagnostics';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    PERFORM set_config('request.jwt.claims', json_build_object('sub',outsider,'role','authenticated')::text, true);
    SELECT count(*) INTO n FROM public.messages WHERE community_id=c OR peer_group_id=g;
    IF n <> 0 THEN RAISE EXCEPTION 'Outsider read private messages'; END IF;
    BEGIN
      INSERT INTO public.community_memberships(community_id,user_id) VALUES(c,outsider);
      RAISE EXCEPTION 'Outsider self-admitted to community';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN
      INSERT INTO public.peer_group_members(peer_group_id,user_id) VALUES(g,outsider);
      RAISE EXCEPTION 'Outsider self-admitted to peer group';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    PERFORM set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
    INSERT INTO public.community_memberships(community_id,user_id) VALUES(c,outsider);
    INSERT INTO public.peer_group_members(peer_group_id,user_id) VALUES(g,outsider);
    RESET ROLE;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public'
      AND table_name='public_opportunity_sources' AND column_name IN ('last_error','identifier'))
      THEN RAISE EXCEPTION 'Public source summary includes private diagnostics'; END IF;
    RAISE EXCEPTION USING ERRCODE='ZX001', MESSAGE='Security regression checks passed';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN
    RAISE NOTICE 'PASS: membership isolation and admission, private diagnostics, independent mentor approval, trusted verification dates and report integrity';
  END;
END $$;