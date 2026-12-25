import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/privacy")({
  head: () => informationHead("privacy"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="privacy" />;
}
