CREATE OR REPLACE FUNCTION public.validate_profile_completion() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE valid boolean; field text; max_length integer; value text;
BEGIN
 valid := coalesce(char_length(btrim(NEW.display_name)) BETWEEN 2 AND 80,false)
  AND coalesce(NEW.student_type IN ('undergraduate','postgraduate','fresh_graduate','researcher','recruiter','mentor','other'),false)
  AND (NEW.graduation_year IS NULL OR NEW.graduation_year BETWEEN 1980 AND extract(year from current_date)::integer+10)
  AND cardinality(NEW.interests)<=10;
 FOR field,max_length IN SELECT * FROM (VALUES ('institution',120),('degree',80),('field_of_study',80),('country',60),('city',60),('headline',120),('bio',1000)) AS limits(field,max_length) LOOP
  value := to_jsonb(NEW)->>field;
  valid := valid AND char_length(btrim(coalesce(value,'')))<=max_length;
 END LOOP;
 FOREACH field IN ARRAY ARRAY['github_url','linkedin_url','leetcode_url','codeforces_url','website_url'] LOOP
  value := btrim(coalesce(to_jsonb(NEW)->>field,''));
  valid := valid AND char_length(value)<=300 AND (value='' OR value ~ '^https://[^[:space:]]+\.[^[:space:]]+$');
 END LOOP;
 IF NOT coalesce(valid,false) THEN
  IF NEW.onboarded_at IS NOT NULL THEN RAISE EXCEPTION 'Complete the required profile fields and correct invalid values before finishing setup' USING ERRCODE='23514'; END IF;
  RETURN NEW;
 END IF;
 IF TG_OP='UPDATE' THEN NEW.onboarded_at:=coalesce(OLD.onboarded_at,now()); ELSE NEW.onboarded_at:=now(); END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER profiles_validate_completion BEFORE INSERT OR UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.validate_profile_completion();