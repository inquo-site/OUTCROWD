import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/career-resources")({
  head: () => informationHead("career-resources"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="career-resources" />;
}
