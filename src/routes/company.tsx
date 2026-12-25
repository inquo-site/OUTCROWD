import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/company")({
  head: () => informationHead("company"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="company" />;
}
