import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowUpRight, ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/opps/OpportunityCard";
import { SaveButton } from "@/components/opps/SaveButton";
import { RouteError } from "@/components/site/RouteError";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMyListingState, useUserId } from "@/hooks/use-account";
import { supabase } from "@/integrations/supabase/client";
import { displayStatus, formatDate, LEVEL_LABELS, MODE_LABELS, timeAgo, TYPE_LABELS } from "@/lib/format";
import { opportunityQuery } from "@/lib/opportunities";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/opportunities/$id")({
  loader: async ({ context, params }) => {
    if (!UUID.test(params.id)) throw notFound();
    const item = await context.queryClient.ensureQueryData(opportunityQuery(params.id));
    if (!item) throw notFound();
    return item;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Listing — Launchpath" }, { name: "robots", content: "noindex" }] };
    const owner = loaderData.company?.name ?? loaderData.organizer ?? "Launchpath";
    const title = `${loaderData.title} at ${owner} — Launchpath`;
    const description = `${TYPE_LABELS[loaderData.type] ?? "Opportunity"} at ${owner}${loaderData.location ? ` in ${loaderData.location}` : ""}. Source and last-verified date included.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Page,
  errorComponent: (props: ErrorComponentProps) => <RouteError {...props} />,
  notFoundComponent: () => <RouteError />,
});

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm">{children}</dd>
    </div>
  );
}

function TrackButton({ opportunityId }: { opportunityId: string }) {
  const userId = useUserId();
  const queryClient = useQueryClient();
  const { data: mine } = useMyListingState();
  const tracked = mine?.tracked.has(opportunityId) ?? false;
  const track = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("Sign in to track applications");
      const { error } = await supabase
        .from("applications")
        .upsert({ user_id: userId, opportunity_id: opportunityId }, { onConflict: "user_id,opportunity_id", ignoreDuplicates: true });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["my-listing-state"] }),
        queryClient.invalidateQueries({ queryKey: ["applications"] }),
      ]);
      toast.success("Added to your tracker");
    },
    onError: (error) => toast.error(error.message),
  });

  if (!userId) {
    return (
      <Button asChild variant="outline">
        <Link to="/login">
          <ClipboardList /> Track application
        </Link>
      </Button>
    );
  }
  if (tracked) {
    return (
      <Button asChild variant="outline">
        <Link to="/tracker">
          <ClipboardList className="text-primary" /> In your tracker
        </Link>
      </Button>
    );
  }
  return (
    <Button variant="outline" disabled={track.isPending} onClick={() => track.mutate()}>
      <ClipboardList /> Track application
    </Button>
  );
}

function Page() {
  const item = Route.useLoaderData();
  const status = displayStatus(item);
  const owner = item.company?.name ?? item.organizer;
  const sourceLink = item.source_url ?? item.source?.url ?? item.apply_url;

  return (
    <article className="container-page max-w-4xl pb-10 pt-12">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{TYPE_LABELS[item.type] ?? item.type}</Badge>
        <StatusBadge status={status} />
      </div>
      <h1 className="mt-4 text-3xl font-medium sm:text-4xl">{item.title}</h1>
      {owner ? (
        <p className="mt-2 text-muted-foreground">
          {item.company ? (
            <Link to="/companies/$slug" params={{ slug: item.company.slug }} className="text-foreground underline-offset-4 hover:underline">
              {item.company.name}
            </Link>
          ) : (
            owner
          )}
          {item.department ? ` · ${item.department}` : ""}
        </p>
      ) : null}

      {status !== "open" ? (
        <p role="status" className="mt-6 rounded-xl border border-warning/30 bg-card p-4 text-sm">
          {status === "expired"
            ? `This listing is no longer on the official source (last seen ${formatDate(item.last_verified_at)}). It is kept here for reference.`
            : "Applications for this listing have closed."}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild size="lg" className="px-5">
          <a href={item.apply_url} target="_blank" rel="noopener noreferrer">
            {status === "open" ? "Apply on the official site" : "View on the official site"} <ArrowUpRight />
          </a>
        </Button>
        <SaveButton opportunityId={item.id} withLabel />
        <TrackButton opportunityId={item.id} />
      </div>

      <dl className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Fact label="Location">{item.location ?? "Not specified"}{item.country ? ` (${item.country})` : ""}</Fact>
        <Fact label="Work mode">{MODE_LABELS[item.work_mode] ?? "Not specified"}</Fact>
        <Fact label="Pay">{item.is_paid === null ? "Not specified by the source" : item.is_paid ? "Paid" : "Unpaid"}</Fact>
        <Fact label="Application deadline">{item.deadline ? formatDate(item.deadline) : "Not listed by the source"}</Fact>
        <Fact label="Posted">{formatDate(item.posted_at)}</Fact>
        <Fact label="Experience">{item.experience_level ?? "Not specified"}</Fact>
        {item.education_levels.length > 0 ? (
          <Fact label="Education level">{item.education_levels.map((l) => LEVEL_LABELS[l] ?? l).join(", ")}</Fact>
        ) : null}
        {item.prize ? <Fact label="Prize">{item.prize}</Fact> : null}
        {item.starts_at ? <Fact label="Dates">{formatDate(item.starts_at)}{item.ends_at ? ` – ${formatDate(item.ends_at)}` : ""}</Fact> : null}
        <Fact label="Source">
          <a href={sourceLink} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            {item.source?.label ?? "Official page"}
          </a>
        </Fact>
        <Fact label="Last verified">
          {formatDate(item.last_verified_at)} ({timeAgo(item.last_verified_at)})
        </Fact>
      </dl>

      <section className="mt-10">
        <h2 className="text-xl font-medium">About this opportunity</h2>
        {item.description ? (
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{item.description}</p>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            The source did not provide a description. Read the full details on the official page.
          </p>
        )}
      </section>
    </article>
  );
}
