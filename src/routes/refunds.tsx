import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/refunds")({
  head: () => informationHead("refunds"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="refunds" />;
}
