import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const OPPORTUNITY =
  "opportunity:opportunities(id, type, title, career_stage, is_tech_role, organizer, location, country, work_mode, is_paid, deadline, posted_at, status, last_verified_at, apply_url, company:companies(name, slug))" as const;

export const applicationsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["applications", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("applications")
        .select(`id, stage, applied_at, next_step_at, notes, updated_at, ${OPPORTUNITY}`)
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(500);
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

export const savedQuery = (userId: string) =>
  queryOptions({
    queryKey: ["saved-list", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("saved_items")
        .select(`id, created_at, ${OPPORTUNITY}`)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
