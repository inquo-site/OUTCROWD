import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { Explorer, PageHeading } from "@/components/opps/Explorer";
import { RouteError } from "@/components/site/RouteError";
import { exploreSearchSchema, type ListScope, mergeSearch, opportunitiesQuery } from "@/lib/opportunities";

const SCOPE: ListScope = {};

export const Route = createFileRoute("/opportunities/")({
  validateSearch: exploreSearchSchema,
  loaderDeps: ({ search }) => ({ search }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(opportunitiesQuery(deps.search, SCOPE)),
  head: () => ({
    meta: [
      { title: "Explore opportunities — Launchpath" },
      { name: "description", content: "Search verified internships, jobs, graduate programs, research roles and more from official sources." },
      { property: "og:title", content: "Explore opportunities — Launchpath" },
      { property: "og:description", content: "Search verified internships, jobs, graduate programs, research roles and more from official sources." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
  errorComponent: (props: ErrorComponentProps) => <RouteError {...props} />,
  notFoundComponent: () => <RouteError />,
});

function Page() {
  const search = Route.useSearch();
  const data = Route.useLoaderData();
  const navigate = Route.useNavigate();
  return (
    <>
      <PageHeading eyebrow="Opportunity hub" title="Explore opportunities" intro="Internships, jobs, graduate programs, research roles, fellowships, hackathons and scholarships. Each one links to its official source." />
      <div className="container-page">
        <Explorer
          search={search}
          data={data}
          scope={SCOPE}
          onChange={(patch) => void navigate({ search: (prev) => mergeSearch(prev, patch) })}
          onReset={() => void navigate({ search: {} })}
        />
      </div>
    </>
  );
}
