ALTER POLICY "Members read memberships" ON public.community_memberships USING (user_id = (SELECT auth.uid()));
ALTER POLICY "Members read group members" ON public.peer_group_members USING (user_id = (SELECT auth.uid()));
ALTER POLICY "Users read own roles, admins read all" ON public.user_roles USING (user_id = (SELECT auth.uid()));
ALTER FUNCTION public.has_role(uuid, public.app_role) SECURITY INVOKER;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
COMMENT ON FUNCTION public.has_role(uuid, public.app_role) IS 'Caller-scoped role check under user_roles RLS; service_role may perform trusted administrative checks.';