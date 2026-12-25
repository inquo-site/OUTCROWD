import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/disclaimer")({
  head: () => informationHead("disclaimer"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="disclaimer" />;
}
