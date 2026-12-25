import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { OpportunityCard } from "@/components/opps/OpportunityCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfile } from "@/hooks/use-account";
import { displayStatus, formatDate, STAGE_LABELS } from "@/lib/format";
import { opportunitiesQuery } from "@/lib/opportunities";
import { applicationsQuery, savedQuery } from "@/lib/tracker";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Launchpath" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Tile({ label, value, tone }: { label: string; value: ReactNode; tone: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-2 text-3xl font-medium ${tone}`}>{value}</p>
    </div>
  );
}

function Page() {
  const { session } = Route.useRouteContext();
  const userId = session.user.id;
  const profile = useProfile();
  const applications = useQuery(applicationsQuery(userId));
  const saved = useQuery(savedQuery(userId));
  const interests = profile.data?.interests ?? [];
  const forYou = useQuery({
    ...opportunitiesQuery({}, interests.length > 0 ? { types: interests } : {}),
    enabled: profile.isSuccess,
  });

  if (profile.isSuccess && !profile.data?.onboarded_at) return <Navigate to="/onboarding" />;

  const apps = applications.data ?? [];
  const active = apps.filter((a) => ["applied", "assessment", "interview"].includes(a.stage)).length;
  const offers = apps.filter((a) => a.stage === "offer").length;
  const now = Date.now();
  const upcoming = [
    ...apps.flatMap((a) => (a.opportunity?.deadline && a.stage === "planned" ? [{ key: `d-${a.id}`, at: a.opportunity.deadline, label: "Deadline", item: a.opportunity }] : [])),
    ...apps.flatMap((a) => (a.next_step_at && a.opportunity ? [{ key: `n-${a.id}`, at: a.next_step_at, label: STAGE_LABELS[a.stage] ?? "Next step", item: a.opportunity }] : [])),
    ...(saved.data ?? []).flatMap((s) => (s.opportunity?.deadline ? [{ key: `s-${s.id}`, at: s.opportunity.deadline, label: "Saved · deadline", item: s.opportunity }] : [])),
  ]
    .filter((e) => new Date(e.at).getTime() >= now)
    .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
    .slice(0, 6);
  const value = (n: number, loading: boolean, failed: boolean) => (loading ? "…" : failed ? "—" : n);
  const name = profile.data?.display_name ?? session.user.name;

  return (
    <div className="container-page space-y-10 py-12">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-medium sm:text-4xl">{name ? `Welcome back, ${name.split(" ")[0]}` : "Welcome back"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Your saved listings, applications and what is new for you.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="secondary"><Link to="/profile">Edit profile</Link></Button>
          <Button asChild><Link to="/tracker">Open tracker</Link></Button>
        </div>
      </header>

      {applications.isError || saved.isError ? (
        <p role="alert" className="rounded-xl border border-destructive/40 p-4 text-sm">Some of your data could not be loaded. Refresh the page to try again.</p>
      ) : null}

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Your numbers">
        <Tile label="Saved listings" value={value(saved.data?.length ?? 0, saved.isPending, saved.isError)} tone="text-foreground" />
        <Tile label="Tracked applications" value={value(apps.length, applications.isPending, applications.isError)} tone="text-brand-blue" />
        <Tile label="In progress" value={value(active, applications.isPending, applications.isError)} tone="text-brand-yellow" />
        <Tile label="Offers" value={value(offers, applications.isPending, applications.isError)} tone="text-brand-green" />
      </section>

      <section>
        <h2 className="text-xl font-medium">Coming up</h2>
        {upcoming.length === 0 ? (
          <p className="mt-3 rounded-2xl border bg-card p-6 text-sm text-muted-foreground">
            No upcoming deadlines or next steps. Save a listing or set a next step in your tracker and it will show here.
          </p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {upcoming.map((event) => (
              <li key={event.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card p-4">
                <div className="min-w-0">
                  <Link to="/opportunities/$id" params={{ id: event.item.id }} className="block truncate text-sm font-medium hover:underline">
                    {event.item.title}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">{event.label}{displayStatus(event.item) !== "open" ? " · no longer open" : ""}</p>
                </div>
                <time className="shrink-0 text-sm text-brand-yellow" dateTime={event.at}>{formatDate(event.at)}</time>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-xl font-medium">{interests.length > 0 ? "New in your interests" : "Newest listings"}</h2>
          <Button asChild variant="link"><Link to="/opportunities">See all</Link></Button>
        </div>
        {forYou.isPending ? (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-44 rounded-2xl" />)}
          </div>
        ) : forYou.isError ? (
          <p role="alert" className="mt-3 text-sm">Listings could not be loaded.</p>
        ) : forYou.data.items.length === 0 ? (
          <p className="mt-3 rounded-2xl border bg-card p-6 text-sm text-muted-foreground">
            No open listings match your interests yet. <Link to="/profile" className="underline">Update your interests</Link> or browse everything.
          </p>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {forYou.data.items.slice(0, 6).map((item) => <OpportunityCard key={item.id} item={item} />)}
          </div>
        )}
      </section>
    </div>
  );
}
