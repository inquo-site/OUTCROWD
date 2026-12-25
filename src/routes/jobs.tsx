import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { Explorer, PageHeading } from "@/components/opps/Explorer";
import { RouteError } from "@/components/site/RouteError";
import { exploreSearchSchema, type ListScope, mergeSearch, opportunitiesQuery } from "@/lib/opportunities";

const SCOPE: ListScope = { types: ["job", "graduate_program", "research", "fellowship"] };

export const Route = createFileRoute("/jobs")({
  validateSearch: exploreSearchSchema,
  loaderDeps: ({ search }) => ({ search }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(opportunitiesQuery(deps.search, SCOPE)),
  head: () => ({
    meta: [
      { title: "Jobs and graduate programs — Launchpath" },
      { name: "description", content: "Full-time jobs and new-graduate programs from official company job boards." },
      { property: "og:title", content: "Jobs and graduate programs — Launchpath" },
      { property: "og:description", content: "Full-time jobs and new-graduate programs from official company job boards." },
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
      <PageHeading eyebrow="Opportunity hub" title="Jobs and graduate programs" intro="Full-time roles, off-campus hiring and new-graduate programs from official company job boards." />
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
