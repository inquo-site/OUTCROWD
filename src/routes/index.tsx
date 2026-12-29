import { createFileRoute, Link, useNavigate, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowRight, Bookmark, Building2, ClipboardList, Search, ShieldCheck, Trophy, UserRound } from "lucide-react";
import { useState } from "react";
import { SignUp } from "@/components/site/AuthControls";
import { RouteError } from "@/components/site/RouteError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLiveOpportunityCounts } from "@/hooks/use-live-opportunity-counts";
import { lovable } from "@/integrations/lovable-client";
import { formatDate, TYPE_LABELS } from "@/lib/format";
import { companiesQuery, opportunitiesQuery, platformCountsQuery, openCountsQuery } from "@/lib/opportunities";

// The home route ships no og:image, so serve-time hosting can inject the project's social preview.
export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const [counts, platform, latest, companies] = await Promise.all([
      context.queryClient.ensureQueryData(openCountsQuery),
      context.queryClient.ensureQueryData(platformCountsQuery),
      context.queryClient.ensureQueryData(opportunitiesQuery({}, { types: ["internship", "graduate_program"] })),
      context.queryClient.ensureQueryData(companiesQuery("")),
    ]);
    return { counts, platform, latest: latest.items.slice(0, 4), companies: companies.map((c) => ({ slug: c.slug, name: c.name })) };
  },
  head: () => ({
    meta: [
      { title: "Launchpath — verified internships, jobs and hackathons for students" },
      { name: "description", content: "One place for students to find internships, jobs, graduate programs and hackathons from official sources, save them and track applications." },
      { property: "og:title", content: "Launchpath — verified opportunities for students" },
      { property: "og:description", content: "Internships, jobs, graduate programs and hackathons from official sources. Save them and track every application." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: (props: ErrorComponentProps) => <RouteError {...props} />,
  notFoundComponent: () => <RouteError />,
});

const FEATURES = [
  { icon: Search, title: "Opportunity hub", text: "Internships, jobs, graduate programs, research roles and fellowships with filters for type, place, work mode and deadline.", to: "/opportunities" },
  { icon: Building2, title: "Company explorer", text: "Open any listed company to see its roles by type and jump to its official careers site.", to: "/companies" },
  { icon: Trophy, title: "Hackathon hub", text: "Hackathons and coding competitions, published only from the organizer's own page.", to: "/hackathons" },
  { icon: Bookmark, title: "Save for later", text: "Bookmark any listing and find it again from your dashboard.", to: "/opportunities" },
  { icon: ClipboardList, title: "Application tracker", text: "Follow each application through its stages, with dates and notes.", to: "/tracker" },
  { icon: UserRound, title: "Student profile", text: "Education, skills and your GitHub, LeetCode and Codeforces links in one profile.", to: "/profile" },
] as const;

function Index() {
  const { counts, platform, latest, companies } = Route.useLoaderData();
  const { data: session } = lovable.auth.useSession();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { totalOpen, students, status } = useLiveOpportunityCounts(counts);
  const n = (value: number) => value.toLocaleString("en");

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="beam pointer-events-none absolute inset-x-0 top-0 h-[34rem]" aria-hidden="true" />
        <div className="container-page relative pb-16 pt-14 text-center sm:pt-20">
          <p className="mx-auto inline-flex rounded-full border bg-card px-4 py-1.5 text-sm">Student career &amp; opportunity platform</p>
          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-medium leading-[1.08] sm:text-6xl lg:text-7xl">
            Every opportunity, straight from the source
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Launchpath brings internships, jobs, graduate programs and hackathons into one place. Every listing links to its official page and shows when it was last verified.
          </p>
          <form
            className="mx-auto mt-8 flex max-w-xl gap-2 rounded-2xl border bg-card p-2"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              void navigate({ to: "/opportunities", search: q.trim() ? { q: q.trim() } : {} });
            }}
          >
            <label htmlFor="hero-search" className="sr-only">Search opportunities</label>
            <Input id="hero-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search roles, e.g. software intern" className="h-11 border-0 bg-transparent shadow-none focus-visible:ring-0" />
            <Button type="submit" size="lg" className="h-11 rounded-xl px-5">Search</Button>
          </form>

          <div className="relative mx-auto mt-14 max-w-4xl">
            <div className="panel p-3 text-left sm:p-5">
              <div className="flex items-center justify-between gap-3 px-2 pb-3">
                <p className="text-sm text-muted-foreground">Latest for students</p>
                <Link to="/internships" className="inline-flex items-center gap-1 text-sm hover:underline">All internships <ArrowRight className="size-3.5" /></Link>
              </div>
              {latest.length === 0 ? (
                <p className="rounded-xl bg-surface p-6 text-sm text-muted-foreground">Listings appear here as soon as they are confirmed from an official source.</p>
              ) : (
                <ul className="grid gap-2">
                  {latest.map((item) => (
                    <li key={item.id}>
                      <Link to="/opportunities/$id" params={{ id: item.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-surface p-4 transition-colors hover:bg-accent">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{item.title}</p>
                          <p className="truncate text-xs text-muted-foreground">{item.company?.name ?? item.organizer} · {item.location ?? "Location not specified"}</p>
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground">{item.posted_at ? formatDate(item.posted_at) : TYPE_LABELS[item.type]}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="absolute -right-24 -top-16 hidden size-32 place-content-center rounded-full bg-brand-blue text-center xl:grid" aria-hidden="true">
              <p className="text-2xl font-medium">{n(students)}</p>
              <p className="px-3 text-[0.65rem] leading-tight">internships &amp; new-grad roles open</p>
            </div>
            <div className="absolute -left-28 -top-6 hidden rounded-2xl border bg-card px-4 py-3 text-left xl:block" aria-hidden="true">
              <p className="flex items-center gap-2 text-sm"><ShieldCheck className="size-4 text-brand-green" /> Verified at the source</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10" aria-label="Live numbers">
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-live="polite" aria-atomic="true">
          {[
            { label: "Open listings right now", value: n(totalOpen), tone: "text-foreground" },
            { label: "Internships and new-grad roles", value: n(students), tone: "text-brand-blue" },
            { label: "Companies listed", value: n(platform.companies), tone: "text-brand-yellow" },
            { label: "Official feeds checked", value: n(platform.sources), tone: "text-brand-green" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border bg-card p-6">
              <dd className={`text-4xl font-medium sm:text-5xl ${stat.tone}`}>{stat.value}</dd>
              <dt className="mt-2 text-sm text-muted-foreground">{stat.label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-muted-foreground" role="status">
          {status === "live" ? "Live updates connected" : status === "error" ? "Updates unavailable — showing last confirmed counts" : status === "fallback" ? "Auto-refreshing every minute" : "Connecting live updates…"}
          {" · Worldwide open listings from official sources. Internships + graduate programs count as new-grad roles."}
        </p>
      </section>

      <section className="container-page py-14">
        <h2 className="max-w-2xl text-3xl font-medium sm:text-4xl">One place for the whole search</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <li key={feature.title}>
              <Link to={feature.to} className="flex h-full flex-col gap-3 rounded-2xl border bg-card p-6 transition-colors hover:border-foreground/25">
                <span className="grid size-10 place-items-center rounded-xl bg-secondary"><feature.icon className="size-5 text-primary" /></span>
                <h3 className="text-lg font-medium">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page py-14">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-medium sm:text-4xl">Nothing here is made up</h2>
            <p className="mt-4 text-muted-foreground">
              Students lose hours to dead links and reposted rumours. Launchpath only shows what an official source says, and tells you when a listing has gone.
            </p>
          </div>
          <ol className="grid gap-3">
            {[
              ["Read from the source", "Listings come from each company's own public job board or the organizer's official page."],
              ["Checked again and again", "Every listing shows its source and the date it was last verified."],
              ["Honest about gaps", "If a source does not state pay or a deadline, we say so instead of guessing."],
              ["Removed means expired", "Listings that disappear from the source are marked expired, and repeats are merged."],
            ].map(([title, text], i) => (
              <li key={title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl border bg-card p-5">
                <span className="grid size-8 place-items-center rounded-full bg-primary text-sm font-medium text-primary-foreground">{i + 1}</span>
                <div>
                  <h3 className="font-medium">{title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {companies.length > 0 ? (
        <section className="container-page py-14">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-3xl font-medium sm:text-4xl">Browse by company</h2>
            <Button asChild variant="link"><Link to="/companies">All companies</Link></Button>
          </div>
          <ul className="mt-6 flex flex-wrap gap-2">
            {companies.slice(0, 32).map((company) => (
              <li key={company.slug}>
                <Link to="/companies/$slug" params={{ slug: company.slug }} className="inline-flex rounded-full border bg-card px-4 py-2 text-sm transition-colors hover:border-foreground/30">
                  {company.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="container-page pt-14">
        <div className="panel relative overflow-hidden p-8 text-center sm:p-14">
          <div className="beam pointer-events-none absolute inset-0" aria-hidden="true" />
          <h2 className="relative mx-auto max-w-2xl text-3xl font-medium sm:text-5xl">Start your search with facts</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-muted-foreground">Create a free account to save listings and track every application.</p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            {session ? (
              <Button asChild size="lg"><Link to="/dashboard">Go to your dashboard</Link></Button>
            ) : (
              <SignUp><Button size="lg">Create free account</Button></SignUp>
            )}
            <Button asChild size="lg" variant="secondary"><Link to="/opportunities">Explore opportunities</Link></Button>
          </div>
        </div>
      </section>
    </div>
  );
}
