CREATE OR REPLACE FUNCTION public.open_opportunity_counts()
RETURNS TABLE(total_open bigint, student_open bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$ SELECT count(*) FILTER (WHERE status = 'open'), count(*) FILTER (WHERE status = 'open' AND type IN ('internship','graduate_program')) FROM public.opportunities $$;
REVOKE ALL ON FUNCTION public.open_opportunity_counts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.open_opportunity_counts() TO anon, authenticated, service_role;

CREATE POLICY "Read public opportunity count signals" ON realtime.messages FOR SELECT TO anon, authenticated USING (realtime.topic() = 'public-opportunity-counts' AND extension = 'broadcast');

CREATE OR REPLACE FUNCTION public.signal_opportunity_counts()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE before_open bigint := 0; before_students bigint := 0; after_open bigint := 0; after_students bigint := 0;
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    SELECT count(*) FILTER (WHERE status='open'), count(*) FILTER (WHERE status='open' AND type IN ('internship','graduate_program')) INTO before_open, before_students FROM old_rows;
  END IF;
  IF TG_OP IN ('UPDATE', 'INSERT') THEN
    SELECT count(*) FILTER (WHERE status='open'), count(*) FILTER (WHERE status='open' AND type IN ('internship','graduate_program')) INTO after_open, after_students FROM new_rows;
  END IF;
  IF before_open <> after_open OR before_students <> after_students THEN
    PERFORM realtime.send('{}'::jsonb, 'counts-changed', 'public-opportunity-counts', true);
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.signal_opportunity_counts() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER opportunity_counts_insert AFTER INSERT ON public.opportunities REFERENCING NEW TABLE AS new_rows FOR EACH STATEMENT EXECUTE FUNCTION public.signal_opportunity_counts();
CREATE TRIGGER opportunity_counts_update AFTER UPDATE ON public.opportunities REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows FOR EACH STATEMENT EXECUTE FUNCTION public.signal_opportunity_counts();
CREATE TRIGGER opportunity_counts_delete AFTER DELETE ON public.opportunities REFERENCING OLD TABLE AS old_rows FOR EACH STATEMENT EXECUTE FUNCTION public.signal_opportunity_counts();