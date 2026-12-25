import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { Explorer, PageHeading } from "@/components/opps/Explorer";
import { RouteError } from "@/components/site/RouteError";
import { exploreSearchSchema, type ListScope, mergeSearch, opportunitiesQuery } from "@/lib/opportunities";

const SCOPE: ListScope = { types: ["internship"] };

export const Route = createFileRoute("/internships")({
  validateSearch: exploreSearchSchema,
  loaderDeps: ({ search }) => ({ search }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(opportunitiesQuery(deps.search, SCOPE)),
  head: () => ({
    meta: [
      { title: "Internships — Launchpath" },
      { name: "description", content: "Verified internship listings from official company career pages, with source and last-verified date." },
      { property: "og:title", content: "Internships — Launchpath" },
      { property: "og:description", content: "Verified internship listings from official company career pages, with source and last-verified date." },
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
      <PageHeading eyebrow="Opportunity hub" title="Internships" intro="Internship and co-op roles published on official company career pages." />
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
