import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useMyListingState, useUserId } from "@/hooks/use-account";
import { supabase } from "@/integrations/supabase/client";

/** Bookmarks a listing for the signed-in member; signed-out visitors are sent to sign in. */
export function SaveButton({ opportunityId, withLabel = false }: { opportunityId: string; withLabel?: boolean }) {
  const userId = useUserId();
  const queryClient = useQueryClient();
  const { data: mine } = useMyListingState();
  const saved = mine?.saved.has(opportunityId) ?? false;

  const toggle = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("Sign in to save listings");
      const { error } = saved
        ? await supabase.from("saved_items").delete().eq("user_id", userId).eq("opportunity_id", opportunityId)
        : await supabase.from("saved_items").upsert(
            { user_id: userId, opportunity_id: opportunityId },
            { onConflict: "user_id,opportunity_id", ignoreDuplicates: true },
          );
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["my-listing-state"] }),
        queryClient.invalidateQueries({ queryKey: ["saved-list"] }),
      ]);
      toast.success(saved ? "Removed from saved" : "Saved");
    },
    onError: (error) => toast.error(error.message),
  });

  if (!userId) {
    return (
      <Button asChild variant="outline" size={withLabel ? "default" : "icon"} aria-label="Sign in to save">
        <Link to="/login">
          <Bookmark />
          {withLabel ? "Save" : null}
        </Link>
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size={withLabel ? "default" : "icon"}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save listing"}
      disabled={toggle.isPending}
      onClick={() => toggle.mutate()}
    >
      {saved ? <BookmarkCheck className="text-primary" /> : <Bookmark />}
      {withLabel ? (saved ? "Saved" : "Save") : null}
    </Button>
  );
}
