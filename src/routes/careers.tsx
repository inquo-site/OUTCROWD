import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/careers")({
  head: () => informationHead("careers"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="careers" />;
}
