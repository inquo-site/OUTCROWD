CREATE FUNCTION public.derive_listing_career_stage(_title text, _requirements text) RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE years integer[]; t text := coalesce(_title, ''); r text := coalesce(_requirements, '');
BEGIN
 IF t ~* '(^|[^a-z0-9])(senior|sr|staff|lead|principal|manager|director)($|[^a-z0-9])' THEN RETURN 'experienced'; END IF;
 SELECT array_agg((m[1])::integer) INTO years FROM regexp_matches(lower(r), '([0-9]{1,2})(?:\s*[-–]\s*[0-9]{1,2})?\s*\+?\s*(?:years?|yrs?)(?:[''’])?\s+(?:(?:of|relevant|professional|commercial|work|industry|hands-on|software|engineering|sales|development)\s+){0,5}experience', 'g') AS m;
 IF EXISTS (SELECT 1 FROM unnest(years) n WHERE n >= 3) THEN RETURN 'experienced'; END IF;
 IF t ~* '(^|[^a-z0-9])(intern(ship)?s?|co-?op|apprentice(ship)?|working student|student)($|[^a-z0-9])' OR r ~* '(^|[^a-z0-9])(currently enrolled|must be enrolled|enrolled in|current (undergraduate|postgraduate|university|college) student)($|[^a-z0-9])' THEN RETURN 'student'; END IF;
 IF t ~* '(^|[^a-z0-9])(entry[- ]level|junior|jr|new grad(uate)?s?|recent grad(uate)?s?|university grad(uate)?s?|graduate (program|engineer|trainee)|early[- ]career|campus hire|fresher|fresh graduate)($|[^a-z0-9])' OR cardinality(years) > 0 OR r ~* '(^|[^a-z0-9])(no (prior |previous |professional )?experience (required|necessary)|zero experience required)($|[^a-z0-9])' THEN RETURN 'entry'; END IF;
 RETURN 'unknown';
END $$;
CREATE FUNCTION public.is_listing_tech_role(_title text) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$ SELECT coalesce(_title,'') ~* '(^|[^a-z0-9])(software|developer|programmer|full[- ]stack|front[- ]end|back[- ]end|machine learning|data (engineer|scientist|analyst)|artificial intelligence|devops|sre|site reliability|cloud engineer|security (engineer|analyst)|cybersecurity|qa engineer|test engineer|quality assurance engineer|embedded|firmware|hardware engineer|computer science)($|[^a-z0-9])' AND coalesce(_title,'') !~* '\m(sales|recruiter|recruiting|marketing)\M' $$;
REVOKE ALL ON FUNCTION public.derive_listing_career_stage(text,text), public.is_listing_tech_role(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.derive_listing_career_stage(text,text), public.is_listing_tech_role(text) TO anon, authenticated, service_role;
ALTER TABLE public.opportunities ADD COLUMN career_stage text NOT NULL DEFAULT 'unknown', ADD COLUMN is_tech_role boolean NOT NULL DEFAULT false;
UPDATE public.opportunities SET career_stage = public.derive_listing_career_stage(title, description), is_tech_role = public.is_listing_tech_role(title);
ALTER TABLE public.opportunities ADD CONSTRAINT opportunities_career_stage_check CHECK (career_stage IN ('student','entry','experienced','unknown'));
CREATE FUNCTION public.classify_listing_fields() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN NEW.career_stage := public.derive_listing_career_stage(NEW.title, NEW.description); NEW.is_tech_role := public.is_listing_tech_role(NEW.title); RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.classify_listing_fields() FROM PUBLIC;
CREATE TRIGGER classify_listing_fields BEFORE INSERT OR UPDATE OF title, description, career_stage, is_tech_role ON public.opportunities FOR EACH ROW EXECUTE FUNCTION public.classify_listing_fields();
CREATE INDEX opportunities_career_discovery_idx ON public.opportunities (career_stage, is_tech_role DESC, posted_at DESC, id) WHERE status = 'open' AND NOT is_hidden;
COMMENT ON COLUMN public.opportunities.career_stage IS 'Derived from the stated title and requirements; unknown when no evidence is stated.';
COMMENT ON COLUMN public.opportunities.is_tech_role IS 'Technical-title priority, not inferred from company industry.';