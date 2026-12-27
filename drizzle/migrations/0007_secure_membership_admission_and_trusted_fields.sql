DROP POLICY "Join as self" ON public.community_memberships;
CREATE POLICY "Owners or admins admit community members" ON public.community_memberships FOR INSERT TO authenticated WITH CHECK (community_id IN (SELECT id FROM public.communities WHERE created_by=(select auth.uid())) OR (select public.has_role((select auth.uid()),'admin')));
DROP POLICY "Join group as self" ON public.peer_group_members;
CREATE POLICY "Owners or admins admit peer members" ON public.peer_group_members FOR INSERT TO authenticated WITH CHECK (peer_group_id IN (SELECT id FROM public.peer_groups WHERE created_by=(select auth.uid())) OR (select public.has_role((select auth.uid()),'admin')));
CREATE OR REPLACE FUNCTION public.protect_mentor_approval() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 IF coalesce(auth.role(),'') <> 'service_role' THEN
  IF TG_OP='UPDATE' AND NEW.user_id IS DISTINCT FROM OLD.user_id THEN RAISE EXCEPTION 'Mentor applicant cannot be changed'; END IF;
  IF (TG_OP='INSERT' AND NEW.is_approved) OR (TG_OP='UPDATE' AND NEW.is_approved IS DISTINCT FROM OLD.is_approved) THEN
   IF NEW.user_id=(select auth.uid()) OR NOT public.has_role((select auth.uid()),'admin') THEN RAISE EXCEPTION 'Independent administrator approval required'; END IF;
  END IF;
 END IF; RETURN NEW; END $$;
REVOKE UPDATE ON public.reports FROM authenticated;
GRANT UPDATE (status,resolved_by) ON public.reports TO authenticated;
CREATE OR REPLACE FUNCTION public.protect_report_resolution() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 IF coalesce(auth.role(),'') <> 'service_role' THEN
  IF TG_OP='INSERT' THEN NEW.resolved_by:=NULL;
  ELSE NEW.resolved_by:=(select auth.uid()); END IF;
 END IF; RETURN NEW; END $$;
CREATE TRIGGER protect_report_resolution BEFORE INSERT OR UPDATE ON public.reports FOR EACH ROW EXECUTE FUNCTION public.protect_report_resolution();
REVOKE INSERT, UPDATE ON public.opportunities FROM authenticated;
DO $$ DECLARE cols text; BEGIN SELECT string_agg(quote_ident(column_name),', ') INTO cols FROM information_schema.columns WHERE table_schema='public' AND table_name='opportunities' AND column_name NOT IN ('id','first_seen_at','last_verified_at','last_seen_at','expired_at','created_at','updated_at','source_id','external_id'); EXECUTE 'GRANT INSERT ('||cols||') ON public.opportunities TO authenticated'; EXECUTE 'GRANT UPDATE ('||cols||') ON public.opportunities TO authenticated'; END $$;