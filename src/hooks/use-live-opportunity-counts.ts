import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { openCountsQuery, type OpenCounts } from "@/lib/opportunities";

/** Start with the SSR snapshot; only browser effects replace it with live data. */
export function useLiveOpportunityCounts(initial: OpenCounts) {
  const queryClient = useQueryClient();
  const [counts, setCounts] = useState(initial);
  const [status, setStatus] = useState<"connecting" | "live" | "fallback" | "error">("connecting");

  useEffect(() => {
    let disposed = false;
    let connected = false;
    let subscribedBefore = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const next = await queryClient.fetchQuery({ ...openCountsQuery, staleTime: 0 });
        if (!disposed) {
          setCounts(next);
          setStatus(connected ? "live" : "fallback");
        }
      } catch {
        if (!disposed) setStatus("error");
      }
    };
    const schedule = () => {
      // One request per burst, without waiting indefinitely for a busy feed.
      if (timer !== undefined) return;
      timer = setTimeout(() => { timer = undefined; void refresh(); }, 500);
    };
    const channel = supabase
      .channel("public-opportunity-counts", { config: { private: true } })
      .on("broadcast", { event: "counts-changed" }, schedule)
      .subscribe((state) => {
        connected = state === "SUBSCRIBED";
        if (connected) {
          const cached = queryClient.getQueryState(openCountsQuery.queryKey);
          if (subscribedBefore || !cached || Date.now() - cached.dataUpdatedAt > 10_000) schedule();
          subscribedBefore = true;
          setStatus("live");
        } else if (state === "CHANNEL_ERROR" || state === "TIMED_OUT" || state === "CLOSED") {
          setStatus("fallback");
          schedule();
        }
      });
    void refresh();
    // A missed signal or unavailable socket must not leave the count frozen.
    const fallback = setInterval(() => { void refresh(); }, 60_000);
    const resume = () => { if (document.visibilityState !== "hidden") schedule(); };
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("online", resume);
    window.addEventListener("focus", resume);
    return () => {
      disposed = true;
      if (timer !== undefined) clearTimeout(timer);
      clearInterval(fallback);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("online", resume);
      window.removeEventListener("focus", resume);
      void supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return { ...counts, status };
}