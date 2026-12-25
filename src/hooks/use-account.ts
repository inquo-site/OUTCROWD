import { useQuery } from "@tanstack/react-query";
import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";

/** The signed-in user's id, or undefined while signed out or still loading. */
export function useUserId(): string | undefined {
  const { data: session } = lovable.auth.useSession();
  return session?.user.id;
}

export function useRoles() {
  const userId = useUserId();
  return useQuery({
    queryKey: ["roles", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId!);
      if (error) throw new Error(error.message);
      return (data ?? []).map((r) => r.role);
    },
    staleTime: 60_000,
  });
}

export function useProfile() {
  const userId = useUserId();
  return useQuery({
    queryKey: ["profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("user_id", userId!).maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },
  });
}

/** Ids of the listings this user saved and the ones they track, for button states. */
export function useMyListingState() {
  const userId = useUserId();
  return useQuery({
    queryKey: ["my-listing-state", userId],
    enabled: !!userId,
    queryFn: async () => {
      const [saved, apps] = await Promise.all([
        supabase.from("saved_items").select("opportunity_id").eq("user_id", userId!).limit(1000),
        supabase.from("applications").select("opportunity_id").eq("user_id", userId!).limit(1000),
      ]);
      if (saved.error) throw new Error(saved.error.message);
      if (apps.error) throw new Error(apps.error.message);
      return {
        saved: new Set((saved.data ?? []).map((r) => r.opportunity_id)),
        tracked: new Set((apps.data ?? []).map((r) => r.opportunity_id)),
      };
    },
  });
}
