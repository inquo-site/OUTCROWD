import { createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Explorer } from "@/components/opps/Explorer";
import { RouteError } from "@/components/site/RouteError";
import { Button } from "@/components/ui/button";
import { timeAgo, TYPE_LABELS } from "@/lib/format";
import { companyQuery, exploreSearchSchema, mergeSearch, opportunitiesQuery, typeCountsQuery } from "@/lib/opportunities";

export const Route = createFileRoute("/companies/$slug")({
  validateSearch: exploreSearchSchema,
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ context, params, deps }) => {
    const company = await context.queryClient.ensureQueryData(companyQuery(params.slug));
    if (!company) throw notFound();
    const [list, counts] = await Promise.all([
      context.queryClient.ensureQueryData(opportunitiesQuery(deps.search, { companyId: company.id })),
      context.queryClient.ensureQueryData(typeCountsQuery(company.id, deps.search.country === "all" ? "all" : "India", deps.search.career)),
    ]);
    return { company, list, counts };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Company — Launchpath" }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.company.name} internships, jobs and programs — Launchpath`;
    const description = `Opportunities at ${loaderData.company.name} from its official job board, with a link to the official careers site.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Page,
  errorComponent: (props: ErrorComponentProps) => <RouteError {...props} />,
  notFoundComponent: () => <RouteError />,
});

function Page() {
  const { company, list, counts } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const feeds = company.sources.filter((s) => s.kind !== "manual");
  const hasListings = feeds.length > 0 || Object.values(counts).some((n) => n > 0) || list.total > 0 || Object.keys(search).length > 0;

  return (
    <>
      <header className="container-page pb-8 pt-12 sm:pt-16">
        <p className="mb-3 inline-flex rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">Company profile</p>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-4xl font-medium sm:text-5xl">{company.name}</h1>
            {company.description ? <p className="mt-3 max-w-2xl text-sm text-muted-foreground">{company.description}</p> : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {company.careers_url ? (
              <Button asChild>
                <a href={company.careers_url} target="_blank" rel="noopener noreferrer">
                  Official careers site <ArrowUpRight />
                </a>
              </Button>
            ) : null}
            {company.students_url ? (
              <Button asChild variant="secondary">
                <a href={company.students_url} target="_blank" rel="noopener noreferrer">
                  Student programs <ArrowUpRight />
                </a>
              </Button>
            ) : null}
          </div>
        </div>

        <p className="mt-6 text-xs text-muted-foreground">{search.country === "all" ? "Worldwide open listings by type" : "India open listings by type"} · {search.career === "all" ? "All career stages" : "Student and entry-level"}</p>
        <ul className="mt-2 flex flex-wrap gap-2" aria-label="Open listings by type">
          {Object.entries(counts)
            .filter(([, n]) => n > 0)
            .map(([type, n]) => (
              <li key={type}>
                <Button
                  variant={search.type === type ? "default" : "secondary"}
                  size="sm"
                  className="rounded-full"
                  aria-pressed={search.type === type}
                  onClick={() => void navigate({ search: (prev) => mergeSearch(prev, { type: prev.type === type ? undefined : type }) })}
                >
                  {TYPE_LABELS[type] ?? type} · {n.toLocaleString("en")}
                </Button>
              </li>
            ))}
        </ul>

        <p className="mt-4 text-xs text-muted-foreground">
          {feeds.length > 0
            ? feeds
                .map((s) => `Source: ${s.label}, ${s.last_synced_at ? `last checked ${timeAgo(s.last_synced_at)}` : "not checked yet"}`)
                .join(" · ")
            : "We do not have a permitted listing feed for this company yet, so listings are not shown here."}
        </p>
      </header>

      <div className="container-page">
        {hasListings ? (
          <Explorer
            search={search}
            data={list}
            scope={{ companyId: company.id }}
            onChange={(patch) => void navigate({ search: (prev) => mergeSearch(prev, patch) })}
            onReset={() => void navigate({ search: {} })}
          />
        ) : (
          <div className="rounded-2xl border bg-card p-10 text-center">
            <p className="font-medium">No verified listings for {company.name} yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              Rather than guess, we send you to the source. Current internships, jobs, student programs and events are on the official careers site.
            </p>
            {company.careers_url ? (
              <Button asChild className="mt-5">
                <a href={company.careers_url} target="_blank" rel="noopener noreferrer">
                  Go to {company.name} careers <ArrowUpRight />
                </a>
              </Button>
            ) : null}
          </div>
        )}
      </div>
    </>
  );
}
