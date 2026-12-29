-- Run with a privileged test connection. The subtransaction rolls back every
-- listing change and its queued broadcasts; no fake listings are created.
DO $$
DECLARE listing_id uuid; baseline record; actual record;
BEGIN
  SELECT * INTO baseline FROM public.open_opportunity_counts();
  SELECT id INTO listing_id FROM public.opportunities
    WHERE status = 'open' AND type = 'internship' ORDER BY id LIMIT 1;
  IF listing_id IS NULL THEN RAISE EXCEPTION 'An official open internship is required for this test'; END IF;
  BEGIN
    UPDATE public.opportunities SET status = 'closed' WHERE id = listing_id;
    SELECT * INTO actual FROM public.open_opportunity_counts();
    IF actual.total_open <> baseline.total_open - 1 OR actual.student_open <> baseline.student_open - 1 THEN
      RAISE EXCEPTION 'Closing an internship must decrease both counts';
    END IF;
    UPDATE public.opportunities SET status = 'open' WHERE id = listing_id;
    SELECT * INTO actual FROM public.open_opportunity_counts();
    IF actual.total_open <> baseline.total_open OR actual.student_open <> baseline.student_open THEN
      RAISE EXCEPTION 'Reopening an internship must increase both counts';
    END IF;
    UPDATE public.opportunities SET type = 'job' WHERE id = listing_id;
    SELECT * INTO actual FROM public.open_opportunity_counts();
    IF actual.total_open <> baseline.total_open OR actual.student_open <> baseline.student_open - 1 THEN
      RAISE EXCEPTION 'Changing an internship to a job must change only the student count';
    END IF;
    RAISE EXCEPTION USING ERRCODE = 'ZX001', MESSAGE = 'Rollback successful test changes';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
  END;
  SELECT * INTO actual FROM public.open_opportunity_counts();
  IF actual.total_open <> baseline.total_open OR actual.student_open <> baseline.student_open THEN
    RAISE EXCEPTION 'Test must leave official listing counts unchanged';
  END IF;
END $$;