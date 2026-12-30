-- Run through the migration tool. No fixtures or user data are retained.
DO $$
DECLARE level text;
BEGIN
 FOREACH level IN ARRAY ARRAY['Senior','Staff','Lead','Principal','Manager','Director'] LOOP
  IF public.derive_listing_career_stage(level || ' Software Engineer', 'Must be enrolled in university') <> 'experienced' THEN RAISE EXCEPTION 'Experienced title rule failed: %', level; END IF;
 END LOOP;
 IF public.derive_listing_career_stage('Software Engineer Intern', NULL) <> 'student' THEN RAISE EXCEPTION 'Student title rule failed'; END IF;
 IF public.derive_listing_career_stage('Junior Developer', NULL) <> 'entry' THEN RAISE EXCEPTION 'Entry title rule failed'; END IF;
 IF public.derive_listing_career_stage('Developer', '2–4 years of professional experience') <> 'entry' THEN RAISE EXCEPTION 'Minimum range rule failed'; END IF;
 IF public.derive_listing_career_stage('Developer', '3+ years of software engineering experience') <> 'experienced' THEN RAISE EXCEPTION 'Stated experience rule failed'; END IF;
 IF public.derive_listing_career_stage('Software Engineer', 'Bachelor degree required') <> 'unknown' THEN RAISE EXCEPTION 'Unknown evidence rule failed'; END IF;
 IF NOT public.is_listing_tech_role('Software Engineer Intern') OR public.is_listing_tech_role('Software Sales Manager') THEN RAISE EXCEPTION 'Technical priority rule failed'; END IF;
 IF EXISTS (SELECT 1 FROM public.opportunities WHERE career_stage IS DISTINCT FROM public.derive_listing_career_stage(title,description) OR is_tech_role IS DISTINCT FROM public.is_listing_tech_role(title)) THEN RAISE EXCEPTION 'Backfill disagrees with stated source'; END IF;
END $$;
