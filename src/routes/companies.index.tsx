import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowUpRight, Building2 } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";
import { PageHeading } from "@/components/opps/Explorer";
import { RouteError } from "@/components/site/RouteError";
import { Input } from "@/components/ui/input";
import { companiesQuery } from "@/lib/opportunities";

export const Route = createFileRoute("/companies/")({
  validateSearch: z.object({ q: z.string().optional() }),
  loaderDeps: ({ search }) => ({ q: search.q ?? "" }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(companiesQuery(deps.q)),
  head: () => ({
    meta: [
      { title: "Company explorer — Launchpath" },
      { name: "description", content: "Search companies and see their internships, jobs and graduate programs, with links to each official careers site." },
      { property: "og:title", content: "Company explorer — Launchpath" },
      { property: "og:description", content: "Company-wise internships, jobs and graduate programs with official career links." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
  errorComponent: (props: ErrorComponentProps) => <RouteError {...props} />,
  notFoundComponent: () => <RouteError />,
});

function Page() {
  const companies = Route.useLoaderData();
  const { q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [text, setText] = useState(q);
  useEffect(() => {
    if (text === q) return;
    const timer = setTimeout(() => void navigate({ search: text ? { q: text } : {}, replace: true }), 300);
    return () => clearTimeout(timer);
  }, [text, q, navigate]);

  return (
    <>
      <PageHeading
        eyebrow="Company explorer"
        title="Search by company"
        intro="Open a company to see its roles for students and graduates, pulled from its own job board, plus a link to its official careers site."
      />
      <div className="container-page">
        <label htmlFor="company-search" className="sr-only">
          Search companies
        </label>
        <Input
          id="company-search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search companies, e.g. Google, Stripe, OpenAI"
          className="h-12 max-w-xl rounded-xl bg-card"
        />
        {companies.length === 0 ? (
          <div className="mt-8 rounded-2xl border bg-card p-10 text-center">
            <Building2 className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 font-medium">No company matches “{q}”</p>
            <p className="mt-1 text-sm text-muted-foreground">We only list companies whose official careers page we have confirmed.</p>
          </div>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {companies.map((company) => {
              const synced = company.sources.filter((s) => s.last_synced_at !== null);
              const open = synced.reduce((sum, s) => sum + (s.last_count ?? 0), 0);
              return (
                <li key={company.id}>
                  <Link
                    to="/companies/$slug"
                    params={{ slug: company.slug }}
                    className="flex h-full flex-col gap-3 rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/25"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="grid size-10 place-items-center rounded-xl bg-secondary text-base font-medium">
                        {company.name.slice(0, 1)}
                      </span>
                      <ArrowUpRight className="size-4 text-muted-foreground" />
                    </div>
                    <h2 className="truncate text-lg font-medium">{company.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      {synced.length > 0 ? `${open.toLocaleString("en")} open listings tracked` : "Official careers link"}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
