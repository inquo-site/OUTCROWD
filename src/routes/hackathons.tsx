import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { Explorer, PageHeading } from "@/components/opps/Explorer";
import { RouteError } from "@/components/site/RouteError";
import { exploreSearchSchema, type ListScope, mergeSearch, opportunitiesQuery } from "@/lib/opportunities";

const SCOPE: ListScope = { types: ["hackathon", "competition"] };

export const Route = createFileRoute("/hackathons")({
  validateSearch: exploreSearchSchema,
  loaderDeps: ({ search }) => ({ search }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(opportunitiesQuery(deps.search, SCOPE)),
  head: () => ({
    meta: [
      { title: "Hackathons and competitions — Launchpath" },
      { name: "description", content: "Hackathons and coding competitions confirmed from the organizer's official page." },
      { property: "og:title", content: "Hackathons and competitions — Launchpath" },
      { property: "og:description", content: "Hackathons and coding competitions confirmed from the organizer's official page." },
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
      <PageHeading eyebrow="Hackathon hub" title="Hackathons and competitions" intro="Online and in-person hackathons, coding contests and innovation challenges, added only from the organizer's own page." />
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
