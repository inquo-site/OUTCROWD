import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/resources")({
  head: () => informationHead("resources"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="resources" />;
}
